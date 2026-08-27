import React from 'react';
import { Play, Info, Heart, Star, ShoppingBag, Check } from 'lucide-react';
import { Movie } from '../types';
import { useAuth } from '../context/AuthContext';
import { useMovies } from '../context/MovieContext';

interface MovieCardProps {
  movie: Movie;
  showProgress?: boolean;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, showProgress = true }) => {
  const { language, user } = useAuth();
  const { 
    openPlayer, 
    openMovieDetail, 
    openPurchaseModal, 
    hasPurchased, 
    toggleFavorite, 
    isFavorite,
    getWatchProgress 
  } = useMovies();

  const purchased = hasPurchased(movie.id);
  const favorited = isFavorite(movie.id);
  const progressInfo = showProgress ? getWatchProgress(movie.id) : null;

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (movie.type === 'FREE' || purchased || user?.role === 'admin') {
      openPlayer(movie);
    } else {
      openPurchaseModal(movie);
    }
  };

  return (
    <div
      id={`movie-card-${movie.id}`}
      onClick={() => openMovieDetail(movie)}
      className="group relative flex-shrink-0 w-36 sm:w-44 md:w-52 aspect-[2/3] bg-[#1a1a1a] rounded-lg overflow-hidden border border-white/5 hover:border-[#E50914] transition-all duration-300 transform hover:scale-105 cursor-pointer flex flex-col justify-end shadow-lg"
    >
      {/* Poster Image */}
      <img
        src={movie.poster}
        alt={movie.titleEn}
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        referrerPolicy="no-referrer"
        loading="lazy"
      />

      {/* Cinematic Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-85 pointer-events-none" />

      {/* Top Badges */}
      <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none z-10">
        {/* Type Badge */}
        {movie.type === 'FREE' ? (
          <span className="bg-[#E50914] text-white px-1.5 py-0.5 text-[9px] font-bold rounded shadow-md">
            FREE
          </span>
        ) : purchased ? (
          <span className="px-1.5 py-0.5 rounded bg-blue-600/90 text-white font-bold text-[9px] shadow-md flex items-center gap-1">
            <Check className="w-2.5 h-2.5" /> UNLOCKED
          </span>
        ) : (
          <span className="premium-badge px-1.5 py-0.5 rounded text-[9px] shadow-md">
            PREMIUM
          </span>
        )}

        {/* Rating */}
        <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-sm text-yellow-400 text-[10px] font-bold">
          <Star className="w-2.5 h-2.5 fill-yellow-400" />
          {movie.rating}
        </span>
      </div>

      {/* Hover Quick Actions Overlay */}
      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 z-20">
        <button
          onClick={handlePlayClick}
          className="p-3 rounded-full bg-[#E50914] hover:bg-[#b20710] text-white shadow-xl transform hover:scale-110 active:scale-95 transition-all cursor-pointer red-glow"
          title={movie.type === 'FREE' || purchased ? 'Play' : 'Buy'}
        >
          {movie.type === 'FREE' || purchased || user?.role === 'admin' ? (
            <Play className="w-4 h-4 fill-white translate-x-0.5" />
          ) : (
            <ShoppingBag className="w-4 h-4" />
          )}
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(movie.id);
          }}
          className={`p-2.5 rounded-full glass transition-all hover:scale-110 cursor-pointer ${
            favorited
              ? 'border-[#E50914] bg-[#E50914]/30 text-[#E50914]'
              : 'text-white hover:bg-white/20'
          }`}
          title="Favorite"
        >
          <Heart className={`w-3.5 h-3.5 ${favorited ? 'fill-[#E50914]' : ''}`} />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            openMovieDetail(movie);
          }}
          className="p-2.5 rounded-full glass text-white hover:bg-white/20 transition-all cursor-pointer hover:scale-110"
          title="Info"
        >
          <Info className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Progress Bar (Continue Watching) */}
      {progressInfo && progressInfo.percentage > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-800 z-10">
          <div
            className="h-full bg-[#E50914]"
            style={{ width: `${progressInfo.percentage}%` }}
          />
        </div>
      )}

      {/* Card Info at Bottom */}
      <div className="relative p-3 z-10 flex flex-col justify-end">
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
          {movie.country === 'Khmer' ? 'KHMER' : movie.genres[0] || 'MOVIE'} • {movie.year}
        </p>
        <h3 className="text-sm font-bold text-white truncate group-hover:text-[#E50914] transition-colors drop-shadow">
          {language === 'km' ? movie.titleKh : movie.titleEn}
        </h3>
        <p className="text-[11px] text-gray-400 truncate mt-0.5">
          {language === 'km' ? movie.titleEn : movie.titleKh}
        </p>
      </div>
    </div>
  );
};
