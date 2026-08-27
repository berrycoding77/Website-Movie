import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Film } from 'lucide-react';
import { Movie } from '../types';
import { MovieCard } from './MovieCard';
import { useAuth } from '../context/AuthContext';

interface MovieRowProps {
  id?: string;
  titleKh: string;
  titleEn: string;
  movies: Movie[];
  icon?: React.ReactNode;
  tag?: string;
  onSeeAll?: () => void;
}

export const MovieRow: React.FC<MovieRowProps> = ({
  id,
  titleKh,
  titleEn,
  movies,
  icon,
  tag,
  onSeeAll
}) => {
  const { language } = useAuth();
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -500 : 500;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (!movies || movies.length === 0) return null;

  return (
    <div id={id} className="relative py-4 space-y-3 group/row">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-8 lg:px-10">
        <div className="flex items-center space-x-3">
          {icon && <div className="text-[#E50914]">{icon}</div>}
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {language === 'km' ? titleKh : titleEn}
              </h2>
              {tag && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E50914]/20 text-[#E50914] font-bold border border-[#E50914]/40">
                  {tag}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 font-medium">
              {language === 'km' ? titleEn : titleKh}
            </p>
          </div>
        </div>

        {onSeeAll && (
          <button
            onClick={onSeeAll}
            className="text-xs font-bold text-[#E50914] hover:underline uppercase tracking-wider transition-colors flex items-center space-x-1 cursor-pointer"
          >
            <span>{language === 'km' ? 'មើលទាំងអស់' : 'See All'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Row Carousel Area */}
      <div className="relative">
        {/* Left Arrow */}
        <button
          onClick={() => handleScroll('left')}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full glass hover:bg-[#E50914] hover:border-[#E50914] text-white flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-all shadow-xl hover:scale-110 cursor-pointer"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Scrollable Container */}
        <div
          ref={scrollRef}
          className="flex space-x-4 overflow-x-auto no-scrollbar px-4 sm:px-8 lg:px-10 py-3 scroll-smooth"
        >
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => handleScroll('right')}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full glass hover:bg-[#E50914] hover:border-[#E50914] text-white flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-all shadow-xl hover:scale-110 cursor-pointer"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
