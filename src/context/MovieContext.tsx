import React, { createContext, useContext, useState, useEffect } from 'react';
import { Movie, Category, Purchase, FavoriteItem, WatchHistoryItem } from '../types';
import { INITIAL_MOVIES, INITIAL_CATEGORIES } from '../data/initialData';
import { useAuth } from './AuthContext';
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
  addMovie: (movieData: Omit<Movie, 'id' | 'createdAt'>) => void;
  updateMovie: (id: string, movieData: Partial<Movie>) => void;
  deleteMovie: (id: string) => void;
  addCategory: (catData: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, catData: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  resetToSampleData: () => void;
}

const MovieContext = createContext<MovieContextType | undefined>(undefined);

const STORAGE_KEY_MOVIES = 'khmerflix_movies';
const STORAGE_KEY_CATEGORIES = 'khmerflix_categories';
const STORAGE_KEY_PURCHASES = 'khmerflix_purchases';
const STORAGE_KEY_FAVORITES = 'khmerflix_favorites';
const STORAGE_KEY_HISTORY = 'khmerflix_history';

export const MovieProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, triggerGuestPrompt, setAuthModalOpen, setAuthModalMode } = useAuth();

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
    // Seed initial mock purchase for demo user
    return [
      {
        id: 'pur-seed-01',
        userId: 'user-khmer-002',
        movieId: 'mov-1',
        amount: 2.99,
        purchaseDate: '2024-02-20T14:30:00.000Z',
        status: 'completed',
        paymentMethod: 'KHQR Bakong',
        movieTitleKh: 'ព្រលឹងប្រាសាទអង្គរ',
        movieTitleEn: 'Soul of Angkor',
        poster: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80'
      }
    ];
  });

  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FAVORITES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      { id: 'fav-1', userId: 'user-khmer-002', movieId: 'mov-1', addedAt: '2024-02-20T00:00:00.000Z' },
      { id: 'fav-2', userId: 'user-khmer-002', movieId: 'mov-2', addedAt: '2024-02-21T00:00:00.000Z' }
    ];
  });

  const [watchHistory, setWatchHistory] = useState<WatchHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: 'wh-1',
        userId: 'user-khmer-002',
        movieId: 'mov-2',
        lastWatchedAt: '2024-03-01T18:00:00.000Z',
        progressSeconds: 1420,
        totalSeconds: 6900,
        episodeNumber: 1
      }
    ];
  });

  // Modal and Navigation States
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [activePlayingMovie, setActivePlayingMovie] = useState<Movie | null>(null);
  const [activeEpisodeIndex, setActiveEpisodeIndex] = useState<number>(0);
  const [purchasingMovie, setPurchasingMovie] = useState<Movie | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<'ALL' | 'FREE' | 'PREMIUM'>('ALL');

  // Filtered movies calculation
  const filteredMovies = movies.filter(m => {
    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchKh = m.titleKh.toLowerCase().includes(q);
      const matchEn = m.titleEn.toLowerCase().includes(q);
      const matchGenre = m.genres.some(g => g.toLowerCase().includes(q));
      const matchCast = m.cast.some(c => c.toLowerCase().includes(q));
      if (!matchKh && !matchEn && !matchGenre && !matchCast) return false;
    }

    // Category filter
    if (selectedCategory !== 'all') {
      const catMatch = m.category.toLowerCase() === selectedCategory.toLowerCase() ||
        m.country.toLowerCase() === selectedCategory.toLowerCase() ||
        m.genres.some(g => g.toLowerCase() === selectedCategory.toLowerCase());
      if (!catMatch) return false;
    }

    // Type filter
    if (selectedType !== 'ALL') {
      if (m.type !== selectedType) return false;
    }

    return true;
  });

  // Persist storage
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

  const hasPurchased = (movieId: string): boolean => {
    if (!user) return false;
    if (user.role === 'admin') return true; // Admins have full access
    return purchases.some(p => p.userId === user.uid && p.movieId === movieId && p.status === 'completed');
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

  const openPlayer = (movie: Movie, episodeIndex = 0) => {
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
    // Increase view count
    setMovies(prev =>
      prev.map(m => (m.id === movie.id ? { ...m, views: (m.views || 0) + 1 } : m))
    );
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

    const newPurchase: Purchase = {
      id: `pur-${Date.now()}`,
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

  const updateWatchProgress = (
    movieId: string,
    progressSeconds: number,
    totalSeconds: number,
    episodeNumber = 1
  ) => {
    if (!user) return; // Only logged in users store server/persisted history

    setWatchHistory(prev => {
      const filtered = prev.filter(h => !(h.userId === user.uid && h.movieId === movieId));
      return [
        {
          id: `wh-${Date.now()}`,
          userId: user.uid,
          movieId,
          lastWatchedAt: new Date().toISOString(),
          progressSeconds,
          totalSeconds,
          episodeNumber
        },
        ...filtered
      ];
    });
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

  const deleteHistoryItem = (id: string) => {
    setWatchHistory(prev => prev.filter(h => h.id !== id));
  };

  // Admin Actions
  const addMovie = (movieData: Omit<Movie, 'id' | 'createdAt'>) => {
    const newMovie: Movie = {
      ...movieData,
      id: `mov-${Date.now()}`,
      createdAt: new Date().toISOString(),
      views: 0
    };
    setMovies(prev => [newMovie, ...prev]);
  };

  const updateMovie = (id: string, movieData: Partial<Movie>) => {
    setMovies(prev =>
      prev.map(m => (m.id === id ? { ...m, ...movieData } : m))
    );
    if (selectedMovie?.id === id) {
      setSelectedMovie(prev => (prev ? { ...prev, ...movieData } : null));
    }
  };

  const deleteMovie = (id: string) => {
    setMovies(prev => prev.filter(m => m.id !== id));
    if (selectedMovie?.id === id) {
      setSelectedMovie(null);
    }
  };

  const addCategory = (catData: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...catData,
      id: `cat-${Date.now()}`
    };
    setCategories(prev => [...prev, newCat]);
  };

  const updateCategory = (id: string, catData: Partial<Category>) => {
    setCategories(prev =>
      prev.map(c => (c.id === id ? { ...c, ...catData } : c))
    );
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  const resetToSampleData = () => {
    setMovies(INITIAL_MOVIES);
    setCategories(INITIAL_CATEGORIES);
    localStorage.removeItem(STORAGE_KEY_MOVIES);
    localStorage.removeItem(STORAGE_KEY_CATEGORIES);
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
        resetToSampleData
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
