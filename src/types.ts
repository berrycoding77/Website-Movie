export type UserRole = 'guest' | 'user' | 'admin';

export type MovieType = 'FREE' | 'PREMIUM';

export interface MovieEpisode {
  id: string;
  episodeNumber: number;
  titleKh: string;
  titleEn: string;
  videoUrl: string;
  duration: string;
  thumbnail?: string;
}

export interface Movie {
  id: string;
  titleKh: string;
  titleEn: string;
  descriptionKh: string;
  descriptionEn: string;
  poster: string;
  banner: string;
  trailerUrl: string;
  videoUrl: string;
  category: string;
  country: 'Khmer' | 'Thai' | 'Korean' | 'Chinese' | 'Western' | 'Japan';
  genres: string[];
  year: number;
  duration: string;
  rating: number; // e.g. 8.8
  episodes?: MovieEpisode[];
  type: MovieType;
  price: number; // e.g. 1.99, 0 for FREE
  isTrending?: boolean;
  isNewRelease?: boolean;
  cast: string[];
  director?: string;
  createdAt: string;
  views?: number;
}

export interface Purchase {
  id: string;
  userId: string;
  movieId: string;
  amount: number;
  purchaseDate: string;
  status: 'completed' | 'refunded';
  paymentMethod?: string;
  movieTitleKh?: string;
  movieTitleEn?: string;
  poster?: string;
}

export interface UserProfile {
  uid: string;
  phone?: string;
  email?: string;
  name: string;
  avatar: string;
  role: UserRole;
  createdAt: string;
  disabled?: boolean;
  loginProvider?: 'google' | 'phone';
}

export interface WatchHistoryItem {
  id: string;
  userId: string;
  movieId: string;
  lastWatchedAt: string;
  progressSeconds: number;
  totalSeconds: number;
  episodeNumber?: number;
  movie?: Movie;
}

export interface FavoriteItem {
  id: string;
  userId: string;
  movieId: string;
  addedAt: string;
  movie?: Movie;
}

export interface Category {
  id: string;
  nameKh: string;
  nameEn: string;
  slug: string;
  icon?: string;
  color?: string;
}

export type Language = 'km' | 'en';
