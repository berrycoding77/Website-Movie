import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MovieProvider, useMovies } from './context/MovieContext';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { UserProfileView } from './components/UserProfileView';
import { AdminDashboard } from './components/AdminDashboard';
import { MovieDetailModal } from './components/MovieDetailModal';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { AuthModal } from './components/AuthModal';
import { PurchaseModal } from './components/PurchaseModal';
import { GoogleOneTapPrompt } from './components/GoogleOneTapPrompt';

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<'home' | 'profile' | 'admin'>('home');
  const { guestPromptMessage } = useAuth();
  const {
    selectedMovie,
    closeMovieDetail,
    activePlayingMovie,
    activeEpisodeIndex,
    closePlayer
  } = useMovies();

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-white flex flex-col selection:bg-red-600 selection:text-white">
      {/* Toast / Floating Prompt for Guests */}
      {guestPromptMessage && (
        <div className="fixed top-20 right-4 z-50 bg-[#E50914] text-white px-4 py-2.5 rounded-xl shadow-2xl text-xs font-bold animate-bounce flex items-center gap-2">
          <span>{guestPromptMessage}</span>
        </div>
      )}

      {/* Main Navigation Bar */}
      <Navbar currentView={currentView} onNavigate={setCurrentView} />

      {/* Main Routed Page Content */}
      <main className="flex-1">
        {currentView === 'home' && <Home />}
        {currentView === 'profile' && <UserProfileView />}
        {currentView === 'admin' && <AdminDashboard />}
      </main>

      {/* Modals & Video Overlays */}
      {selectedMovie && (
        <MovieDetailModal
          movie={selectedMovie}
          onClose={closeMovieDetail}
        />
      )}

      {activePlayingMovie && (
        <VideoPlayerModal
          movie={activePlayingMovie}
          initialEpisodeIndex={activeEpisodeIndex}
          onClose={closePlayer}
        />
      )}

      <AuthModal />
      <PurchaseModal />
      <GoogleOneTapPrompt />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MovieProvider>
        <AppContent />
      </MovieProvider>
    </AuthProvider>
  );
}
