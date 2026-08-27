import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Bell, 
  User as UserIcon, 
  LogOut, 
  ShieldCheck, 
  Film, 
  Heart, 
  History, 
  ShoppingBag, 
  Globe, 
  Menu, 
  X,
  Play,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMovies } from '../context/MovieContext';

interface NavbarProps {
  currentView: string;
  onNavigate?: (view: 'home' | 'profile' | 'admin') => void;
  setCurrentView?: (view: string) => void;
  selectedCategorySlug?: string;
  setSelectedCategorySlug?: (slug: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  setCurrentView,
  selectedCategorySlug,
  setSelectedCategorySlug
}) => {
  const handleNavigate = (view: 'home' | 'profile' | 'admin') => {
    if (onNavigate) onNavigate(view);
    if (setCurrentView) setCurrentView(view);
  };
  const { 
    user, 
    role, 
    language, 
    setLanguage, 
    logout, 
    setAuthModalOpen, 
    setAuthModalMode,
    loginAsDemoAdmin,
    loginAsDemoUser
  } = useAuth();
  
  const { 
    movies, 
    searchQuery, 
    setSearchQuery, 
    openPlayer, 
    openMovieDetail,
    selectedCategory,
    setSelectedCategory
  } = useMovies();
  const [isScrolled, setIsScrolled] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const activeCategory = selectedCategorySlug || selectedCategory || 'all';
  const handleCategorySelect = (cat: string) => {
    if (setSelectedCategorySlug) setSelectedCategorySlug(cat);
    if (setSelectedCategory) setSelectedCategory(cat);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = searchQuery.trim()
    ? movies.filter(m =>
        m.titleKh.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.genres.some(g => g.toLowerCase().includes(searchQuery.toLowerCase())) ||
        m.cast.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 6)
    : [];

  const navLinks = [
    { id: 'home', labelKh: 'ទំព័រដើម', labelEn: 'Home', view: 'home' as const, category: 'all' },
    { id: 'free', labelKh: 'រឿងភាគ', labelEn: 'Series', view: 'home' as const, category: 'series' },
    { id: 'movies', labelKh: 'រឿងពេញ', labelEn: 'Movies', view: 'home' as const, category: 'movies' },
    { id: 'trending', labelKh: 'ថ្មីៗ និងពេញនិយម', labelEn: 'New & Popular', view: 'home' as const, category: 'trending' },
    { id: 'my-list', labelKh: 'បញ្ជីរបស់ខ្ញុំ', labelEn: 'My List', view: 'profile' as const, category: 'all' },
  ];

  return (
    <nav
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'h-16 glass shadow-2xl py-2.5'
          : 'h-16 glass bg-gradient-to-b from-black/90 via-black/60 to-black/30 py-2.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 h-full flex items-center justify-between">
        
        {/* Left: Logo & Navigation */}
        <div className="flex items-center gap-8 lg:gap-10">
          <button
            id="brand-logo-btn"
            onClick={() => {
              handleNavigate('home');
              handleCategorySelect('all');
            }}
            className="flex items-center space-x-2 group focus:outline-none text-left cursor-pointer"
          >
            <div className="text-2xl sm:text-3xl font-black text-[#E50914] tracking-tighter transition-transform group-hover:scale-105">
              KHMERFLIX
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-300">
            {navLinks.map((link) => {
              const isActive =
                currentView === link.view &&
                (link.view === 'profile' || activeCategory === link.category || (link.category === 'all' && activeCategory === 'all'));
              return (
                <button
                  key={link.id}
                  id={`nav-link-${link.id}`}
                  onClick={() => {
                    handleNavigate(link.view);
                    if (link.view === 'home') {
                      handleCategorySelect(link.category);
                    }
                  }}
                  className={`transition-colors py-1 cursor-pointer ${
                    isActive
                      ? 'text-white border-b-2 border-[#E50914] font-semibold'
                      : 'hover:text-white'
                  }`}
                >
                  {language === 'km' ? link.labelKh : link.labelEn}
                </button>
              );
            })}

            {user?.role === 'admin' && (
              <button
                id="nav-admin-dashboard-btn"
                onClick={() => handleNavigate('admin')}
                className={`py-1 text-sm font-semibold transition-colors flex items-center space-x-1.5 cursor-pointer ${
                  currentView === 'admin'
                    ? 'text-red-400 border-b-2 border-[#E50914]'
                    : 'text-yellow-400 hover:text-yellow-300'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-yellow-400" />
                <span>Admin</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Live Search, Language Switcher, Profile/Auth */}
        <div className="flex items-center gap-4 sm:gap-6">
          
          {/* Live Search Bar */}
          <div ref={searchRef} className="relative">
            <div
              className={`bg-black/40 border border-white/20 rounded-full px-3.5 py-1.5 flex items-center gap-2 transition-all duration-300 ${
                searchFocused
                  ? 'w-48 sm:w-64 border-[#E50914] bg-black/80 ring-1 ring-[#E50914]/40'
                  : 'w-36 sm:w-44 hover:border-white/40'
              }`}
            >
              <Search className="w-3.5 h-3.5 opacity-60 text-gray-300 flex-shrink-0" />
              <input
                id="navbar-search-input"
                type="text"
                placeholder={language === 'km' ? 'ស្វែងរក...' : 'Search...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                className="bg-transparent border-none outline-none text-xs text-white placeholder-gray-400 w-full"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Instant Search Results Dropdown */}
            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 glass-dropdown rounded-xl shadow-2xl p-2 z-50 max-h-[420px] overflow-y-auto">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-white/10">
                  {language === 'km' ? `លទ្ធផលស្វែងរក (${searchResults.length})` : `Search Results (${searchResults.length})`}
                </div>
                {searchResults.length > 0 ? (
                  <div className="divide-y divide-white/5 mt-1">
                    {searchResults.map((movie) => (
                      <div
                        key={movie.id}
                        onClick={() => {
                          openMovieDetail(movie);
                          setSearchFocused(false);
                        }}
                        className="flex items-center gap-3 p-2 hover:bg-white/10 rounded-lg cursor-pointer transition-colors group"
                      >
                        <img
                          src={movie.poster}
                          alt={movie.titleEn}
                          className="w-12 h-16 object-cover rounded-md flex-shrink-0 shadow-md group-hover:scale-105 transition-transform"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-white truncate group-hover:text-red-400">
                            {language === 'km' ? movie.titleKh : movie.titleEn}
                          </h4>
                          <p className="text-xs text-gray-400 truncate">
                            {language === 'km' ? movie.titleEn : movie.titleKh}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                                movie.type === 'FREE'
                                  ? 'bg-[#E50914] text-white'
                                  : 'premium-badge'
                              }`}
                            >
                              {movie.type === 'FREE' ? 'FREE' : 'PREMIUM'}
                            </span>
                            <span className="text-[11px] text-yellow-400 flex items-center">
                              ★ {movie.rating}
                            </span>
                            <span className="text-[11px] text-gray-400">{movie.year}</span>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openPlayer(movie);
                            setSearchFocused(false);
                          }}
                          className="p-2 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center text-gray-400 text-xs">
                    {language === 'km' ? 'រកមិនឃើញភាពយន្តត្រូវនឹងពាក្យនេះទេ' : 'No movies found matching query'}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Language Switcher */}
          <button
            id="lang-toggle-btn"
            onClick={() => setLanguage(language === 'km' ? 'en' : 'km')}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/5 hover:bg-white/15 border border-white/10 text-gray-200 transition-colors cursor-pointer"
            title="ប្តូរភាសា / Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-red-400" />
            <span>{language === 'km' ? 'KH' : 'EN'}</span>
          </button>

          {/* User Profile or Login Button */}
          {user ? (
            <div ref={dropdownRef} className="relative">
              <button
                id="user-menu-avatar-btn"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center space-x-2 focus:outline-none p-0.5 rounded-md ring-1 ring-white/20 hover:ring-[#E50914] transition-all cursor-pointer"
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-md object-cover bg-gray-800"
                  referrerPolicy="no-referrer"
                />
              </button>

              {/* Profile Dropdown */}
              {userDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 glass-dropdown rounded-2xl shadow-2xl p-2 z-50 divide-y divide-white/10">
                  <div className="px-3 py-2.5">
                    <div className="flex items-center space-x-2.5">
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-10 h-10 rounded-md bg-gray-800 object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white truncate">{user.name}</p>
                        <p className="text-xs text-red-400 font-mono">{user.phone}</p>
                        <span className="inline-block mt-0.5 text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-gray-300 font-medium">
                          {user.role === 'admin' ? '🛡️ Administrator' : '👤 Member'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        handleNavigate('profile');
                        setUserDropdownOpen(false);
                      }}
                      className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                    >
                      <UserIcon className="w-4 h-4 text-gray-400" />
                      <span>{language === 'km' ? 'គណនីរបស់ខ្ញុំ' : 'My Profile'}</span>
                    </button>

                    <button
                      onClick={() => {
                        handleNavigate('profile');
                        setUserDropdownOpen(false);
                      }}
                      className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4 text-amber-400" />
                      <span>{language === 'km' ? 'រឿងដែលបានទិញ' : 'Purchased Movies'}</span>
                    </button>

                    <button
                      onClick={() => {
                        handleNavigate('profile');
                        setUserDropdownOpen(false);
                      }}
                      className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                    >
                      <Heart className="w-4 h-4 text-red-400" />
                      <span>{language === 'km' ? 'រឿងពេញចិត្ត' : 'My Favorites'}</span>
                    </button>

                    <button
                      onClick={() => {
                        handleNavigate('profile');
                        setUserDropdownOpen(false);
                      }}
                      className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                    >
                      <History className="w-4 h-4 text-blue-400" />
                      <span>{language === 'km' ? 'ប្រវត្តិទស្សនា' : 'Watch History'}</span>
                    </button>
                  </div>

                  {user.role === 'admin' && (
                    <div className="py-1">
                      <button
                        onClick={() => {
                          handleNavigate('admin');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-bold text-yellow-400 hover:bg-yellow-500/10 rounded-lg transition-colors cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 text-yellow-400" />
                        <span>Admin Dashboard</span>
                      </button>
                    </div>
                  )}

                  <div className="pt-1">
                    <button
                      id="logout-btn"
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{language === 'km' ? 'ចាកចេញ (Logout)' : 'Sign Out'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                id="navbar-login-btn"
                onClick={() => {
                  setAuthModalMode('login');
                  setAuthModalOpen(true);
                }}
                className="text-xs font-bold bg-[#E50914] hover:bg-[#b20710] text-white px-4 py-2 rounded-md cursor-pointer transition-colors shadow-lg shadow-red-900/30"
              >
                {language === 'km' ? 'ចូលប្រើ / Register' : 'Sign In / Register'}
              </button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            id="mobile-menu-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-dropdown border-b border-white/10 px-4 pt-3 pb-6 space-y-2 mt-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => {
                handleNavigate(link.view);
                if (link.view === 'home') {
                  handleCategorySelect(link.category);
                }
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-gray-200 hover:bg-white/10 cursor-pointer"
            >
              {language === 'km' ? link.labelKh : link.labelEn}
            </button>
          ))}

          {user?.role === 'admin' && (
            <button
              onClick={() => {
                handleNavigate('admin');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-bold text-yellow-400 hover:bg-yellow-400/10 flex items-center space-x-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </button>
          )}

          {!user && (
            <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
              <div className="text-xs text-gray-400 px-1">
                {language === 'km' ? 'សាកល្បង Demo ភ្លាមៗ:' : 'Quick Demo Logins:'}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    loginAsDemoUser();
                    setMobileMenuOpen(false);
                  }}
                  className="px-2 py-1.5 bg-white/10 hover:bg-white/20 text-xs rounded text-gray-200 font-medium cursor-pointer"
                >
                  👤 Demo User
                </button>
                <button
                  onClick={() => {
                    loginAsDemoAdmin();
                    setMobileMenuOpen(false);
                  }}
                  className="px-2 py-1.5 bg-yellow-500/20 hover:bg-yellow-500/30 text-xs rounded text-yellow-300 font-medium cursor-pointer"
                >
                  🛡️ Demo Admin
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
