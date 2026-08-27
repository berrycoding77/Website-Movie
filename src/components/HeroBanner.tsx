import React, { useState } from 'react';
import { Play, Info, Heart, ShoppingBag, Volume2, VolumeX, Sparkles, Star } from 'lucide-react';
import { Movie } from '../types';
import { useAuth } from '../context/AuthContext';
import { useMovies } from '../context/MovieContext';

interface HeroBannerProps {
  movie: Movie;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ movie }) => {
  const { language, user } = useAuth();
  const { 
    openPlayer, 
    openMovieDetail, 
    openPurchaseModal, 
    hasPurchased, 
    toggleFavorite, 
    isFavorite 
  } = useMovies();

  const [isMuted, setIsMuted] = useState(true);
  const purchased = hasPurchased(movie.id);
  const favorited = isFavorite(movie.id);

  const handlePrimaryAction = () => {
    if (movie.type === 'FREE' || purchased || user?.role === 'admin') {
      openPlayer(movie);
    } else {
      openPurchaseModal(movie);
    }
  };

  return (
    <div className="relative w-full h-[540px] sm:h-[580px] md:h-[620px] overflow-hidden flex-shrink-0">
      {/* Backdrop Image */}
      <div className="absolute inset-0 bg-[#1a1a1a]">
        <img
          src={movie.banner}
          alt={movie.titleEn}
          className="w-full h-full object-cover object-center scale-105"
          referrerPolicy="no-referrer"
        />
        {/* Subtle radial & hero gradient overlays */}
        <div className="absolute inset-0 w-full h-full opacity-30 bg-[radial-gradient(circle_at_center,_#333_0%,_#000_100%)] pointer-events-none" />
      </div>
      <div className="absolute inset-0 hero-gradient pointer-events-none" />

      {/* Content Overlay */}
      <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 flex flex-col justify-end pb-12 sm:pb-16 z-10">
        <div className="max-w-xl space-y-3">
          
          {/* Top Tag & Meta */}
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="bg-black/60 border border-[#E50914] text-[#E50914] px-2 py-0.5 text-[10px] rounded uppercase font-bold tracking-widest">
              Original
            </span>
            <span className="text-xs text-gray-400 font-medium">
              {movie.year} • {movie.duration} • {movie.genres.slice(0, 2).join(', ')}
            </span>
            {movie.type === 'PREMIUM' ? (
              <span className="premium-badge px-1.5 py-0.5 rounded text-[10px]">
                PREMIUM
              </span>
            ) : (
              <span className="bg-[#E50914] text-white px-1.5 py-0.5 text-[9px] font-bold rounded">
                FREE
              </span>
            )}
            <span className="text-yellow-400 text-xs font-bold flex items-center gap-1">
              ★ {movie.rating}
            </span>
          </div>

          {/* Titles */}
          <div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white drop-shadow-lg leading-tight tracking-tight">
              {language === 'km' ? movie.titleKh : movie.titleEn}
            </h1>
            <h2 className="text-xl sm:text-2xl font-light text-gray-300 mt-1">
              {language === 'km' ? movie.titleEn : movie.titleKh}
            </h2>
          </div>

          {/* Description */}
          <p className="text-gray-300 text-sm leading-relaxed opacity-90 line-clamp-3">
            {language === 'km' ? movie.descriptionKh : movie.descriptionEn}
          </p>

          {/* Action Buttons in Immersive Theme */}
          <div className="flex flex-wrap items-center gap-3 pt-3">
            {/* Primary Action Button (Play or Purchase) */}
            <button
              id="hero-primary-action-btn"
              onClick={handlePrimaryAction}
              className={`px-6 sm:px-8 py-3 rounded-md font-bold text-sm sm:text-base flex items-center gap-2 transition-all cursor-pointer shadow-lg hover:scale-105 active:scale-95 ${
                movie.type === 'FREE' || purchased || user?.role === 'admin'
                  ? 'bg-white text-black hover:bg-gray-200'
                  : 'bg-[#E50914] text-white hover:bg-[#b20710] shadow-red-900/40 red-glow'
              }`}
            >
              {movie.type === 'FREE' || purchased || user?.role === 'admin' ? (
                <>
                  <span className="text-base font-bold">▶</span>
                  <span>
                    {purchased
                      ? (language === 'km' ? 'មើលឥឡូវនេះ (បានទិញ)' : 'Watch Now (Purchased)')
                      : (language === 'km' ? 'មើលឥឡូវនេះ' : 'Watch Now')}
                  </span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {language === 'km'
                      ? `ទិញរឿង ($${movie.price})`
                      : `Buy Movie ($${movie.price})`}
                  </span>
                </>
              )}
            </button>

            {/* Info Modal Button */}
            <button
              id="hero-more-info-btn"
              onClick={() => openMovieDetail(movie)}
              className="bg-gray-500/40 backdrop-blur-md text-white px-6 sm:px-8 py-3 rounded-md font-bold text-sm sm:text-base flex items-center gap-2 hover:bg-gray-500/60 transition-colors border border-white/10 cursor-pointer hover:scale-105"
            >
              <Info className="w-4 h-4" />
              <span>{language === 'km' ? 'ព័ត៌មានបន្ថែម' : 'More Info'}</span>
            </button>

            {/* Favorite Button */}
            <button
              id="hero-favorite-btn"
              onClick={() => toggleFavorite(movie.id)}
              className={`p-3 rounded-md glass transition-all hover:scale-110 cursor-pointer ${
                favorited
                  ? 'border-[#E50914] bg-[#E50914]/20 text-[#E50914]'
                  : 'text-white hover:bg-white/20'
              }`}
              title={language === 'km' ? 'ដាក់ក្នុងបញ្ជីពេញចិត្ត' : 'Add to Favorites'}
            >
              <Heart className={`w-5 h-5 ${favorited ? 'fill-[#E50914] text-[#E50914]' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
