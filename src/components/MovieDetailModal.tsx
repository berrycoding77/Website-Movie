import React, { useState } from 'react';
import { 
  X, 
  Play, 
  ShoppingBag, 
  Heart, 
  Star, 
  Clock, 
  Calendar, 
  Film, 
  Check, 
  User as CastIcon,
  Tv
} from 'lucide-react';
import { Movie } from '../types';
import { useAuth } from '../context/AuthContext';
import { useMovies } from '../context/MovieContext';

interface MovieDetailModalProps {
  movie: Movie;
  onClose: () => void;
}

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({ movie, onClose }) => {
  const { language, user } = useAuth();
  const { 
    movies, 
    openPlayer, 
    openPurchaseModal, 
    hasPurchased, 
    toggleFavorite, 
    isFavorite,
    openMovieDetail 
  } = useMovies();

  const [selectedEpIndex, setSelectedEpIndex] = useState(0);
  const [showTrailerVideo, setShowTrailerVideo] = useState(false);

  const purchased = hasPurchased(movie.id);
  const favorited = isFavorite(movie.id);

  // Related movies based on category / genre
  const relatedMovies = movies
    .filter(m => m.id !== movie.id && (m.category === movie.category || m.country === movie.country))
    .slice(0, 4);

  const handleMainAction = () => {
    if (movie.type === 'FREE' || purchased || user?.role === 'admin') {
      openPlayer(movie, selectedEpIndex);
      onClose();
    } else {
      openPurchaseModal(movie);
    }
  };

  return (
    <div
      id="movie-detail-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="movie-detail-modal-card"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-[#0e0e0e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          id="movie-detail-close-btn"
          className="absolute top-4 right-4 z-30 p-2.5 rounded-full glass hover:bg-[#E50914] text-white transition-all hover:scale-110 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Banner / Trailer Area */}
        <div className="relative aspect-video sm:h-80 w-full overflow-hidden bg-black">
          {showTrailerVideo ? (
            <video
              src={movie.trailerUrl}
              autoPlay
              controls
              className="w-full h-full object-cover"
            />
          ) : (
            <>
              <img
                src={movie.banner}
                alt={movie.titleEn}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0e] via-[#0e0e0e]/40 to-transparent" />
              
              {/* Play Trailer Floating Button */}
              <button
                onClick={() => setShowTrailerVideo(true)}
                className="absolute inset-0 flex flex-col items-center justify-center gap-2 group/play cursor-pointer"
              >
                <div className="w-16 h-16 rounded-full bg-[#E50914] group-hover/play:bg-[#b20710] text-white flex items-center justify-center shadow-2xl shadow-red-900/60 transform group-hover/play:scale-110 transition-all red-glow">
                  <Play className="w-7 h-7 fill-white translate-x-0.5" />
                </div>
                <span className="text-xs font-bold text-white glass px-3.5 py-1 rounded-full border border-white/10">
                  {language === 'km' ? 'មើល Trailer សង្ខេប' : 'Play Preview Trailer'}
                </span>
              </button>
            </>
          )}

          {/* Quick Badges in Header */}
          <div className="absolute bottom-4 left-4 sm:left-6 flex flex-wrap items-center gap-2 pointer-events-none">
            <span
              className={`px-2.5 py-1 rounded text-xs font-bold shadow-lg ${
                movie.type === 'FREE'
                  ? 'bg-[#E50914] text-white'
                  : purchased
                  ? 'bg-blue-600 text-white flex items-center gap-1'
                  : 'premium-badge'
              }`}
            >
              {movie.type === 'FREE' ? 'FREE' : purchased ? 'PURCHASED' : `PREMIUM $${movie.price}`}
            </span>

            <span className="flex items-center gap-1 px-2.5 py-1 rounded glass text-yellow-400 text-xs font-bold">
              <Star className="w-3.5 h-3.5 fill-yellow-400" />
              {movie.rating}
            </span>

            <span className="px-2.5 py-1 rounded glass text-gray-200 text-xs font-medium">
              {movie.year}
            </span>

            <span className="px-2.5 py-1 rounded glass text-gray-200 text-xs font-medium">
              {movie.duration}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 md:p-8 space-y-6 max-h-[60vh] overflow-y-auto">
          
          {/* Main Titles & Action Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {language === 'km' ? movie.titleKh : movie.titleEn}
              </h2>
              <p className="text-sm font-medium text-gray-400">
                {language === 'km' ? movie.titleEn : movie.titleKh}
              </p>
            </div>

            {/* Dynamic Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                id="modal-main-action-btn"
                onClick={handleMainAction}
                className={`flex items-center space-x-2 px-6 sm:px-8 py-3 rounded-md font-bold text-sm sm:text-base shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer ${
                  movie.type === 'FREE' || purchased || user?.role === 'admin'
                    ? 'bg-white text-black hover:bg-gray-200'
                    : 'bg-[#E50914] text-white hover:bg-[#b20710] red-glow'
                }`}
              >
                {movie.type === 'FREE' || purchased || user?.role === 'admin' ? (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>
                      {purchased
                        ? (language === 'km' ? 'ទស្សនាឥឡូវ (បានទិញ)' : 'Watch Now')
                        : (language === 'km' ? 'ទស្សនាភាពយន្ត' : 'Watch Movie')}
                    </span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5" />
                    <span>
                      {language === 'km' ? `ទិញរឿងឥឡូវ ($${movie.price})` : `Buy Movie ($${movie.price})`}
                    </span>
                  </>
                )}
              </button>

              <button
                id="modal-favorite-toggle-btn"
                onClick={() => toggleFavorite(movie.id)}
                className={`p-3 rounded-md glass transition-all hover:scale-110 cursor-pointer ${
                  favorited
                    ? 'border-[#E50914] bg-[#E50914]/20 text-[#E50914]'
                    : 'text-white hover:bg-white/20'
                }`}
                title="Favorite"
              >
                <Heart className={`w-5 h-5 ${favorited ? 'fill-[#E50914] text-[#E50914]' : ''}`} />
              </button>
            </div>
          </div>

          {/* Synopsis & Meta Columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left Column: Synopsis */}
            <div className="md:col-span-2 space-y-4">
              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                  {language === 'km' ? 'សាច់រឿងសង្ខេប (Synopsis)' : 'Synopsis'}
                </h4>
                <p className="text-sm text-gray-200 leading-relaxed font-normal">
                  {language === 'km' ? movie.descriptionKh : movie.descriptionEn}
                </p>
                <p className="text-xs text-gray-400 leading-relaxed mt-2 italic">
                  {language === 'km' ? movie.descriptionEn : movie.descriptionKh}
                </p>
              </div>

              {/* Episodes List (if series) */}
              {movie.episodes && movie.episodes.length > 0 && (
                <div className="pt-2">
                  <div className="flex items-center space-x-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                    <Tv className="w-4 h-4 text-red-500" />
                    <span>{language === 'km' ? 'បញ្ជីភាគ (Episodes)' : 'Episodes List'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {movie.episodes.map((ep, idx) => (
                      <div
                        key={ep.id}
                        onClick={() => {
                          setSelectedEpIndex(idx);
                          openPlayer(movie, idx);
                          onClose();
                        }}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                          selectedEpIndex === idx
                            ? 'bg-red-950/40 border-red-600 text-white'
                            : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-300'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                            {ep.episodeNumber}
                          </div>
                          <div className="truncate">
                            <p className="text-xs font-semibold text-white truncate">
                              {language === 'km' ? ep.titleKh : ep.titleEn}
                            </p>
                            <p className="text-[10px] text-gray-400 font-mono">
                              {ep.duration}
                            </p>
                          </div>
                        </div>
                        <Play className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Cast, Genres, Details */}
            <div className="space-y-4 bg-white/5 p-4 rounded-2xl border border-white/5">
              <div>
                <h5 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  {language === 'km' ? 'តួសម្តែង (Cast)' : 'Cast'}
                </h5>
                <div className="space-y-1">
                  {movie.cast.map((actor, idx) => (
                    <p key={idx} className="text-xs text-gray-200 font-medium flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                      <span>{actor}</span>
                    </p>
                  ))}
                </div>
              </div>

              {movie.director && (
                <div>
                  <h5 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    {language === 'km' ? 'ដឹកនាំរឿង (Director)' : 'Director'}
                  </h5>
                  <p className="text-xs text-gray-200">{movie.director}</p>
                </div>
              )}

              <div>
                <h5 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  {language === 'km' ? 'ប្រភេទ (Genres)' : 'Genres'}
                </h5>
                <div className="flex flex-wrap gap-1.5">
                  {movie.genres.map((genre, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-white/10 text-gray-300 font-medium"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h5 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  {language === 'km' ? 'ប្រទេស (Country)' : 'Country'}
                </h5>
                <p className="text-xs text-gray-200 font-semibold">{movie.country}</p>
              </div>
            </div>
          </div>

          {/* Related Movies */}
          {relatedMovies.length > 0 && (
            <div className="pt-4 border-t border-white/10">
              <h4 className="text-sm font-bold text-white mb-3">
                {language === 'km' ? 'ភាពយន្តស្រដៀងគ្នា (Related Movies)' : 'More Like This'}
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {relatedMovies.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => openMovieDetail(rel)}
                    className="group relative rounded-xl overflow-hidden bg-black/40 border border-white/10 hover:border-red-500 cursor-pointer transition-all"
                  >
                    <div className="aspect-[2/3] w-full overflow-hidden">
                      <img
                        src={rel.poster}
                        alt={rel.titleEn}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="p-2">
                      <h6 className="text-xs font-bold text-white truncate group-hover:text-red-400">
                        {language === 'km' ? rel.titleKh : rel.titleEn}
                      </h6>
                      <div className="flex items-center justify-between text-[10px] text-gray-400 mt-1">
                        <span>{rel.year}</span>
                        <span className="text-yellow-400 font-bold">★ {rel.rating}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
