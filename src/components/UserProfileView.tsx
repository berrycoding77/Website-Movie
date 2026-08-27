import React, { useState } from 'react';
import { 
  User, 
  Phone, 
  Mail,
  Calendar, 
  ShoppingBag, 
  Heart, 
  History, 
  Edit3, 
  Play, 
  Trash2, 
  Check, 
  ShieldCheck, 
  Film,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMovies } from '../context/MovieContext';
import { MovieCard } from './MovieCard';

const AVATAR_OPTIONS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Felix',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Aneka'
];

export const UserProfileView: React.FC = () => {
  const { user, language, updateProfile, setAuthModalOpen, setAuthModalMode } = useAuth();
  const { 
    movies, 
    purchases, 
    favorites, 
    watchHistory, 
    openPlayer, 
    deleteHistoryItem 
  } = useMovies();

  const [activeTab, setActiveTab] = useState<'purchases' | 'favorites' | 'history'>('purchases');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editAvatar, setEditAvatar] = useState(user?.avatar || AVATAR_OPTIONS[0]);

  if (!user) {
    return (
      <div className="pt-28 pb-16 max-w-xl mx-auto px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-600/20 text-[#E50914] flex items-center justify-center mx-auto">
          <User className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white">
          {language === 'km' ? 'សូមចូលប្រើគណនីរបស់អ្នក' : 'Please Sign In to View Profile'}
        </h2>
        <p className="text-sm text-gray-400">
          {language === 'km'
            ? 'ចូលប្រើជាមួយលេខទូរស័ព្ទខ្មែរ ដើម្បីមើលរឿងដែលបានទិញ បញ្ជីពេញចិត្ត និងប្រវត្តិទស្សនា'
            : 'Sign in with your phone to access your purchased movies, favorites, and history.'}
        </p>
        <button
          onClick={() => {
            setAuthModalMode('login');
            setAuthModalOpen(true);
          }}
          className="px-6 py-2.5 rounded-xl bg-[#E50914] text-white font-bold text-sm shadow-lg shadow-red-700/40 hover:bg-red-700 transition-all"
        >
          {language === 'km' ? 'ចូលប្រើ / ចុះឈ្មោះឥឡូវ' : 'Sign In / Register'}
        </button>
      </div>
    );
  }

  // Filter user specific collections
  const userPurchases = purchases.filter(p => p.userId === user.uid);
  const userPurchasedMovies = movies.filter(m => userPurchases.some(p => p.movieId === m.id));

  const userFavorites = favorites.filter(f => f.userId === user.uid);
  const userFavoriteMovies = movies.filter(m => userFavorites.some(f => f.movieId === m.id));

  const userHistory = watchHistory.filter(h => h.userId === user.uid);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      name: editName.trim() || user.name,
      avatar: editAvatar
    });
    setIsEditing(false);
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('km-KH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return iso;
    }
  };

  return (
    <div id="user-profile-page" className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Profile Header Banner */}
      <div className="relative rounded-2xl overflow-hidden glass p-6 sm:p-8 border border-white/10 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          
          {/* Avatar */}
          <div className="relative">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover bg-gray-800 border-2 border-[#E50914] shadow-xl"
              referrerPolicy="no-referrer"
            />
            {user.role === 'admin' && (
              <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded bg-yellow-500 text-black font-extrabold text-[10px] shadow">
                ADMIN
              </span>
            )}
          </div>

          {/* User Details */}
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  {user.name}
                </h1>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-1 text-xs text-gray-400">
                  {user.email ? (
                    <span className="flex items-center text-blue-400 font-medium">
                      <Mail className="w-3.5 h-3.5 mr-1 text-blue-400" />
                      {user.email}
                    </span>
                  ) : (
                    <span className="flex items-center text-[#E50914] font-mono font-semibold">
                      <Phone className="w-3.5 h-3.5 mr-1" />
                      +855 {user.phone}
                    </span>
                  )}
                  <span className="flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1 text-gray-500" />
                    {language === 'km' ? 'សមាជិកតាំងពី' : 'Member since'} {formatDate(user.createdAt)}
                  </span>
                </div>
              </div>

              {/* Edit Profile Toggle */}
              <button
                id="edit-profile-btn"
                onClick={() => {
                  setEditName(user.name);
                  setEditAvatar(user.avatar);
                  setIsEditing(!isEditing);
                }}
                className="px-4 py-2 rounded-lg glass hover:bg-white/20 text-xs font-semibold text-white transition-all flex items-center justify-center space-x-1.5 self-center sm:self-auto cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditing ? (language === 'km' ? 'បោះបង់' : 'Cancel') : (language === 'km' ? 'កែប្រែ Profile' : 'Edit Profile')}</span>
              </button>
            </div>

            {/* Quick Stats Pills */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-3">
              <div className="px-3.5 py-1.5 rounded-lg glass text-xs">
                <span className="text-gray-400">{language === 'km' ? 'រឿងបានទិញ:' : 'Purchased:'} </span>
                <span className="font-bold text-white font-mono">{userPurchases.length}</span>
              </div>
              <div className="px-3.5 py-1.5 rounded-lg glass text-xs">
                <span className="text-gray-400">{language === 'km' ? 'រឿងពេញចិត្ត:' : 'Favorites:'} </span>
                <span className="font-bold text-[#E50914] font-mono">{userFavorites.length}</span>
              </div>
              <div className="px-3.5 py-1.5 rounded-lg glass text-xs">
                <span className="text-gray-400">{language === 'km' ? 'ប្រវត្តិទស្សនា:' : 'Watched:'} </span>
                <span className="font-bold text-blue-400 font-mono">{userHistory.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Profile Form Sub-panel */}
        {isEditing && (
          <form onSubmit={handleSaveProfile} className="mt-6 pt-6 border-t border-white/10 space-y-4 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-300">
                  {language === 'km' ? 'ឈ្មោះបង្ហាញ (Display Name)' : 'Display Name'}
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 glass text-sm text-white focus:outline-none focus:border-[#E50914] rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-300">
                  {language === 'km' ? 'ជ្រើសរើសរូប Avatar' : 'Choose Avatar'}
                </label>
                <div className="flex items-center space-x-2">
                  {AVATAR_OPTIONS.map((av, idx) => (
                    <img
                      key={idx}
                      src={av}
                      alt="avatar option"
                      onClick={() => setEditAvatar(av)}
                      className={`w-9 h-9 rounded-lg object-cover cursor-pointer border-2 transition-all ${
                        editAvatar === av ? 'border-[#E50914] scale-110' : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                      referrerPolicy="no-referrer"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-lg glass text-xs font-medium text-gray-400 hover:text-white cursor-pointer"
              >
                {language === 'km' ? 'បោះបង់' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#E50914] hover:bg-[#b20710] text-white text-xs font-bold shadow-md red-glow cursor-pointer"
              >
                {language === 'km' ? 'រក្សាទុកការកែប្រែ' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center space-x-2 border-b border-white/10 pb-3">
        <button
          id="profile-tab-purchases"
          onClick={() => setActiveTab('purchases')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'purchases'
              ? 'bg-[#E50914] text-white shadow-lg shadow-red-900/30 red-glow'
              : 'text-gray-400 hover:text-white glass'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>
            {language === 'km' ? `រឿងដែលបានទិញ (${userPurchases.length})` : `Purchased Movies (${userPurchases.length})`}
          </span>
        </button>

        <button
          id="profile-tab-favorites"
          onClick={() => setActiveTab('favorites')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'favorites'
              ? 'bg-[#E50914] text-white shadow-lg shadow-red-900/30 red-glow'
              : 'text-gray-400 hover:text-white glass'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>
            {language === 'km' ? `រឿងពេញចិត្ត (${userFavorites.length})` : `Favorites (${userFavorites.length})`}
          </span>
        </button>

        <button
          id="profile-tab-history"
          onClick={() => setActiveTab('history')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'history'
              ? 'bg-[#E50914] text-white shadow-lg shadow-red-900/30 red-glow'
              : 'text-gray-400 hover:text-white glass'
          }`}
        >
          <History className="w-4 h-4" />
          <span>
            {language === 'km' ? `ប្រវត្តិទស្សនា (${userHistory.length})` : `Watch History (${userHistory.length})`}
          </span>
        </button>
      </div>

      {/* Tab 1: Purchased Movies */}
      {activeTab === 'purchases' && (
        <div className="space-y-4">
          {userPurchases.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {userPurchases.map((purchase) => {
                const movie = movies.find(m => m.id === purchase.movieId);
                if (!movie) return null;
                return (
                  <div
                    key={purchase.id}
                    className="relative group rounded-2xl overflow-hidden bg-[#14161f] border border-white/10 shadow-lg hover:border-red-500 transition-all flex flex-col justify-between"
                  >
                    <div className="aspect-[2/3] w-full overflow-hidden bg-black relative">
                      <img
                        src={movie.poster}
                        alt={movie.titleEn}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-blue-600 text-white font-bold text-[10px] shadow">
                        UNLOCKED
                      </div>
                    </div>

                    <div className="p-3 space-y-2">
                      <div>
                        <h4 className="font-bold text-xs sm:text-sm text-white truncate">
                          {language === 'km' ? movie.titleKh : movie.titleEn}
                        </h4>
                        <p className="text-[10px] text-gray-400 truncate">
                          {purchase.paymentMethod || 'KHQR'} • ${purchase.amount}
                        </p>
                      </div>

                      <button
                        onClick={() => openPlayer(movie)}
                        className="w-full py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center space-x-1.5 shadow-md"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>{language === 'km' ? 'ទស្សនាឥឡូវ' : 'Watch Now'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center text-gray-400 space-y-3">
              <ShoppingBag className="w-12 h-12 text-gray-600 mx-auto" />
              <p className="text-sm font-semibold">
                {language === 'km' ? 'អ្នកមិនទាន់បានទិញភាពយន្តនៅឡើយទេ' : 'You have not purchased any movies yet.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Favorites */}
      {activeTab === 'favorites' && (
        <div className="space-y-4">
          {userFavoriteMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {userFavoriteMovies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-gray-400 space-y-3">
              <Heart className="w-12 h-12 text-gray-600 mx-auto" />
              <p className="text-sm font-semibold">
                {language === 'km' ? 'មិនទាន់មានរឿងក្នុងបញ្ជីពេញចិត្តទេ' : 'No favorite movies added yet.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Watch History */}
      {activeTab === 'history' && (
        <div className="space-y-3">
          {userHistory.length > 0 ? (
            <div className="divide-y divide-white/5 bg-[#12141c] rounded-3xl border border-white/10 p-4">
              {userHistory.map((item) => {
                const movie = movies.find(m => m.id === item.movieId);
                if (!movie) return null;
                const percentage = item.totalSeconds ? Math.min(100, Math.round((item.progressSeconds / item.totalSeconds) * 100)) : 0;
                
                return (
                  <div
                    key={item.id}
                    className="py-3 flex flex-col sm:flex-row items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center space-x-3 w-full sm:w-auto">
                      <img
                        src={movie.poster}
                        alt={movie.titleEn}
                        className="w-14 h-20 object-cover rounded-xl shadow flex-shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-white truncate">
                          {language === 'km' ? movie.titleKh : movie.titleEn}
                        </h4>
                        <p className="text-xs text-gray-400 truncate">
                          {language === 'km' ? movie.titleEn : movie.titleKh}
                        </p>
                        
                        {/* Progress meter */}
                        <div className="mt-2 w-36 sm:w-48 bg-gray-800 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-[#E50914] h-full" style={{ width: `${percentage}%` }} />
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono mt-0.5 inline-block">
                          {percentage}% {language === 'km' ? 'បានទស្សនា' : 'watched'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                      <button
                        onClick={() => openPlayer(movie, (item.episodeNumber || 1) - 1)}
                        className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center space-x-1.5 shadow"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>{language === 'km' ? 'បន្តទស្សនា' : 'Continue'}</span>
                      </button>

                      <button
                        onClick={() => deleteHistoryItem(item.id)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400"
                        title="Delete from history"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center text-gray-400 space-y-3">
              <History className="w-12 h-12 text-gray-600 mx-auto" />
              <p className="text-sm font-semibold">
                {language === 'km' ? 'មិនទាន់មានប្រវត្តិទស្សនានៅឡើយទេ' : 'No watch history recorded yet.'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
