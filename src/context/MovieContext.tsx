import React, { createContext, useContext, useState, useEffect } from 'react';
import { Movie, Category, Purchase, FavoriteItem, WatchHistoryItem } from '../types';
import { INITIAL_MOVIES, INITIAL_CATEGORIES } from '../data/initialData';
import { useAuth } from './AuthContext';
import { db } from '../lib/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  getDocs, 
  writeBatch 
} from 'firebase/firestore';
import confetti from 'canvas-confetti';

interface MovieContextType {
  movies: Movie[];
  categories: Category[];
  purchases: Purchase[];
  favorites: FavoriteItem[];
  watchHistory: WatchHistoryItem[];
  selectedMovie: Movie | null;
  activePlayingMovie: Movie | null;
  activeEpisodeIndex: number;
  purchasingMovie: Movie | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  selectedType: 'ALL' | 'FREE' | 'PREMIUM';
  setSelectedType: (type: 'ALL' | 'FREE' | 'PREMIUM') => void;
  filteredMovies: Movie[];
  openMovieDetail: (movie: Movie) => void;
  closeMovieDetail: () => void;
  openPlayer: (movie: Movie, episodeIndex?: number) => void;
  closePlayer: () => void;
  setActiveEpisodeIndex: (index: number) => void;
  openPurchaseModal: (movie: Movie) => void;
  closePurchaseModal: () => void;
  hasPurchased: (movieId: string) => boolean;
  canWatchMovie: (movie: Movie) => { allowed: boolean; reason?: string };
  purchaseMovie: (movieId: string, paymentMethod?: string) => Promise<{ success: boolean; message: string }>;
  toggleFavorite: (movieId: string) => void;
  isFavorite: (movieId: string) => boolean;
  updateWatchProgress: (movieId: string, progressSeconds: number, totalSeconds: number, episodeNumber?: number) => void;
  getWatchProgress: (movieId: string, episodeNumber?: number) => { progress: number; total: number; percentage: number } | null;
  deleteHistoryItem: (id: string) => void;
  // Admin handlers
  addMovie: (movieData: Omit<Movie, 'id' | 'createdAt'>) => Promise<void>;
  updateMovie: (id: string, movieData: Partial<Movie>) => Promise<void>;
  deleteMovie: (id: string) => Promise<void>;
  addCategory: (catData: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, catData: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  resetToSampleData: () => Promise<void>;
  isSyncing: boolean;
}

const MovieContext = createContext<MovieContextType | undefined>(undefined);

const STORAGE_KEY_MOVIES = 'khmerflix_movies';
const STORAGE_KEY_CATEGORIES = 'khmerflix_categories';
const STORAGE_KEY_PURCHASES = 'khmerflix_purchases';
const STORAGE_KEY_FAVORITES = 'khmerflix_favorites';
const STORAGE_KEY_HISTORY = 'khmerflix_history';

export const MovieProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, triggerGuestPrompt, setAuthModalOpen, setAuthModalMode } = useAuth();
  const [isSyncing, setIsSyncing] = useState(false);

  const [movies, setMovies] = useState<Movie[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MOVIES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MOVIES;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CATEGORIES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_CATEGORIES;
  });

  const [purchases, setPurchases] = useState<Purchase[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PURCHASES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FAVORITES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [watchHistory, setWatchHistory] = useState<WatchHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // Modal and Navigation States
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [activePlayingMovie, setActivePlayingMovie] = useState<Movie | null>(null);
  const [activeEpisodeIndex, setActiveEpisodeIndex] = useState<number>(0);
  const [purchasingMovie, setPurchasingMovie] = useState<Movie | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<'ALL' | 'FREE' | 'PREMIUM'>('ALL');

  // Sync Movies from Cloud Firestore
  useEffect(() => {
    try {
      const moviesCol = collection(db, 'movies');
      const unsubscribe = onSnapshot(moviesCol, async (snapshot) => {
        if (snapshot.empty) {
          // Auto-seed initial movies library to Cloud Firestore
          setIsSyncing(true);
          try {
            const batch = writeBatch(db);
            INITIAL_MOVIES.forEach(movie => {
              const docRef = doc(db, 'movies', movie.id);
              batch.set(docRef, movie);
            });
            await batch.commit();
          } catch (seedErr) {
            console.error('Error seeding initial movies to Firestore:', seedErr);
          } finally {
            setIsSyncing(false);
          }
        } else {
          const loadedMovies: Movie[] = [];
          snapshot.forEach(docSnap => {
            loadedMovies.push({
              ...(docSnap.data() as Movie),
              id: docSnap.id
            });
          });
          setMovies(loadedMovies);
        }
      }, (error) => {
        console.warn('Movies snapshot error, using local state:', error);
      });

      return () => unsubscribe();
    } catch (err) {
      console.warn('Firestore movies listener initialization warning:', err);
    }
  }, []);

  // Sync Categories from Cloud Firestore
  useEffect(() => {
    try {
      const catCol = collection(db, 'categories');
      const unsubscribe = onSnapshot(catCol, async (snapshot) => {
        if (snapshot.empty) {
          try {
            const batch = writeBatch(db);
            INITIAL_CATEGORIES.forEach(cat => {
              const docRef = doc(db, 'categories', cat.id);
              batch.set(docRef, cat);
            });
            await batch.commit();
          } catch (e) {
            console.error('Error seeding categories to Firestore:', e);
          }
        } else {
          const loadedCats: Category[] = [];
          snapshot.forEach(docSnap => {
            loadedCats.push({
              ...(docSnap.data() as Category),
              id: docSnap.id
            });
          });
          setCategories(loadedCats);
        }
      }, (err) => {
        console.warn('Categories snapshot notice:', err);
      });

      return () => unsubscribe();
    } catch (e) {
      console.warn('Firestore categories warning:', e);
    }
  }, []);

  // Sync Purchases from Cloud Firestore
  useEffect(() => {
    try {
      const purCol = collection(db, 'purchases');
      const unsubscribe = onSnapshot(purCol, (snapshot) => {
        const loaded: Purchase[] = [];
        snapshot.forEach(docSnap => {
          loaded.push({
            ...(docSnap.data() as Purchase),
            id: docSnap.id
          });
        });
        setPurchases(loaded);
      }, (err) => {
        console.warn('Purchases snapshot notice:', err);
      });

      return () => unsubscribe();
    } catch (e) {
      console.warn('Firestore purchases warning:', e);
    }
  }, []);

  // Persist storage backups
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MOVIES, JSON.stringify(movies));
  }, [movies]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PURCHASES, JSON.stringify(purchases));
  }, [purchases]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(watchHistory));
  }, [watchHistory]);

  // Filtered movies calculation
  const filteredMovies = movies.filter(m => {
    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchKh = m.titleKh?.toLowerCase().includes(q);
      const matchEn = m.titleEn?.toLowerCase().includes(q);
      const matchGenre = m.genres?.some(g => g.toLowerCase().includes(q));
      const matchCast = m.cast?.some(c => c.toLowerCase().includes(q));
      if (!matchKh && !matchEn && !matchGenre && !matchCast) return false;
    }

    // Category filter
    if (selectedCategory !== 'all') {
      const catMatch = m.category?.toLowerCase() === selectedCategory.toLowerCase() ||
        m.country?.toLowerCase() === selectedCategory.toLowerCase() ||
        m.genres?.some(g => g.toLowerCase() === selectedCategory.toLowerCase());
      if (!catMatch) return false;
    }

    // Type filter
    if (selectedType !== 'ALL') {
      if (m.type !== selectedType) return false;
    }

    return true;
  });

  const hasPurchased = (movieId: string): boolean => {
    if (!user) return false;
    if (user.role === 'admin') return true; // Admins have full access
    return purchases.some(p => (p.userId === user.uid || (p as any).userPhone === user.phone) && p.movieId === movieId && p.status === 'completed');
  };

  const canWatchMovie = (movie: Movie): { allowed: boolean; reason?: string } => {
    if (movie.type === 'FREE') {
      return { allowed: true };
    }

    if (!user) {
      return {
        allowed: false,
        reason: 'សូម Login និងទិញរឿងសិន។'
      };
    }

    if (user.role === 'admin' || hasPurchased(movie.id)) {
      return { allowed: true };
    }

    return {
      allowed: false,
      reason: 'រឿងនេះជាប្រភេទ PREMIUM។ សូមចុចទិញដើម្បីទស្សនា។'
    };
  };

  const openMovieDetail = (movie: Movie) => {
    setSelectedMovie(movie);
  };

  const closeMovieDetail = () => {
    setSelectedMovie(null);
  };

  const openPlayer = async (movie: Movie, episodeIndex = 0) => {
    const check = canWatchMovie(movie);
    if (!check.allowed) {
      if (!user) {
        triggerGuestPrompt('សូម Login និងទិញរឿងសិន។');
        setAuthModalMode('login');
        setAuthModalOpen(true);
      } else {
        openPurchaseModal(movie);
      }
      return;
    }
    setActiveEpisodeIndex(episodeIndex);
    setActivePlayingMovie(movie);

    // Increase view count in Cloud Firestore
    const newViews = (movie.views || 0) + 1;
    setMovies(prev =>
      prev.map(m => (m.id === movie.id ? { ...m, views: newViews } : m))
    );
    try {
      await updateDoc(doc(db, 'movies', movie.id), { views: newViews });
    } catch (e) {
      console.warn('View count update error:', e);
    }
  };

  const closePlayer = () => {
    setActivePlayingMovie(null);
  };

  const openPurchaseModal = (movie: Movie) => {
    if (!user) {
      triggerGuestPrompt('សូម Login និងទិញរឿងសិន។');
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }
    setPurchasingMovie(movie);
  };

  const closePurchaseModal = () => {
    setPurchasingMovie(null);
  };

  const purchaseMovie = async (movieId: string, paymentMethod = 'KHQR Bakong'): Promise<{ success: boolean; message: string }> => {
    if (!user) {
      triggerGuestPrompt('សូម Login និងទិញរឿងសិន។');
      return { success: false, message: 'សូម Login ជាមុនសិន' };
    }

    const movie = movies.find(m => m.id === movieId);
    if (!movie) {
      return { success: false, message: 'រកមិនឃើញទិន្នន័យភាពយន្ត' };
    }

    if (hasPurchased(movieId)) {
      return { success: true, message: 'អ្នកបានទិញភាពយន្តនេះរួចហើយ!' };
    }

    const purchaseId = `pur-${Date.now()}`;
    const newPurchase: Purchase = {
      id: purchaseId,
      userId: user.uid,
      movieId: movie.id,
      amount: movie.price,
      purchaseDate: new Date().toISOString(),
      status: 'completed',
      paymentMethod,
      movieTitleKh: movie.titleKh,
      movieTitleEn: movie.titleEn,
      poster: movie.poster
    };

    setPurchases(prev => [newPurchase, ...prev]);

    // Save to Cloud Firestore
    try {
      await setDoc(doc(db, 'purchases', purchaseId), {
        ...newPurchase,
        userPhone: user.phone
      });
    } catch (err) {
      console.error('Error recording purchase in Firestore:', err);
    }

    // Celebrate with confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // ignore
    }

    return {
      success: true,
      message: `ទិញរឿង "${movie.titleKh}" ជោគជ័យ! អ្នកអាចទស្សនាបានរហូត (Unlocked Forever)`
    };
  };

  const toggleFavorite = (movieId: string) => {
    if (!user) {
      triggerGuestPrompt('សូម Login ដើម្បីរក្សាទុករឿងពេញចិត្ត');
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }

    setFavorites(prev => {
      const exists = prev.some(f => f.userId === user.uid && f.movieId === movieId);
      if (exists) {
        return prev.filter(f => !(f.userId === user.uid && f.movieId === movieId));
      } else {
        return [
          {
            id: `fav-${Date.now()}`,
            userId: user.uid,
            movieId,
            addedAt: new Date().toISOString()
          },
          ...prev
        ];
      }
    });
  };

  const isFavorite = (movieId: string): boolean => {
    if (!user) return false;
    return favorites.some(f => f.userId === user.uid && f.movieId === movieId);
  };

  const updateWatchProgress = async (
    movieId: string,
    progressSeconds: number,
    totalSeconds: number,
    episodeNumber = 1
  ) => {
    if (!user) return;

    const historyId = `wh-${user.uid}-${movieId}`;
    const historyItem: WatchHistoryItem = {
      id: historyId,
      userId: user.uid,
      movieId,
      lastWatchedAt: new Date().toISOString(),
      progressSeconds,
      totalSeconds,
      episodeNumber
    };

    setWatchHistory(prev => {
      const filtered = prev.filter(h => !(h.userId === user.uid && h.movieId === movieId));
      return [historyItem, ...filtered];
    });

    try {
      await setDoc(doc(db, 'watchHistory', historyId), historyItem);
    } catch (e) {
      // local fallback
    }
  };

  const getWatchProgress = (movieId: string, episodeNumber = 1) => {
    if (!user) return null;
    const item = watchHistory.find(
      h => h.userId === user.uid && h.movieId === movieId && (h.episodeNumber || 1) === episodeNumber
    );
    if (!item || !item.totalSeconds) return null;
    const percentage = Math.min(100, Math.round((item.progressSeconds / item.totalSeconds) * 100));
    return {
      progress: item.progressSeconds,
      total: item.totalSeconds,
      percentage
    };
  };

  const deleteHistoryItem = async (id: string) => {
    setWatchHistory(prev => prev.filter(h => h.id !== id));
    try {
      await deleteDoc(doc(db, 'watchHistory', id));
    } catch (e) {
      // ignore
    }
  };

  // Admin Actions with Cloud Firestore Real-time Sync
  const addMovie = async (movieData: Omit<Movie, 'id' | 'createdAt'>) => {
    const movieId = `mov-${Date.now()}`;
    const newMovie: Movie = {
      ...movieData,
      id: movieId,
      createdAt: new Date().toISOString(),
      views: 0
    };
    setMovies(prev => [newMovie, ...prev]);

    try {
      await setDoc(doc(db, 'movies', movieId), newMovie);
    } catch (err) {
      console.error('Error saving movie to Firestore:', err);
    }
  };

  const updateMovie = async (id: string, movieData: Partial<Movie>) => {
    setMovies(prev =>
      prev.map(m => (m.id === id ? { ...m, ...movieData } : m))
    );
    if (selectedMovie?.id === id) {
      setSelectedMovie(prev => (prev ? { ...prev, ...movieData } : null));
    }

    try {
      await updateDoc(doc(db, 'movies', id), movieData);
    } catch (err) {
      console.error('Error updating movie in Firestore:', err);
    }
  };

  const deleteMovie = async (id: string) => {
    setMovies(prev => prev.filter(m => m.id !== id));
    if (selectedMovie?.id === id) {
      setSelectedMovie(null);
    }

    try {
      await deleteDoc(doc(db, 'movies', id));
    } catch (err) {
      console.error('Error deleting movie from Firestore:', err);
    }
  };

  const addCategory = async (catData: Omit<Category, 'id'>) => {
    const catId = `cat-${Date.now()}`;
    const newCat: Category = {
      ...catData,
      id: catId
    };
    setCategories(prev => [...prev, newCat]);

    try {
      await setDoc(doc(db, 'categories', catId), newCat);
    } catch (err) {
      console.error('Error saving category to Firestore:', err);
    }
  };

  const updateCategory = async (id: string, catData: Partial<Category>) => {
    setCategories(prev =>
      prev.map(c => (c.id === id ? { ...c, ...catData } : c))
    );

    try {
      await updateDoc(doc(db, 'categories', id), catData);
    } catch (err) {
      console.error('Error updating category in Firestore:', err);
    }
  };

  const deleteCategory = async (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));

    try {
      await deleteDoc(doc(db, 'categories', id));
    } catch (err) {
      console.error('Error deleting category from Firestore:', err);
    }
  };

  const resetToSampleData = async () => {
    setMovies(INITIAL_MOVIES);
    setCategories(INITIAL_CATEGORIES);
    localStorage.removeItem(STORAGE_KEY_MOVIES);
    localStorage.removeItem(STORAGE_KEY_CATEGORIES);

    try {
      const batch = writeBatch(db);
      INITIAL_MOVIES.forEach(movie => {
        batch.set(doc(db, 'movies', movie.id), movie);
      });
      INITIAL_CATEGORIES.forEach(cat => {
        batch.set(doc(db, 'categories', cat.id), cat);
      });
      await batch.commit();
    } catch (e) {
      console.error('Error resetting Firestore to sample data:', e);
    }
  };

  return (
    <MovieContext.Provider
      value={{
        movies,
        categories,
        purchases,
        favorites,
        watchHistory,
        selectedMovie,
        activePlayingMovie,
        activeEpisodeIndex,
        purchasingMovie,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedType,
        setSelectedType,
        filteredMovies,
        openMovieDetail,
        closeMovieDetail,
        openPlayer,
        closePlayer,
        setActiveEpisodeIndex,
        openPurchaseModal,
        closePurchaseModal,
        hasPurchased,
        canWatchMovie,
        purchaseMovie,
        toggleFavorite,
        isFavorite,
        updateWatchProgress,
        getWatchProgress,
        deleteHistoryItem,
        addMovie,
        updateMovie,
        deleteMovie,
        addCategory,
        updateCategory,
        deleteCategory,
        resetToSampleData,
        isSyncing
      }}
    >
      {children}
    </MovieContext.Provider>
  );
};

export const useMovies = () => {
  const context = useContext(MovieContext);
  if (!context) {
    throw new Error('useMovies must be used within a MovieProvider');
  }
  return context;
};
