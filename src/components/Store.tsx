import React, { useState } from 'react';
import { useStore } from '../store';
import { 
  ShoppingBag, 
  Trash2, 
  Check, 
  ChevronRight, 
  X, 
  CreditCard, 
  Sparkles, 
  Coins, 
  Plus, 
  Minus,
  CheckCircle,
  Tag,
  Play,
  Film,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StoreItem } from '../types';

export default function Store() {
  const { 
    coinsBalance, 
    addCoins, 
    spendCoins, 
    cart, 
    addToCart, 
    removeFromCart, 
    clearCart, 
    updateCartQty, 
    themeColor,
    downloadedVideoIds,
    videos,
    toggleDownloadVideo,
    playVideo
  } = useStore();

  const [activeCategory, setActiveCategory] = useState<'all' | 'emote' | 'merch' | 'coin' | 'pass' | 'downloads'>('all');
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'idle' | 'processing' | 'success'>('idle');
  const [historyOrders, setHistoryOrders] = useState<{ id: string; date: string; items: string; total: string }[]>([
    { id: "O-2936", date: "June 20, 2026", items: "1x Amethyst Badge Tracker", total: "$12.00 or 150 pts" }
  ]);

  const soundChirp = (freq: number) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.2);
    } catch (e) {}
  };

  const storeItems: StoreItem[] = [
    { id: "p1", name: "Cyber Tokyo Animated Emote Pack", price: 150, description: "Includes neon hearts, glowing star tokens, glitch animations, and custom vector icons.", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=150", category: "emote" },
    { id: "p2", name: "Utube Media Official Overclocked Hood", price: 450, description: "Heavyweight 450GSM cotton custom hoodie printed with responsive bioluminescent paints.", image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=150", category: "merch" },
    { id: "p3", name: "Gold Supporter Channel Emblem", price: 300, description: "Gives your username a distinct animated golden tag across chats, search results, and comments.", image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=150", category: "emote" },
    { id: "p4", name: "Mega Loyalty Safe: 1,000 Coins Bundle", price: 10, description: "Instantly claim 1,000 loyalty points to send custom rockets and stream crowns.", image: "https://images.unsplash.com/photo-1502920514313-52581002a659?auto=format&fit=crop&q=80&w=150", category: "coin" },
    { id: "p5", name: "Interstellar Ultra Creator Pass", price: 800, description: "Gain invite-only access to multi-camera view angles, beta UI plugins, and direct discord logs.", image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=150", category: "pass" }
  ];

  const handleAddToCartItem = (item: StoreItem) => {
    addToCart(item);
    soundChirp(650);
    setShowCartDrawer(true);
  };

  const calculateCartTotalPoints = () => {
    return cart.reduce((total, c) => total + (c.item.price * c.qty), 0);
  };

  const initiateMockCheckoutPayment = () => {
    const totalPoints = calculateCartTotalPoints();
    
    // Check if user is checked out via cash vs loyalty points
    const coinPkg = cart.some(c => c.item.category === 'coin');
    
    if (!coinPkg && coinsBalance < totalPoints) {
      alert(`⚠️ Budget deficit. Total price is ${totalPoints} pts, but your wallet lists ${coinsBalance} pts.`);
      return;
    }

    setCheckoutStep('processing');
    soundChirp(440);

    setTimeout(() => {
      if (!coinPkg) {
        spendCoins(totalPoints);
      } else {
        // If they purchased coin packages, add them
        const pointsToCredit = cart
          .filter(c => c.item.category === 'coin')
          .reduce((sum, c) => sum + (1000 * c.qty), 0);
        addCoins(pointsToCredit);
      }

      // Record Successful Orders
      const orderId = `O-${Math.floor(Math.random() * 9000) + 1000}`;
      const newOrder = {
        id: orderId,
        date: "Just now",
        items: cart.map(c => `${c.qty}x ${c.item.name}`).join(", "),
        total: coinPkg ? `$${(totalPoints * 0.1).toFixed(2)}` : `${totalPoints} pts`
      };

      setHistoryOrders(prev => [newOrder, ...prev]);
      setCheckoutStep('success');
      soundChirp(880);
      clearCart();

      useStore.getState().addNotification({
        type: 'affiliate',
        title: 'Purchase Completed!',
        description: `Order ${orderId} has been securely verified inside storage databases.`,
        timeAgo: 'Just now'
      });
    }, 2000);
  };

  const filteredStoreList = activeCategory === 'all' 
    ? storeItems 
    : storeItems.filter(item => item.category === activeCategory);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-2 text-white">
      
      {/* HEADER ROW BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/5">
        <div>
          <h2 className="font-heading font-bold text-xl tracking-tight flex items-center gap-2">
            <ShoppingBag className="w-5.5 h-5.5" style={{ color: themeColor }} />
            The Digital Exchange & Merch Wardrobe
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">Use your loyalty points to buy exclusive emotes, hoodies, and supporter tags.</p>
        </div>

        {/* Floating trigger toggle cart */}
        <button 
          onClick={() => { setShowCartDrawer(true); soundChirp(520); }}
          className="px-4.5 py-2 hover:opacity-90 active:scale-95 text-xs font-semibold rounded-xl border border-white/10 bg-zinc-90 w bg-white/[0.04] flex items-center gap-2 cursor-pointer z-10 transition-all self-start sm:self-center"
        >
          <span>Cart ({cart.reduce((s, c) => s + c.qty, 0)})</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: FILTERS AND PRODUCT LIST */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* CATEGORIES PILL SLIDERS */}
          <div className="flex gap-2 overflow-x-auto whitespace-nowrap pb-2">
            {[
              { id: 'all', name: 'All Ware' },
              { id: 'downloads', name: 'Offline Downloads' },
              { id: 'emote', name: 'Chat Emotes & Badges' },
              { id: 'merch', name: 'Creator Wearables' },
              { id: 'pass', name: 'VIP Access Passes' },
              { id: 'coin', name: 'Refill Points' }
            ].map((cat) => (
              <button 
                key={cat.id} 
                onClick={() => { setActiveCategory(cat.id as any); soundChirp(600); }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
                  activeCategory === cat.id 
                    ? 'bg-white/10 text-white border-white/20' 
                    : 'bg-zinc-900/60 text-zinc-500 border-transparent hover:bg-zinc-900'
                }`}
                style={{
                  borderColor: activeCategory === cat.id ? themeColor : undefined,
                  color: activeCategory === cat.id ? themeColor : undefined
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* STORE PRODUCTS RESPONSIVE GRID Layout */}
          {activeCategory === 'downloads' ? (
            <div className="space-y-4">
              <div className="p-4 bg-zinc-900/20 border border-white/5 rounded-2xl backdrop-blur relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 rounded-full filter blur-xl opacity-10 pointer-events-none" style={{ backgroundColor: themeColor }} />
                <h3 className="text-xs font-bold text-white flex items-center gap-2">
                  <Film className="w-4 h-4 text-emerald-400 animate-pulse" />
                  UTube Media Offline Downloads Storage Center
                </h3>
                <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">
                  These videos have been synchronized with your browser's persistent cache. You can play them offline even when cellular networks fail.
                </p>
              </div>

              {videos.filter(v => downloadedVideoIds ? downloadedVideoIds.includes(v.id) : false).length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-zinc-500 bg-zinc-900/20 border border-white/5 rounded-2xl border-dashed">
                  <Film className="w-12 h-12 text-zinc-800 mb-2" />
                  <span className="text-xs font-semibold text-zinc-400">Offline download list is empty.</span>
                  <p className="text-[10px] text-zinc-500 mt-1 max-w-sm text-center">
                    Navigate to the Home or Explore feeds, find any video, and click the <strong className="text-zinc-400">"Offline"</strong> button to download cached copies directly.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {videos.filter(v => downloadedVideoIds ? downloadedVideoIds.includes(v.id) : false).map((video) => (
                    <div 
                      key={video.id} 
                      className="bg-zinc-900/45 p-4 border border-white/5 rounded-2xl flex flex-col justify-between gap-4 backdrop-blur shadow-md hover:border-white/10 transition-all group"
                    >
                      <div className="space-y-3">
                        <div className="w-full h-36 rounded-xl overflow-hidden bg-zinc-950 relative border border-white/5">
                          <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                          <span className="absolute bottom-2.5 right-2.5 bg-black/85 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-zinc-200">
                            {video.duration}
                          </span>
                          <span className="absolute top-2.5 left-2.5 bg-emerald-500/90 text-black border border-white/10 px-2 py-0.5 rounded text-[8px] font-mono tracking-wider font-bold uppercase">
                            OFFLINE READY
                          </span>
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-white line-clamp-1 group-hover:text-zinc-200 transition-colors">{video.title}</h3>
                          <p className="text-[10px] text-zinc-400 mt-1">{video.channelName}</p>
                          <p className="text-[10px] text-zinc-500 line-clamp-2 mt-1 leading-normal">
                            {video.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                        <button 
                          onClick={() => {
                            playVideo(video);
                            soundChirp(720);
                          }}
                          className="flex-1 py-2 rounded-xl text-xs font-bold text-black transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-1 cursor-pointer"
                          style={{ backgroundColor: themeColor }}
                        >
                          <Play className="w-3.5 h-3.5 fill-black" />
                          Play Offline
                        </button>
                        <button 
                          onClick={() => {
                            toggleDownloadVideo(video.id);
                            soundChirp(300);
                          }}
                          className="px-3 py-2 rounded-xl bg-zinc-800 text-xs font-semibold hover:bg-red-950/40 hover:text-red-400 transition-all cursor-pointer active:scale-95 text-zinc-400"
                          title="Delete copy"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredStoreList.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-zinc-900/40 p-4 border border-white/5 rounded-2xl flex flex-col justify-between gap-4 backdrop-blur shadow-md hover:border-white/10 transition-all group"
                >
                  <div className="space-y-3">
                    <div className="w-full h-36 rounded-xl overflow-hidden bg-zinc-950 relative border border-white/5">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                      <span className="absolute top-2.5 left-2.5 bg-black/85 border border-white/5 px-2 py-0.5 rounded text-[8px] font-mono tracking-wider font-bold">
                        {item.category.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-white line-clamp-1">{item.name}</h3>
                      <p className="text-[11px] text-zinc-500 leading-normal mt-1 line-clamp-2">{item.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <div className="flex items-center gap-1">
                      <Coins className="w-4 h-4 text-yellow-500" />
                      <span className="font-mono text-xs font-bold text-yellow-400">
                        {item.category === 'coin' ? `$${(item.price * 0.1).toFixed(2)}` : `${item.price} pts`}
                      </span>
                    </div>
                    <button 
                      onClick={() => handleAddToCartItem(item)}
                      className="px-3.5 py-1.5 rounded-xl bg-zinc-800 text-xs font-semibold hover:bg-zinc-700 hover:text-white transition-all cursor-pointer active:scale-95"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: RECENT HISTORY RECEIPTS LOGS */}
        <div className="lg:col-span-4 p-4 bg-zinc-900/60 rounded-3xl border border-white/5 space-y-4">
          <span className="font-heading font-medium text-xs text-zinc-400 tracking-wider">YOUR SECURE RECEIPT LEDGER</span>
          
          <div className="space-y-3.5 max-h-96 overflow-y-auto">
            {historyOrders.map((ord) => (
              <div key={ord.id} className="p-3.5 bg-black/40 border border-white/5 rounded-xl space-y-2 text-xs">
                <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500">
                  <span>OrderID: {ord.id}</span>
                  <span>{ord.date}</span>
                </div>
                <p className="text-white font-medium">{ord.items}</p>
                <div className="flex justify-between items-center pt-1 border-t border-white/5 font-bold text-[10px]">
                  <span className="text-zinc-500">Total charge:</span>
                  <span className="text-yellow-400 font-mono">{ord.total}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* CART SLIDE OUT DRAWER POPOVER (GLASSMORPHIC) */}
      <AnimatePresence>
        {showCartDrawer && (
          <div id="cart-drawer-overlay" className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex justify-end">
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 24, stiffness: 200 }}
              className="w-full max-w-md h-full bg-zinc-950 border-l border-white/10 p-5 flex flex-col justify-between"
            >
              <div className="space-y-6 flex-1 flex flex-col min-h-0">
                <div className="flex justify-between items-center pb-3 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5" style={{ color: themeColor }} />
                    <h3 className="font-heading font-bold text-base text-white">Your Checkout Cart</h3>
                  </div>
                  <button 
                    onClick={() => { setShowCartDrawer(false); setCheckoutStep('idle'); }} 
                    className="p-1.5 rounded-full hover:bg-white/10 text-zinc-500 hover:text-white transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {checkoutStep === 'idle' ? (
                  /* NORMAL CART VIEW */
                  cart.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 text-zinc-500">
                      <ShoppingBag className="w-12 h-12 text-zinc-800 mb-3" />
                      <span>Shopping Cart is completely empty inside this sandbox session.</span>
                    </div>
                  ) : (
                    <div className="flex-grow overflow-y-auto space-y-4 pr-1 min-h-0">
                      {cart.map((itemRow) => (
                        <div key={itemRow.item.id} className="p-3 bg-zinc-900/60 rounded-xl border border-white/5 flex justify-between items-center gap-4">
                          <div className="flex-1 space-y-1 overflow-hidden">
                            <h4 className="text-xs font-bold text-white truncate">{itemRow.item.name}</h4>
                            <p className="text-[10px] text-yellow-500 font-mono mt-0.5">
                              {itemRow.item.category === 'coin' ? `$${(itemRow.item.price * 0.1).toFixed(2)}` : `${itemRow.item.price} pts`} each
                            </p>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button 
                              onClick={() => { updateCartQty(itemRow.item.id, itemRow.qty - 1); soundChirp(320); }}
                              className="w-6 h-6 rounded-md bg-zinc-800 flex items-center justify-center text-xs text-zinc-400 hover:text-white"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono text-xs text-white w-6 text-center">{itemRow.qty}</span>
                            <button 
                              onClick={() => { updateCartQty(itemRow.item.id, itemRow.qty + 1); soundChirp(420); }}
                              className="w-6 h-6 rounded-md bg-zinc-800 flex items-center justify-center text-xs text-zinc-400 hover:text-white"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button 
                              onClick={() => { removeFromCart(itemRow.item.id); soundChirp(150); }}
                              className="p-1.5 text-zinc-500 hover:text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : checkoutStep === 'processing' ? (
                  /* SECURE PROCESSING MOCK */
                  <div className="flex-1 flex flex-col items-center justify-center py-10 space-y-4">
                    <div className="w-12 h-12 rounded-full border-4 border-dashed animate-spin border-pink-500" style={{ borderColor: themeColor }} />
                    <p className="font-mono text-xs text-yellow-500 leading-none">CONNECTING STRIPE WALLET CHIPS...</p>
                    <p className="text-[10px] text-zinc-500">Awaiting bank authorization block...</p>
                  </div>
                ) : (
                  /* PURCHASE SUCCESS */
                  <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4 animate-fade-in">
                    <CheckCircle className="w-16 h-16 text-emerald-400 filter drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]" />
                    <h3 className="font-heading font-bold text-lg text-white">Transmission Completed!</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed max-w-xs">
                      Purchase fully processed inside test databases. Digital emotes and passes credited instantly to your dashboard profile!
                    </p>
                    <button 
                      onClick={() => setCheckoutStep('idle')} 
                      className="px-5 py-2 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white bg-zinc-90 w bg-white/5 border border-white/5"
                    >
                      Browse More Goods
                    </button>
                  </div>
                )}
              </div>

              {/* FOOTER CHECKOUT BUTTON ACTIONS */}
              {cart.length > 0 && checkoutStep === 'idle' && (
                <div className="pt-4 border-t border-white/5 space-y-4 bg-zinc-950">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-zinc-500 font-medium">Accumulated Cart Cost:</span>
                    <span className="font-mono font-bold text-yellow-400 text-base">
                      {cart.some(c => c.item.category === 'coin') 
                        ? `$${(calculateCartTotalPoints() * 0.1).toFixed(2)} USD` 
                        : `${calculateCartTotalPoints()} pts`}
                    </span>
                  </div>

                  <button 
                    onClick={initiateMockCheckoutPayment}
                    className="w-full py-3 rounded-xl font-heading font-medium text-xs text-black transition-all hover:opacity-95 cursor-pointer flex items-center justify-center gap-2"
                    style={{ backgroundColor: themeColor }}
                  >
                    <CreditCard className="w-4 h-4" />
                    Secure Sandbox Checkout
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
export function MicroCartBar() {
  const { cart } = useStore();
  if (cart.length === 0) return null;

  return (
    <div id="micro-cart-notif" className="fixed bottom-4 right-4 bg-black border border-white/10 p-3 rounded-2xl z-40 shadow-2xl flex items-center gap-3 animate-bounce">
      <ShoppingBag className="w-4 h-4 text-pink-500" />
      <span className="text-xs font-bold text-white">Cart is pending ({cart.reduce((s, c) => s + c.qty, 0)})</span>
    </div>
  );
}
