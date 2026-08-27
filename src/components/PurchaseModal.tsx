import React, { useState } from 'react';
import { 
  X, 
  ShoppingBag, 
  CheckCircle2, 
  QrCode, 
  CreditCard, 
  ShieldCheck, 
  Sparkles, 
  Lock,
  Smartphone,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMovies } from '../context/MovieContext';

export const PurchaseModal: React.FC = () => {
  const { user, language } = useAuth();
  const { purchasingMovie, closePurchaseModal, purchaseMovie, openPlayer } = useMovies();

  const [paymentMethod, setPaymentMethod] = useState<'khqr' | 'aba' | 'wing' | 'card'>('khqr');
  const [loading, setLoading] = useState(false);
  const [purchaseDone, setPurchaseDone] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  if (!purchasingMovie) return null;

  const handleConfirmPurchase = async () => {
    setLoading(true);
    const methodNames: Record<string, string> = {
      khqr: 'KHQR Bakong National Payment',
      aba: 'ABA PAY Direct',
      wing: 'Wing Bank App',
      card: 'Visa / MasterCard'
    };

    const res = await purchaseMovie(purchasingMovie.id, methodNames[paymentMethod] || 'KHQR');
    setLoading(false);

    if (res.success) {
      setPurchaseDone(true);
      setSuccessMessage(res.message);
    }
  };

  const handleWatchNow = () => {
    const movieToPlay = purchasingMovie;
    closePurchaseModal();
    setPurchaseDone(false);
    openPlayer(movieToPlay);
  };

  return (
    <div
      id="purchase-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      onClick={closePurchaseModal}
    >
      <div
        id="purchase-modal-card"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-[#0e0e0e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Close Button */}
        <button
          onClick={closePurchaseModal}
          id="purchase-modal-close-btn"
          className="absolute top-4 right-4 p-2 rounded-full glass hover:bg-[#E50914] text-white transition-all hover:scale-110 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {!purchaseDone ? (
          <div className="space-y-6">
            
            {/* Header */}
            <div className="text-center space-y-1">
              <div className="inline-flex p-3 rounded-xl bg-[#E50914]/20 text-[#E50914] mb-1">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black text-white tracking-tight">
                {language === 'km' ? 'ទិញភាពយន្ត Premium' : 'Unlock Premium Movie'}
              </h2>
              <p className="text-xs text-gray-400">
                {language === 'km'
                  ? 'ទិញម្តង ទស្សនាបានរហូត (Unlock Forever with Lifetime Access)'
                  : 'Pay once, stream anytime in Full HD & 4K forever'}
              </p>
            </div>

            {/* Movie Preview Card */}
            <div className="flex items-center gap-4 p-3.5 glass rounded-xl">
              <img
                src={purchasingMovie.poster}
                alt={purchasingMovie.titleEn}
                className="w-16 h-22 object-cover rounded-lg shadow-md flex-shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-white text-sm sm:text-base truncate">
                  {language === 'km' ? purchasingMovie.titleKh : purchasingMovie.titleEn}
                </h3>
                <p className="text-xs text-gray-400 truncate">
                  {language === 'km' ? purchasingMovie.titleEn : purchasingMovie.titleKh}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="premium-badge px-2 py-0.5 rounded text-[10px]">
                    PREMIUM
                  </span>
                  <span className="text-xs text-gray-400">{purchasingMovie.duration}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-gray-400 uppercase font-semibold">
                  {language === 'km' ? 'តម្លៃ' : 'Price'}
                </p>
                <p className="text-2xl font-black text-[#E50914] font-mono">
                  ${purchasingMovie.price}
                </p>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                {language === 'km' ? 'ជ្រើសរើសវិធីទូទាត់ប្រាក់' : 'Select Payment Method'}
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                
                {/* KHQR Bakong */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('khqr')}
                  className={`p-3 rounded-xl border flex items-center space-x-3 text-left transition-all cursor-pointer ${
                    paymentMethod === 'khqr'
                      ? 'border-[#E50914] bg-[#E50914]/20 text-white red-glow'
                      : 'glass hover:bg-white/10 text-gray-300'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-[#E50914]/20 text-[#E50914] flex items-center justify-center flex-shrink-0">
                    <QrCode className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-white">KHQR Bakong</p>
                    <p className="text-[10px] text-gray-400">Scan & Pay Any Bank</p>
                  </div>
                </button>

                {/* ABA PAY */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('aba')}
                  className={`p-3 rounded-xl border flex items-center space-x-3 text-left transition-all cursor-pointer ${
                    paymentMethod === 'aba'
                      ? 'border-blue-500 bg-blue-950/40 text-white'
                      : 'glass hover:bg-white/10 text-gray-300'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center flex-shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-white">ABA PAY</p>
                    <p className="text-[10px] text-gray-400">Instant App Push</p>
                  </div>
                </button>

                {/* Wing Money */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('wing')}
                  className={`p-3 rounded-xl border flex items-center space-x-3 text-left transition-all cursor-pointer ${
                    paymentMethod === 'wing'
                      ? 'border-yellow-500 bg-yellow-950/40 text-white'
                      : 'glass hover:bg-white/10 text-gray-300'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-yellow-500/20 text-yellow-400 flex items-center justify-center flex-shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-white">Wing Bank</p>
                    <p className="text-[10px] text-gray-400">WingPay Wallet</p>
                  </div>
                </button>

                {/* Credit / Debit Card */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-xl border flex items-center space-x-3 text-left transition-all cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'border-purple-500 bg-purple-950/40 text-white'
                      : 'glass hover:bg-white/10 text-gray-300'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-purple-600/20 text-purple-400 flex items-center justify-center flex-shrink-0">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-white">Credit Card</p>
                    <p className="text-[10px] text-gray-400">Visa / MasterCard</p>
                  </div>
                </button>
              </div>
            </div>

            {/* KHQR Visual Teaser */}
            {paymentMethod === 'khqr' && (
              <div className="p-3 glass rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-white p-1 rounded-lg flex items-center justify-center">
                    <QrCode className="w-10 h-10 text-black" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">KHQR Scan & Pay</p>
                    <p className="text-[10px] text-gray-400">Supported by all Cambodian banking apps</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono font-bold border border-emerald-800">
                    Live Bakong
                  </span>
                </div>
              </div>
            )}

            {/* Confirm Buy Button */}
            <button
              id="confirm-purchase-btn"
              type="button"
              disabled={loading}
              onClick={handleConfirmPurchase}
              className="w-full py-3.5 rounded-md bg-[#E50914] hover:bg-[#b20710] text-white font-bold text-base shadow-xl transition-all hover:scale-102 active:scale-98 flex items-center justify-center space-x-2 cursor-pointer red-glow"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>
                    {language === 'km'
                      ? `យល់ព្រមទិញ $${purchasingMovie.price} (Confirm Buy)`
                      : `Confirm Payment ($${purchasingMovie.price})`}
                  </span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center space-x-1.5 text-[11px] text-gray-400 text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {language === 'km'
                  ? 'ការទូទាត់មានសុវត្ថិភាពខ្ពស់ និងភ្ជាប់គណនីរបស់អ្នករហូត'
                  : 'Secured transaction with instant lifetime entitlement'}
              </span>
            </div>
          </div>
        ) : (
          /* Purchase Success State */
          <div className="text-center py-6 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="inline-flex p-4 rounded-full bg-emerald-600/20 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="w-14 h-14" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-white">
                {language === 'km' ? 'ទិញរឿងជោគជ័យ!' : 'Purchase Successful!'}
              </h2>
              <p className="text-xs text-gray-300 max-w-sm mx-auto">
                {successMessage || (language === 'km'
                  ? `អ្នកអាចទស្សនារឿង "${purchasingMovie.titleKh}" បានភ្លាមៗ!`
                  : `You can now stream "${purchasingMovie.titleEn}" immediately!`)}
              </p>
            </div>

            <div className="pt-2">
              <button
                id="watch-now-after-purchase-btn"
                onClick={handleWatchNow}
                className="w-full py-3.5 rounded-2xl bg-[#E50914] hover:bg-red-700 text-white font-black text-base shadow-xl shadow-red-700/50 transition-all hover:scale-105 flex items-center justify-center space-x-2"
              >
                <span>{language === 'km' ? 'មើលឥឡូវនេះ (Watch Now)' : 'Watch Now'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
