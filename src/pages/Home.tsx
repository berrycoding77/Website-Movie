import React from 'react';
import { 
  Flame, 
  Sparkles, 
  Film, 
  Compass, 
  Tv, 
  Crown, 
  Gift, 
  History, 
  Search, 
  Check, 
  Play
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMovies } from '../context/MovieContext';
import { HeroBanner } from '../components/HeroBanner';
import { MovieRow } from '../components/MovieRow';
import { MovieCard } from '../components/MovieCard';

export const Home: React.FC = () => {
  const { language, user } = useAuth();
  const {
    movies,
    categories,
    selectedCategory,
    setSelectedCategory,
    selectedType,
    setSelectedType,
    searchQuery,
    watchHistory,
    filteredMovies,
    openPlayer
  } = useMovies();

  // Featured movie for Hero Banner
  const heroMovie = movies.find(m => m.id === 'km-001') || movies[0];

  // Specific Row groupings
  const trendingMovies = movies.filter(m => m.isTrending);
  const newReleaseMovies = movies.filter(m => m.isNewRelease);
  const khmerMovies = movies.filter(m => m.country === 'Khmer');
  const asianMovies = movies.filter(m => m.country === 'Korean' || m.country === 'Thai' || m.country === 'Chinese');
  const freeMovies = movies.filter(m => m.type === 'FREE');
  const premiumMovies = movies.filter(m => m.type === 'PREMIUM');

  // Continue Watching list for logged in user
  const userHistory = user ? watchHistory.filter(h => h.userId === user.uid) : [];
  const continueWatchingMovies = userHistory
    .map(h => {
      const movie = movies.find(m => m.id === h.movieId);
      return movie ? { ...movie, historyItem: h } : null;
    })
    .filter(Boolean) as (typeof movies[0] & { historyItem: typeof userHistory[0] })[];

  return (
    <div id="khmerflix-home-view" className="min-h-screen pb-20">
      
      {/* Search Mode Active View */}
      {searchQuery.trim() !== '' ? (
        <div className="pt-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center space-x-2 text-gray-300">
            <Search className="w-5 h-5 text-red-500" />
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {language === 'km' ? 'លទ្ធផលស្វែងរក:' : 'Search Results for:'}{' '}
              <span className="text-red-500 font-mono">"{searchQuery}"</span>
            </h2>
            <span className="text-xs text-gray-400">({filteredMovies.length} movies)</span>
          </div>

          {filteredMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {filteredMovies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center text-gray-400 space-y-3">
              <Film className="w-12 h-12 text-gray-600 mx-auto" />
              <p className="text-base font-semibold">
                {language === 'km'
                  ? `មិនមានខ្សែភាពយន្តណាត្រូវគ្នានឹង "${searchQuery}" ទេ`
                  : `No movies matched "${searchQuery}"`}
              </p>
              <p className="text-xs text-gray-500">
                {language === 'km'
                  ? 'សូមសាកល្បងស្វែងរកដោយប្រើពាក្យគន្លឹះផ្សេងទៀត'
                  : 'Try searching by title in Khmer, English, or genre'}
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Regular Home Layout */
        <>
          {/* Hero Spotlight */}
          {heroMovie && <HeroBanner movie={heroMovie} />}

          {/* Quick Filters Bar (Sticky below hero) */}
          <div className="sticky top-16 z-30 glass border-b border-white/5 py-3 shadow-xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-3">
              
              {/* Categories Pills */}
              <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar w-full sm:w-auto py-1">
                {categories.map((cat) => {
                  const isCatActive = selectedCategory === cat.slug;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.slug)}
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        isCatActive
                          ? 'bg-[#E50914] text-white shadow-lg shadow-red-900/40 red-glow'
                          : 'glass text-gray-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {language === 'km' ? cat.nameKh : cat.nameEn}
                    </button>
                  );
                })}
              </div>

              {/* Free / Premium Toggle */}
              <div className="flex items-center space-x-1 glass p-1 rounded-xl self-end sm:self-auto flex-shrink-0">
                <button
                  onClick={() => setSelectedType('ALL')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedType === 'ALL'
                      ? 'bg-white/20 text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {language === 'km' ? 'ទាំងអស់' : 'All'}
                </button>
                <button
                  onClick={() => setSelectedType('FREE')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedType === 'FREE'
                      ? 'bg-[#E50914] text-white shadow-md'
                      : 'text-gray-400 hover:text-[#E50914]'
                  }`}
                >
                  {language === 'km' ? 'ហ្វ្រី (Free)' : 'Free'}
                </button>
                <button
                  onClick={() => setSelectedType('PREMIUM')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedType === 'PREMIUM'
                      ? 'premium-badge shadow-md'
                      : 'text-gray-400 hover:text-yellow-400'
                  }`}
                >
                  {language === 'km' ? 'Premium 💎' : 'Premium'}
                </button>
              </div>
            </div>
          </div>

          {/* Filtered Grid View (if non-default filter applied) */}
          {(selectedCategory !== 'all' || selectedType !== 'ALL') ? (
            <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 py-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white">
                    {categories.find(c => c.slug === selectedCategory)?.nameKh || 'ភាពយន្ត'}
                    {selectedType !== 'ALL' && ` (${selectedType})`}
                  </h2>
                  <p className="text-xs text-gray-400">
                    {filteredMovies.length} {language === 'km' ? 'រឿងត្រូវបានរកឃើញ' : 'movies available'}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedType('ALL');
                  }}
                  className="text-xs text-red-400 hover:underline font-semibold cursor-pointer"
                >
                  {language === 'km' ? 'សម្អាត Filter' : 'Clear Filters'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filteredMovies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            </div>
          ) : (
            /* Multi-Row Showcase Layout */
            <div className="space-y-8 pt-2">
              
              {/* Continue Watching Row (for logged-in user with history) */}
              {continueWatchingMovies.length > 0 && (
                <div className="py-2 space-y-3">
                  <div className="flex items-center justify-between px-4 sm:px-8 lg:px-10">
                    <div className="flex items-center space-x-2">
                      <History className="w-5 h-5 text-red-500" />
                      <div>
                        <h2 className="text-lg sm:text-xl font-bold text-white">
                          {language === 'km' ? 'បន្តទស្សនា (Continue Watching)' : 'Continue Watching'}
                        </h2>
                        <p className="text-xs text-gray-400">
                          {language === 'km' ? 'ទស្សនាបន្តពីកន្លែងដែលអ្នកបានឈប់' : 'Resume where you left off'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-4 overflow-x-auto no-scrollbar px-4 sm:px-8 lg:px-10 py-2">
                    {continueWatchingMovies.map((movie) => {
                      const h = movie.historyItem;
                      const percentage = h.totalSeconds ? Math.min(100, Math.round((h.progressSeconds / h.totalSeconds) * 100)) : 0;

                      return (
                        <div
                          key={movie.id}
                          onClick={() => openPlayer(movie, (h.episodeNumber || 1) - 1)}
                          className="relative flex-shrink-0 w-48 sm:w-56 rounded-lg overflow-hidden bg-[#161616] border border-white/10 hover:border-[#E50914] cursor-pointer group transition-all"
                        >
                          <div className="aspect-video w-full overflow-hidden bg-black relative">
                            <img
                              src={movie.banner}
                              alt={movie.titleEn}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="p-3 rounded-full bg-[#E50914] text-white shadow-lg">
                                <Play className="w-5 h-5 fill-white translate-x-0.5" />
                              </div>
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-800">
                              <div className="bg-[#E50914] h-full" style={{ width: `${percentage}%` }} />
                            </div>
                          </div>
                          <div className="p-2.5">
                            <h4 className="font-bold text-xs text-white truncate">
                              {language === 'km' ? movie.titleKh : movie.titleEn}
                            </h4>
                            <p className="text-[10px] text-gray-400 mt-0.5">
                              {percentage}% {language === 'km' ? 'បានទស្សនា' : 'watched'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Row 1: Trending Now */}
              <MovieRow
                id="row-trending"
                titleKh="កំពុងពេញនិយម (Trending Now)"
                titleEn="Trending Now"
                icon={<Flame className="w-5 h-5" />}
                tag="TOP 10"
                movies={trendingMovies}
              />

              {/* Row 2: Khmer Movies Highlight */}
              <MovieRow
                id="row-khmer"
                titleKh="ភាពយន្តខ្មែរ (Khmer Cinema)"
                titleEn="Khmer Cinema"
                icon={<Film className="w-5 h-5" />}
                tag="🇰🇭 KHMER"
                movies={khmerMovies}
              />

              {/* Row 3: New Releases */}
              <MovieRow
                id="row-new-release"
                titleKh="ភាពយន្តចេញថ្មីៗ (New Releases)"
                titleEn="New Releases"
                icon={<Sparkles className="w-5 h-5" />}
                tag="NEW"
                movies={newReleaseMovies}
              />

              {/* Row 4: Premium Movies */}
              <MovieRow
                id="row-premium"
                titleKh="ភាពយន្តពិសេស (Premium Blockbusters)"
                titleEn="Premium Blockbusters"
                icon={<Crown className="w-5 h-5" />}
                tag="💎 VIP"
                movies={premiumMovies}
              />

              {/* Row 5: Free Movies */}
              <MovieRow
                id="row-free"
                titleKh="ភាពយន្តទស្សនាដោយឥតគិតថ្លៃ (Free to Stream)"
                titleEn="Free to Stream"
                icon={<Gift className="w-5 h-5" />}
                tag="🎁 FREE"
                movies={freeMovies}
              />

              {/* Row 6: Asian Dramas & Action */}
              <MovieRow
                id="row-asian"
                titleKh="ភាពយន្តកូរ៉េ ថៃ និងចិន (Asian Series & Movies)"
                titleEn="Asian Series & Movies"
                icon={<Tv className="w-5 h-5" />}
                movies={asianMovies}
              />

              {/* Immersive Category Discovery Strip */}
              <div className="px-4 sm:px-8 lg:px-10 pt-4 pb-2">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-white">
                    {language === 'km' ? 'ស្វែងរកតាមប្រភេទ និងប្រទេស' : 'Explore by Category & Region'}
                  </h3>
                </div>
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
                  {[
                    { nameKh: 'ខ្មែរ (Khmer)', nameEn: 'Khmer', emoji: '🏯', slug: 'khmer' },
                    { nameKh: 'កូរ៉េ (Korean)', nameEn: 'Korean', emoji: '🇰🇷', slug: 'korean' },
                    { nameKh: 'ចិន (Chinese)', nameEn: 'Chinese', emoji: '🐉', slug: 'chinese' },
                    { nameKh: 'ថៃ (Thai)', nameEn: 'Thai', emoji: '🐘', slug: 'thai' },
                    { nameKh: 'ជប៉ុន (Japanese)', nameEn: 'Japanese', emoji: '🍣', slug: 'japanese' },
                    { nameKh: 'សកម្មភាព', nameEn: 'Action', emoji: '💥', slug: 'action' },
                    { nameKh: 'កំប្លែង', nameEn: 'Comedy', emoji: '😂', slug: 'comedy' },
                    { nameKh: 'ភ័យរន្ធត់', nameEn: 'Horror', emoji: '👻', slug: 'horror' },
                    { nameKh: 'ស្នេហា', nameEn: 'Romance', emoji: '💖', slug: 'romance' },
                  ].map((item) => {
                    const isSelected = selectedCategory === item.slug;
                    return (
                      <div
                        key={item.slug}
                        onClick={() => setSelectedCategory(item.slug)}
                        className={`flex-shrink-0 px-6 py-3.5 rounded-xl glass transition-all cursor-pointer flex items-center gap-3 ${
                          isSelected
                            ? 'border-[#E50914]/60 bg-[#E50914]/15 text-[#E50914] red-glow'
                            : 'hover:bg-white/15 text-white'
                        }`}
                      >
                        <span className="text-2xl">{item.emoji}</span>
                        <span className="font-bold text-sm">
                          {language === 'km' ? item.nameKh : item.nameEn}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}
        </>
      )}

      {/* Floating Action Indicator (Status / Guest Mode Hint) */}
      <div className="fixed bottom-6 right-6 z-40">
        <div className="glass px-4 py-2 rounded-full flex items-center gap-3 text-xs border-[#E50914]/50 shadow-2xl animate-pulse">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <span className="font-medium">
            {user
              ? (language === 'km' ? `ចូលប្រើជា: ${user.name}` : `Active: ${user.name}`)
              : (language === 'km' ? 'អ្នកទស្សនា (Guest Mode)' : 'Guest Mode')}
          </span>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-20 border-t border-white/10 pt-12 pb-16 bg-[#080808]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-black text-[#E50914] tracking-wider">
                  KHMER<span className="text-white">FLIX</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-600/20 text-red-400 font-bold border border-red-500/30">
                  CAMBODIA #1
                </span>
              </div>
              <p className="text-xs text-gray-400 max-w-md">
                {language === 'km'
                  ? 'វេទិកាមើលភាពយន្តខ្មែរ និងអន្តរជាតិឈានមុខគេក្នុងប្រទេសកម្ពុជា គាំទ្រទាំងរឿង Free និង Premium ជាមួយគុណភាពច្បាស់ត្រជាក់ភ្នែក 4K Ultra HD។'
                  : 'Cambodia\'s premier streaming platform supporting Free & Premium cinema with Khmer phone auth and Bakong KHQR.'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs text-gray-400">
              <div>
                <h5 className="font-bold text-white uppercase text-[11px] mb-2">
                  {language === 'km' ? 'ភាពយន្ត' : 'Movies'}
                </h5>
                <ul className="space-y-1.5">
                  <li><a href="#row-khmer" className="hover:text-white">ភាពយន្តខ្មែរ</a></li>
                  <li><a href="#row-trending" className="hover:text-white">ភាពយន្តពេញនិយម</a></li>
                  <li><a href="#row-free" className="hover:text-white">ភាពយន្ត Free</a></li>
                </ul>
              </div>

              <div>
                <h5 className="font-bold text-white uppercase text-[11px] mb-2">
                  {language === 'km' ? 'ជំនួយ' : 'Support'}
                </h5>
                <ul className="space-y-1.5">
                  <li><span className="hover:text-white">FAQ / សំណួរញឹកញាប់</span></li>
                  <li><span className="hover:text-white">របៀបទូទាត់ KHQR</span></li>
                  <li><span className="hover:text-white">ទំនាក់ទំនង Telegram</span></li>
                </ul>
              </div>

              <div>
                <h5 className="font-bold text-white uppercase text-[11px] mb-2">
                  {language === 'km' ? 'សុវត្ថិភាព' : 'Security'}
                </h5>
                <ul className="space-y-1.5">
                  <li><span className="hover:text-white">Phone Auth (+855)</span></li>
                  <li><span className="hover:text-white">Bakong KHQR Secure</span></li>
                  <li><span className="hover:text-white">Firestore Realtime</span></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-3">
            <p>© {new Date().getFullYear()} KhmerFlix Inc. All rights reserved. Made for Cambodia 🇰🇭</p>
            <div className="flex items-center space-x-4">
              <span>HLS Streaming (.m3u8)</span>
              <span>•</span>
              <span>1080p FHD / 4K UHD</span>
              <span>•</span>
              <span>Khmer Audio & Subtitles</span>
            </div>
          </div>

        </div>
      </footer>
    </div>
  );
};
