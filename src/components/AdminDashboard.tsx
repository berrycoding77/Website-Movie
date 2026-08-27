import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Film, 
  Users, 
  DollarSign, 
  ShoppingBag, 
  Plus, 
  Edit3, 
  Trash2, 
  Search, 
  Sparkles, 
  Check, 
  X, 
  ArrowUpRight, 
  Lock, 
  Unlock,
  Layers,
  FileCode,
  RotateCcw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMovies } from '../context/MovieContext';
import { Movie, MovieType, Category } from '../types';
import { MediaFileUploader } from './MediaFileUploader';

export const AdminDashboard: React.FC = () => {
  const { user, registeredUsers, toggleUserDisabled, language } = useAuth();
  const { 
    movies, 
    categories, 
    purchases, 
    addMovie, 
    updateMovie, 
    deleteMovie,
    addCategory,
    updateCategory,
    deleteCategory,
    resetToSampleData
  } = useMovies();

  const [activeTab, setActiveTab] = useState<'overview' | 'movies' | 'users' | 'categories' | 'firestore'>('overview');
  
  // Movie Form State
  const [movieModalOpen, setMovieModalOpen] = useState(false);
  const [editingMovieId, setEditingMovieId] = useState<string | null>(null);
  const [movieSearch, setMovieSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // Movie Form Fields
  const [titleKh, setTitleKh] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [descriptionKh, setDescriptionKh] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [poster, setPoster] = useState('');
  const [banner, setBanner] = useState('');
  const [trailerUrl, setTrailerUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [type, setType] = useState<MovieType>('FREE');
  const [price, setPrice] = useState(0);
  const [category, setCategory] = useState('khmer');
  const [country, setCountry] = useState<'Khmer' | 'Thai' | 'Korean' | 'Chinese' | 'Western'>('Khmer');
  const [genres, setGenres] = useState('សកម្មភាព, ក្បាច់គុន');
  const [year, setYear] = useState(2024);
  const [duration, setDuration] = useState('1h 45m');
  const [rating, setRating] = useState(8.5);
  const [cast, setCast] = useState('តារាខ្មែរ, តារាកិត្តិយស');

  // Category Modal State
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [catNameKh, setCatNameKh] = useState('');
  const [catNameEn, setCatNameEn] = useState('');
  const [catSlug, setCatSlug] = useState('');

  const isAdminAuthorized = user?.role === 'admin' && (user.phone.replace(/\D/g, '').endsWith('977209304') || user.phone === '0977209304');

  if (!isAdminAuthorized) {
    return (
      <div className="pt-28 pb-16 max-w-xl mx-auto px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-600/20 text-red-500 flex items-center justify-center mx-auto">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white">
          {language === 'km' ? 'តំបន់គ្រប់គ្រង Admin ប៉ុណ្ណោះ' : 'Admin Restricted Area'}
        </h2>
        <p className="text-sm text-gray-400">
          {language === 'km'
            ? 'អ្នកមិនមានសិទ្ធិចូលមើលទំព័រនេះទេ។ ផ្ទាំងគ្រប់គ្រងនេះសម្រាប់តែ Admin (លេខទូរស័ព្ទ: 0977209304) ប៉ុណ្ណោះ។'
            : 'Access restricted to system administrator (Phone: 0977209304).'}
        </p>
      </div>
    );
  }

  // Calculate Metrics
  const totalUsers = registeredUsers.length;
  const totalMovies = movies.length;
  const freeMoviesCount = movies.filter(m => m.type === 'FREE').length;
  const premiumMoviesCount = movies.filter(m => m.type === 'PREMIUM').length;
  const totalPurchasesCount = purchases.length;
  const totalRevenue = purchases.reduce((sum, p) => sum + (p.amount || 0), 0);

  const filteredMovies = movies.filter(m =>
    m.titleKh.toLowerCase().includes(movieSearch.toLowerCase()) ||
    m.titleEn.toLowerCase().includes(movieSearch.toLowerCase())
  );

  const filteredUsers = registeredUsers.filter(u =>
    (u.phone && u.phone.includes(userSearch)) ||
    (u.email && u.email.toLowerCase().includes(userSearch.toLowerCase())) ||
    u.name.toLowerCase().includes(userSearch.toLowerCase())
  );

  const handleOpenAddMovie = () => {
    setEditingMovieId(null);
    setTitleKh('');
    setTitleEn('');
    setDescriptionKh('');
    setDescriptionEn('');
    setPoster('https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&auto=format&fit=crop&q=80');
    setBanner('https://images.unsplash.com/photo-1517960413843-0aee8e2b3285?w=1600&auto=format&fit=crop&q=80');
    setTrailerUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4');
    setVideoUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4');
    setType('FREE');
    setPrice(0);
    setCategory('khmer');
    setCountry('Khmer');
    setGenres('សកម្មភាព, ក្បាច់គុន');
    setYear(2024);
    setDuration('2h 00m');
    setRating(9.0);
    setCast('សាមុត សំណាង, ចាន់ ស្រីមុំ');
    setMovieModalOpen(true);
  };

  const handleOpenEditMovie = (m: Movie) => {
    setEditingMovieId(m.id);
    setTitleKh(m.titleKh);
    setTitleEn(m.titleEn);
    setDescriptionKh(m.descriptionKh);
    setDescriptionEn(m.descriptionEn);
    setPoster(m.poster);
    setBanner(m.banner);
    setTrailerUrl(m.trailerUrl);
    setVideoUrl(m.videoUrl);
    setType(m.type);
    setPrice(m.price);
    setCategory(m.category);
    setCountry(m.country as any);
    setGenres(m.genres.join(', '));
    setYear(m.year);
    setDuration(m.duration);
    setRating(m.rating);
    setCast(m.cast.join(', '));
    setMovieModalOpen(true);
  };

  const handleSaveMovie = (e: React.FormEvent) => {
    e.preventDefault();
    const genreArray = genres.split(',').map(g => g.trim()).filter(Boolean);
    const castArray = cast.split(',').map(c => c.trim()).filter(Boolean);

    const moviePayload = {
      titleKh,
      titleEn,
      descriptionKh,
      descriptionEn,
      poster,
      banner,
      trailerUrl,
      videoUrl,
      type,
      price: type === 'FREE' ? 0 : Number(price) || 1.99,
      category,
      country,
      genres: genreArray.length ? genreArray : ['ភាពយន្ត'],
      year: Number(year) || 2024,
      duration,
      rating: Number(rating) || 8.5,
      cast: castArray.length ? castArray : ['Actor'],
      isTrending: true,
      isNewRelease: true
    };

    if (editingMovieId) {
      updateMovie(editingMovieId, moviePayload);
    } else {
      addMovie(moviePayload);
    }

    setMovieModalOpen(false);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catNameKh || !catSlug) return;
    addCategory({
      nameKh: catNameKh,
      nameEn: catNameEn || catNameKh,
      slug: catSlug.toLowerCase().replace(/\s+/g, '-')
    });
    setCategoryModalOpen(false);
    setCatNameKh('');
    setCatNameEn('');
    setCatSlug('');
  };

  return (
    <div id="admin-dashboard-page" className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass p-6 rounded-2xl border border-white/10 shadow-2xl">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">
              {language === 'km' ? 'ផ្ទាំងគ្រប់គ្រង Admin (Admin Dashboard)' : 'KhmerFlix Admin Dashboard'}
            </h1>
            <p className="text-xs text-gray-400">
              {language === 'km'
                ? 'គ្រប់គ្រងខ្សែភាពយន្ត អ្នកប្រើប្រាស់ ប្រភេទ និងទិន្នន័យចំណូល'
                : 'Manage movies, users, categories, purchases, and streaming platform'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetToSampleData}
            className="px-3.5 py-2 rounded-lg glass hover:bg-white/10 text-xs font-semibold text-gray-300 flex items-center space-x-1.5 cursor-pointer"
            title="Reset to default sample movies"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'km' ? 'ទិន្នន័យដើម (Reset)' : 'Reset Data'}</span>
          </button>

          <button
            onClick={handleOpenAddMovie}
            className="px-4 py-2 rounded-lg bg-[#E50914] hover:bg-[#b20710] text-white text-xs font-bold shadow-lg red-glow flex items-center space-x-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'km' ? 'បន្ថែមភាពយន្តថ្មី' : 'Add Movie'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        
        {/* Total Users */}
        <div className="p-4 rounded-xl glass shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>{language === 'km' ? 'សមាជិកសរុប' : 'Total Users'}</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-black text-white font-mono">{totalUsers}</p>
          <span className="text-[10px] text-green-400 font-semibold">+855 OTP Khmer</span>
        </div>

        {/* Total Movies */}
        <div className="p-4 rounded-xl glass shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>{language === 'km' ? 'ភាពយន្តសរុប' : 'Total Movies'}</span>
            <Film className="w-4 h-4 text-red-400" />
          </div>
          <p className="text-2xl font-black text-white font-mono">{totalMovies}</p>
          <span className="text-[10px] text-gray-400">All Collections</span>
        </div>

        {/* Free Movies */}
        <div className="p-4 rounded-xl glass shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>{language === 'km' ? 'រឿងហ្វ្រី (Free)' : 'Free Movies'}</span>
            <Unlock className="w-4 h-4 text-green-400" />
          </div>
          <p className="text-2xl font-black text-green-400 font-mono">{freeMoviesCount}</p>
          <span className="text-[10px] text-green-400/80">Available to all</span>
        </div>

        {/* Premium Movies */}
        <div className="p-4 rounded-xl glass shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>{language === 'km' ? 'រឿង Premium' : 'Premium'}</span>
            <Lock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400 font-mono">{premiumMoviesCount}</p>
          <span className="text-[10px] text-amber-400/80">Paid access</span>
        </div>

        {/* Total Purchases */}
        <div className="p-4 rounded-xl glass shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>{language === 'km' ? 'ចំនួនទិញ' : 'Purchases'}</span>
            <ShoppingBag className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-black text-white font-mono">{totalPurchasesCount}</p>
          <span className="text-[10px] text-purple-400 font-semibold">Transactions</span>
        </div>

        {/* Revenue */}
        <div className="p-4 rounded-xl glass shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>{language === 'km' ? 'ចំណូលសរុប ($)' : 'Total Revenue'}</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400 font-mono">
            ${totalRevenue.toFixed(2)}
          </p>
          <span className="text-[10px] text-emerald-400/80">Bakong / KHQR</span>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center space-x-2 border-b border-white/10 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-[#E50914] text-white shadow-md red-glow'
              : 'text-gray-400 hover:text-white glass'
          }`}
        >
          {language === 'km' ? '📊 ទិដ្ឋភាពរួម & ចំណូល' : 'Overview & Purchases'}
        </button>

        <button
          onClick={() => setActiveTab('movies')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'movies'
              ? 'bg-[#E50914] text-white shadow-md red-glow'
              : 'text-gray-400 hover:text-white glass'
          }`}
        >
          {language === 'km' ? `🎬 គ្រប់គ្រងភាពយន្ត (${movies.length})` : `Movies (${movies.length})`}
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'users'
              ? 'bg-[#E50914] text-white shadow-md red-glow'
              : 'text-gray-400 hover:text-white glass'
          }`}
        >
          {language === 'km' ? `👥 អ្នកប្រើប្រាស់ (${registeredUsers.length})` : `Users (${registeredUsers.length})`}
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'categories'
              ? 'bg-[#E50914] text-white shadow-md red-glow'
              : 'text-gray-400 hover:text-white glass'
          }`}
        >
          {language === 'km' ? `📂 ប្រភេទភាពយន្ត (${categories.length})` : `Categories (${categories.length})`}
        </button>
      </div>

      {/* Tab: Overview & Purchases */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="glass-panel p-5 rounded-3xl border border-white/10 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-emerald-400" />
              <span>{language === 'km' ? 'ប្រវត្តិនៃការទិញភាពយន្តថ្មីៗ (Recent Purchases)' : 'Recent Purchases'}</span>
            </h3>

            {purchases.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-300">
                  <thead className="bg-black/40 text-gray-400 uppercase text-[10px] font-bold">
                    <tr>
                      <th className="p-3">Order ID</th>
                      <th className="p-3">Movie</th>
                      <th className="p-3">User ID</th>
                      <th className="p-3">Method</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {purchases.map((pur) => (
                      <tr key={pur.id} className="hover:bg-white/5">
                        <td className="p-3 font-mono text-gray-400">{pur.id}</td>
                        <td className="p-3 font-bold text-white">{pur.movieTitleKh || pur.movieId}</td>
                        <td className="p-3 font-mono text-gray-400">{pur.userId}</td>
                        <td className="p-3 text-gray-300">{pur.paymentMethod || 'KHQR'}</td>
                        <td className="p-3 font-bold text-emerald-400 font-mono">${pur.amount}</td>
                        <td className="p-3 text-gray-400">{new Date(pur.purchaseDate).toLocaleString()}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold border border-emerald-800">
                            {pur.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center text-gray-400 text-xs">
                No purchases yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Movies Management */}
      {activeTab === 'movies' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search movie title..."
                value={movieSearch}
                onChange={(e) => setMovieSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <button
              onClick={handleOpenAddMovie}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center space-x-1.5 self-end sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'km' ? 'បន្ថែមរឿងថ្មី' : 'Add New Movie'}</span>
            </button>
          </div>

          <div className="overflow-x-auto bg-[#141622] rounded-2xl border border-white/10">
            <table className="w-full text-left text-xs text-gray-300">
              <thead className="bg-black/40 text-gray-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3">Poster</th>
                  <th className="p-3">Khmer Title</th>
                  <th className="p-3">English Title</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Rating</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredMovies.map((m) => (
                  <tr key={m.id} className="hover:bg-white/5">
                    <td className="p-3">
                      <img
                        src={m.poster}
                        alt={m.titleEn}
                        className="w-10 h-14 object-cover rounded-md shadow"
                        referrerPolicy="no-referrer"
                      />
                    </td>
                    <td className="p-3 font-bold text-white">{m.titleKh}</td>
                    <td className="p-3 text-gray-300">{m.titleEn}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          m.type === 'FREE'
                            ? 'bg-green-950 text-green-300 border border-green-800'
                            : 'bg-red-950 text-red-300 border border-red-800'
                        }`}
                      >
                        {m.type}
                      </span>
                    </td>
                    <td className="p-3 font-mono font-bold text-white">
                      {m.type === 'FREE' ? 'Free' : `$${m.price}`}
                    </td>
                    <td className="p-3 capitalize">{m.category}</td>
                    <td className="p-3 text-yellow-400 font-bold">★ {m.rating}</td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleOpenEditMovie(m)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteMovie(m.id)}
                          className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Users Management */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search user, email or phone..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="overflow-x-auto bg-[#141622] rounded-2xl border border-white/10">
            <table className="w-full text-left text-xs text-gray-300">
              <thead className="bg-black/40 text-gray-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Email / Phone</th>
                  <th className="p-3">Provider</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Registered At</th>
                  <th className="p-3">Purchases</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredUsers.map((u) => {
                  const userPCount = purchases.filter(p => p.userId === u.uid).length;
                  return (
                    <tr key={u.uid} className="hover:bg-white/5">
                      <td className="p-3 flex items-center space-x-2.5">
                        <img
                          src={u.avatar}
                          alt={u.name}
                          className="w-8 h-8 rounded-full bg-gray-800"
                          referrerPolicy="no-referrer"
                        />
                        <span className="font-bold text-white">{u.name}</span>
                      </td>
                      <td className="p-3 font-mono text-xs font-semibold">
                        {u.email ? (
                          <span className="text-blue-400 font-sans">{u.email}</span>
                        ) : (
                          <span className="text-red-400">+855 {u.phone}</span>
                        )}
                      </td>
                      <td className="p-3">
                        {u.loginProvider === 'google' || u.email ? (
                          <span className="inline-flex items-center gap-1 text-[10px] bg-blue-950 text-blue-300 px-2 py-0.5 rounded border border-blue-800 font-semibold">
                            Google
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] bg-red-950 text-red-300 px-2 py-0.5 rounded border border-red-800 font-semibold">
                            Phone SMS
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            u.role === 'admin'
                              ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                              : 'bg-white/10 text-gray-300'
                          }`}
                        >
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="p-3 font-mono font-bold text-white">{userPCount}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            u.disabled
                              ? 'bg-red-950 text-red-400 border border-red-800'
                              : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          }`}
                        >
                          {u.disabled ? 'Disabled' : 'Active'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {u.role !== 'admin' && (
                          <button
                            onClick={() => toggleUserDisabled(u.uid)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                              u.disabled
                                ? 'bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30'
                                : 'bg-red-600/20 text-red-300 hover:bg-red-600/30'
                            }`}
                          >
                            {u.disabled ? 'Enable' : 'Disable'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Categories Management */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white">Categories List</h3>
            <button
              onClick={() => setCategoryModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'km' ? 'បន្ថែមប្រភេទ' : 'Add Category'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 rounded-2xl bg-[#141622] border border-white/10 flex items-center justify-between shadow"
              >
                <div>
                  <h4 className="font-bold text-white text-sm">{cat.nameKh}</h4>
                  <p className="text-xs text-gray-400">{cat.nameEn} • /{cat.slug}</p>
                </div>
                {cat.slug !== 'all' && (
                  <button
                    onClick={() => deleteCategory(cat.id)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Movie Form Modal (Add / Edit) */}
      {movieModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl bg-[#12141c] rounded-3xl border border-white/10 shadow-2xl overflow-hidden p-6 sm:p-8 my-auto"
          >
            <button
              onClick={() => setMovieModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-4">
              {editingMovieId
                ? (language === 'km' ? 'កែប្រែព័ត៌មានភាពយន្ត' : 'Edit Movie')
                : (language === 'km' ? 'បន្ថែមភាពយន្តថ្មី' : 'Add New Movie')}
            </h2>

            <form onSubmit={handleSaveMovie} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-300">Title Khmer</label>
                  <input
                    type="text"
                    required
                    value={titleKh}
                    onChange={(e) => setTitleKh(e.target.value)}
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300">Title English</label>
                  <input
                    type="text"
                    required
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-300">Description Khmer</label>
                  <textarea
                    rows={2}
                    required
                    value={descriptionKh}
                    onChange={(e) => setDescriptionKh(e.target.value)}
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300">Description English</label>
                  <textarea
                    rows={2}
                    required
                    value={descriptionEn}
                    onChange={(e) => setDescriptionEn(e.target.value)}
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              {/* Media File Uploads (From Computer or URL) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-black/30 border border-white/10">
                <MediaFileUploader
                  label="រូបភាព Poster"
                  labelEn="Poster Image"
                  type="image"
                  aspectRatio="poster"
                  required
                  value={poster}
                  onChange={(val) => setPoster(val)}
                  helperText="ជ្រើសរើសរូបភាព Poster ពីកុំព្យូទ័រ (.jpg, .png, .webp)"
                />

                <MediaFileUploader
                  label="ផ្ទាំង Banner ខាងលើ"
                  labelEn="Hero Banner Backdrop"
                  type="image"
                  aspectRatio="banner"
                  required
                  value={banner}
                  onChange={(val) => setBanner(val)}
                  helperText="ជ្រើសរើសរូបភាព Backdrop ពីកុំព្យូទ័រ"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-black/30 border border-white/10">
                <MediaFileUploader
                  label="វីដេអូពេញ (Full Movie Video)"
                  labelEn="MP4 or HLS .m3u8"
                  type="video"
                  required
                  value={videoUrl}
                  onChange={(val) => setVideoUrl(val)}
                  helperText="ផ្ទុកឡើងឯកសារវីដេអូ (.mp4, .mkv, .webm) ពីកុំព្យូទ័រ ឬបញ្ចូលតំណភ្ជាប់ HLS"
                />

                <MediaFileUploader
                  label="វីដេអូ Trailer សង្ខេប"
                  labelEn="Trailer Preview Video"
                  type="video"
                  required
                  value={trailerUrl}
                  onChange={(val) => setTrailerUrl(val)}
                  helperText="ផ្ទុកឡើងឯកសារវីដេអូ Trailer ពីកុំព្យូទ័រ"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-300">Movie Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as MovieType)}
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                  >
                    <option value="FREE">FREE</option>
                    <option value="PREMIUM">PREMIUM</option>
                  </select>
                </div>

                {type === 'PREMIUM' && (
                  <div>
                    <label className="text-xs font-semibold text-gray-300">Price ($ USD)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={price}
                      onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white font-mono"
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-gray-300">Country</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value as any)}
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                  >
                    <option value="Khmer">Khmer</option>
                    <option value="Thai">Thai</option>
                    <option value="Korean">Korean</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Western">Western</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-300">Year</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(parseInt(e.target.value) || 2024)}
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300">Duration</label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300">Rating (0-10)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={rating}
                    onChange={(e) => setRating(parseFloat(e.target.value) || 8)}
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-300">Cast Members (comma separated)</label>
                <input
                  type="text"
                  value={cast}
                  onChange={(e) => setCast(e.target.value)}
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setMovieModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md"
                >
                  Save Movie
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-[#12141c] rounded-3xl border border-white/10 shadow-2xl p-6"
          >
            <button
              onClick={() => setCategoryModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-4">Add Category</h3>

            <form onSubmit={handleSaveCategory} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-300">Category Name (Khmer)</label>
                <input
                  type="text"
                  required
                  placeholder="ឧ. រឿងតុក្កតា"
                  value={catNameKh}
                  onChange={(e) => setCatNameKh(e.target.value)}
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-300">Category Name (English)</label>
                <input
                  type="text"
                  placeholder="e.g. Animation"
                  value={catNameEn}
                  onChange={(e) => setCatNameEn(e.target.value)}
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-300">Slug</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. animation"
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
