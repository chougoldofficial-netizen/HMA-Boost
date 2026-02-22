
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  Heart, 
  Play, 
  Bookmark, 
  Share2, 
  TrendingUp, 
  History, 
  Sparkles, 
  ChevronLeft, 
  ArrowRight, 
  LogOut, 
  ShieldCheck, 
  Check, 
  X, 
  Clock, 
  Smartphone, 
  PlusCircle, 
  Image as ImageIcon, 
  Copy, 
  Wallet, 
  Key,
  MessageSquare,
  BellRing,
  ExternalLink,
  Zap,
  Globe,
  Gift
} from 'lucide-react';
import { BoostType, BoostOption, BoostOrder, ViralTip, User, ServiceInfo, OrderStatus, TopUpRequest, Notification } from './types';
import { getViralTips } from './services/gemini';

const ADMIN_PHONE = '09652592192';

const BOOST_OPTIONS_META: Omit<BoostOption, 'description'>[] = [
  { type: 'Follower', label: 'Followers', icon: <Users className="w-6 h-6" />, color: 'from-pink-500 to-rose-600' },
  { type: 'Like', label: 'Likes', icon: <Heart className="w-6 h-6" />, color: 'from-red-500 to-orange-500' },
  { type: 'View', label: 'Views', icon: <Play className="w-6 h-6" />, color: 'from-blue-500 to-cyan-500' },
  { type: 'Save', label: 'Saves', icon: <Bookmark className="w-6 h-6" />, color: 'from-purple-500 to-indigo-600' },
  { type: 'Share', label: 'Shares', icon: <Share2 className="w-6 h-6" />, color: 'from-green-500 to-emerald-600' }
];

const INITIAL_SERVICES: Record<BoostType, ServiceInfo> = {
  Follower: { type: 'Follower', pricePerUnit: 12, isActive: true },
  Like: { type: 'Like', pricePerUnit: 1.5, isActive: true },
  View: { type: 'View', pricePerUnit: 0.2, isActive: true },
  Save: { type: 'Save', pricePerUnit: 0.3, isActive: true },
  Share: { type: 'Share', pricePerUnit: 0.5, isActive: true },
};

const App: React.FC = () => {
  const [allUsersData, setAllUsersData] = useState<Record<string, User>>(() => {
    const saved = localStorage.getItem('boost_all_users');
    return saved ? JSON.parse(saved) : {};
  });

  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('boost_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [currentView, setCurrentView] = useState<'home' | 'boost' | 'orders' | 'tips' | 'admin' | 'topup' | 'messages'>('home');
  const [selectedBoost, setSelectedBoost] = useState<BoostType | null>(null);
  const [orders, setOrders] = useState<BoostOrder[]>(() => {
    const saved = localStorage.getItem('boost_orders');
    return saved ? JSON.parse(saved) : [];
  });
  const [topUps, setTopUps] = useState<TopUpRequest[]>(() => {
    const saved = localStorage.getItem('boost_topups');
    return saved ? JSON.parse(saved) : [];
  });
  const [services] = useState<Record<BoostType, ServiceInfo>>(() => {
    const saved = localStorage.getItem('boost_services');
    return saved ? JSON.parse(saved) : INITIAL_SERVICES;
  });
  const [notifications, setNotifications] = useState<Record<string, Notification[]>>(() => {
    const saved = localStorage.getItem('boost_notifications');
    return saved ? JSON.parse(saved) : {};
  });

  const [loginPhone, setLoginPhone] = useState('');
  const [loginOtp, setLoginOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  
  const [url, setUrl] = useState('');
  const [amount, setAmount] = useState<number>(1000);
  const [isProcessing, setIsProcessing] = useState(false);
  const [tips, setTips] = useState<ViralTip[]>([]);
  const [isLoadingTips, setIsLoadingTips] = useState(false);

  const [topUpAmount, setTopUpAmount] = useState<string>('');
  const [topUpImage, setTopUpImage] = useState<string | null>(null);

  useEffect(() => { localStorage.setItem('boost_orders', JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem('boost_topups', JSON.stringify(topUps)); }, [topUps]);
  useEffect(() => { localStorage.setItem('boost_all_users', JSON.stringify(allUsersData)); }, [allUsersData]);
  useEffect(() => { localStorage.setItem('boost_notifications', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { 
    if (user) localStorage.setItem('boost_user', JSON.stringify(user));
    else localStorage.removeItem('boost_user');
  }, [user]);

  const addNotification = (phone: string, title: string, message: string) => {
    const newNoti: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      message,
      timestamp: Date.now(),
      isRead: false
    };
    setNotifications(prev => ({
      ...prev,
      [phone]: [newNoti, ...(prev[phone] || [])]
    }));
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      if (!loginPhone.startsWith('09') || loginPhone.length < 9) {
        alert("ဖုန်းနံပါတ် မှားယွင်းနေပါသည်။");
        return;
      }
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setSimulatedOtp(code);
      setOtpSent(true);
      setShowNotification(true);
      return;
    }
    
    if (loginOtp !== simulatedOtp) {
      alert("OTP Code မှားယွင်းနေပါသည်။");
      return;
    }
    
    const isAdmin = loginPhone === ADMIN_PHONE;
    let existingUser = allUsersData[loginPhone];
    
    if (!existingUser) {
      existingUser = { phoneNumber: loginPhone, isAdmin, coins: 0, referralCode: Math.random().toString(36).substr(2, 6).toUpperCase() };
      setAllUsersData(prev => ({ ...prev, [loginPhone]: existingUser }));
    }
    
    setUser(existingUser);
    setOtpSent(false);
    setShowNotification(false);
  };

  const loadTips = async (category: string) => {
    setIsLoadingTips(true);
    const fetchedTips = await getViralTips(category);
    setTips(fetchedTips);
    setIsLoadingTips(false);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !selectedBoost || !user) return;
    const totalPrice = Math.round(amount * services[selectedBoost].pricePerUnit);
    if (user.coins < totalPrice) {
      alert("Coin မလုံလောက်ပါ။");
      setCurrentView('topup');
      return;
    }
    setIsProcessing(true);
    setTimeout(() => {
      const updatedUser = { ...user, coins: user.coins - totalPrice };
      setAllUsersData(prev => ({ ...prev, [user.phoneNumber]: updatedUser }));
      setUser(updatedUser);
      setOrders([{
        id: 'ORD-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
        userPhone: user.phoneNumber,
        type: selectedBoost,
        url,
        amount,
        totalPrice,
        status: 'pending',
        timestamp: Date.now()
      }, ...orders]);
      setIsProcessing(false);
      setCurrentView('orders');
      addNotification(user.phoneNumber, "Order တင်ပြီးပါပြီ 🚀", `သင်၏ ${amount} ${selectedBoost} order ကို အောင်မြင်စွာ လက်ခံရရှိပါသည်။`);
    }, 1000);
  };

  const handleTopUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topUpImage || !topUpAmount || !user) return;
    setTopUps([{
      id: 'TOP-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      userPhone: user.phoneNumber,
      amount: parseInt(topUpAmount),
      screenshot: topUpImage,
      status: 'pending',
      timestamp: Date.now()
    }, ...topUps]);
    alert("ငွေသွင်းရန် တောင်းဆိုမှု ပို့ပြီးပါပြီ။");
    setCurrentView('home');
  };

  const confirmTopUp = (reqId: string) => {
    const req = topUps.find(t => t.id === reqId);
    if (!req) return;
    const targetUser = allUsersData[req.userPhone];
    if (targetUser) {
      const updatedUser = { ...targetUser, coins: targetUser.coins + req.amount };
      setAllUsersData(prev => ({ ...prev, [req.userPhone]: updatedUser }));
      addNotification(req.userPhone, "ငွေဖြည့်သွင်းမှု အောင်မြင်သည် 💰", `${req.amount.toLocaleString()} Coins အား ထည့်သွင်းပေးပြီးပါပြီ။`);
    }
    setTopUps(topUps.map(t => t.id === reqId ? { ...t, status: 'confirmed' } : t));
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      if (status === 'completed') addNotification(order.userPhone, "Order ပြီးမြောက်ပါပြီ ✅", `Order #${order.id} အား အောင်မြင်စွာ လုပ်ဆောင်ပေးပြီးပါပြီ။`);
      if (status === 'processing') addNotification(order.userPhone, "လုပ်ဆောင်နေပါပြီ ⚙️", `Order #${order.id} ကို စတင်ဆောင်ရွက်နေပါပြီ။`);
    }
    setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
  };

  const activeServicesList = useMemo(() => {
    return BOOST_OPTIONS_META.map(meta => ({
      ...meta,
      ...services[meta.type],
      description: `${services[meta.type].pricePerUnit * 1000} Coins / 1k`
    }));
  }, [services]);

  const copyReferralLink = () => {
    if (!user) return;
    const link = `${window.location.origin}?ref=${user.referralCode}`;
    navigator.clipboard.writeText(link);
    alert("Referral Link ကူးယူပြီးပါပြီ။ လူဖိတ်ပြီး Bonus Coins များ ရယူပါ။");
  };

  const unreadCount = user ? (notifications[user.phoneNumber]?.filter(n => !n.isRead).length || 0) : 0;

  if (!user) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-[#010101] flex flex-col items-center justify-center px-8 relative overflow-hidden">
        <div className="absolute top-0 -left-20 w-80 h-80 bg-[#ff0050]/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="text-center space-y-4 mb-12">
          <div className="w-24 h-24 tiktok-gradient rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl animate-pulse"><Zap className="text-white w-12 h-12" /></div>
          <h1 className="text-4xl font-black text-white tracking-tighter uppercase">TikTok Booster</h1>
          <p className="text-[10px] text-gray-500 font-bold tracking-[0.3em] uppercase">Viral Agency</p>
        </div>
        <form onSubmit={handleLogin} className="w-full space-y-6">
          <input type="tel" required placeholder="Phone Number (09...)" value={loginPhone} onChange={(e) => setLoginPhone(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-[#ff0050] text-lg font-mono" />
          {otpSent && <input type="text" required placeholder="OTP Code" value={loginOtp} onChange={(e) => setLoginOtp(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-[#00f2ea] text-lg font-mono tracking-widest" maxLength={6} />}
          <button type="submit" className="w-full bg-white text-black font-black py-4 rounded-2xl uppercase text-sm shadow-xl active:scale-95 transition-all">{otpSent ? 'Login' : 'Send OTP'}</button>
        </form>
        {showNotification && (
          <div className="fixed top-8 left-4 right-4 bg-white rounded-2xl p-4 shadow-2xl flex items-center space-x-4 animate-slideDown z-50">
            <div className="flex-1"><p className="text-[10px] font-black text-gray-500 uppercase">Verification Code</p><p className="text-sm font-bold text-black">OTP Code: {simulatedOtp}</p></div>
            <button onClick={() => setShowNotification(false)}><X className="w-4 h-4 text-black"/></button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#010101] relative overflow-hidden flex flex-col">
      <main className="flex-1 overflow-y-auto pb-24">
        {currentView === 'home' && (
          <div className="p-5 space-y-6 animate-fadeIn pt-10">
            <header className="flex justify-between items-center">
              <div className="flex items-center space-x-3"><div className="w-10 h-10 tiktok-gradient rounded-xl flex items-center justify-center shadow-lg"><Zap className="text-white w-5 h-5" /></div><h1 className="text-xl font-black text-white">Booster</h1></div>
              <button onClick={() => setUser(null)} className="p-2 text-gray-500 hover:text-red-500 transition-colors"><LogOut className="w-5 h-5"/></button>
            </header>

            <div className="glass-card p-6 rounded-3xl relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-[#00f2ea]/10 rounded-full blur-2xl" />
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Total Balance</p>
              <h2 className="text-4xl font-black text-white">{user.coins.toLocaleString()} <span className="text-sm font-bold text-[#00f2ea]">Coins</span></h2>
              <button onClick={() => setCurrentView('topup')} className="mt-4 w-full bg-white text-black font-black py-3 rounded-xl flex items-center justify-center text-xs uppercase active:scale-95 transition-all shadow-lg"><PlusCircle className="w-4 h-4 mr-2" /> Coin ဖြည့်မည်</button>
            </div>

            <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-white/5 p-5 rounded-3xl flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest flex items-center"><Gift className="w-3 h-3 mr-1" /> Refer & Earn</p>
                <p className="text-xs text-white font-bold">လူတစ်ယောက်ဖိတ်လျှင် 100 Coins</p>
              </div>
              <button onClick={copyReferralLink} className="bg-white/5 hover:bg-white/10 p-3 rounded-2xl text-white transition-colors"><Copy className="w-4 h-4"/></button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">ဝန်ဆောင်မှုများ</h3>
              {activeServicesList.map((option) => (
                <button key={option.type} onClick={() => { setSelectedBoost(option.type); setCurrentView('boost'); loadTips(option.type); }} className="relative overflow-hidden group rounded-2xl p-5 text-left glass-card hover:bg-white/10 transition-all border border-white/5">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 flex items-center justify-center rounded-2xl bg-gradient-to-br ${option.color} text-white shadow-lg`}>{option.icon}</div>
                    <div className="flex-1"><h3 className="text-lg font-black text-white">{option.label}</h3><p className="text-[#00f2ea] text-[10px] font-bold uppercase">{option.description}</p></div>
                    <ArrowRight className="text-gray-500 w-4 h-4 group-hover:text-white group-hover:translate-x-1 transition-all" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {currentView === 'boost' && selectedBoost && (
          <div className="p-5 pt-10 space-y-6 animate-fadeIn">
            <button onClick={() => setCurrentView('home')} className="flex items-center text-gray-500 font-bold text-xs uppercase tracking-widest"><ChevronLeft className="w-4 h-4 mr-1" /> Back</button>
            <h2 className="text-2xl font-black text-white">Boost {selectedBoost}s</h2>
            <form onSubmit={handleSubmitOrder} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Video / Profile Link</label>
                <input type="url" required placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-[#00f2ea] transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Quantity</label>
                <input type="number" min="1000" step="100" required value={amount} onChange={(e) => setAmount(parseInt(e.target.value) || 0)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-[#00f2ea] transition-all" />
              </div>
              <div className="glass-card p-4 rounded-xl flex justify-between items-center"><p className="text-[10px] font-black text-gray-500 uppercase">Cost</p><p className="font-black text-white">{(amount * services[selectedBoost].pricePerUnit).toLocaleString()} Coins</p></div>
              <button type="submit" disabled={isProcessing} className="w-full bg-white text-black font-black py-4 rounded-2xl uppercase text-sm shadow-xl active:scale-95 transition-all">{isProcessing ? <Clock className="animate-spin h-5 w-5 mx-auto" /> : 'Confirm Order'}</button>
            </form>

            <div className="space-y-3">
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center"><Sparkles className="w-3 h-3 mr-1 text-[#00f2ea]"/> AI Viral Tips</h3>
              {isLoadingTips ? <div className="p-4 glass-card rounded-xl animate-pulse text-center text-[10px] text-gray-500 font-bold uppercase">Loading Strategies...</div> : 
                tips.map((tip, idx) => (
                  <div key={idx} className="p-4 bg-white/5 border border-white/5 rounded-2xl space-y-1">
                    <h4 className="text-[11px] font-black text-white uppercase">{tip.title}</h4>
                    <p className="text-[10px] text-gray-500 leading-relaxed">{tip.content}</p>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {currentView === 'admin' && user.isAdmin && (
          <div className="p-5 pt-10 space-y-8 animate-fadeIn">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-black text-white uppercase flex items-center"><ShieldCheck className="w-6 h-6 mr-2 text-[#00f2ea]"/> Admin</h2>
              <div className="flex items-center space-x-2 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20"><Globe className="w-3 h-3 text-green-500 animate-pulse"/><span className="text-[8px] font-black text-green-500 uppercase">Live AI Connected</span></div>
            </div>
            <div className="space-y-4">
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Top Up Requests</h3>
              {topUps.filter(t => t.status === 'pending').map(req => (
                <div key={req.id} className="glass-card p-4 rounded-2xl space-y-4 border-l-4 border-[#00f2ea]">
                  <div className="flex justify-between"><p className="text-sm font-black text-white">{req.userPhone}</p><p className="font-black text-[#00f2ea]">{req.amount.toLocaleString()} Coins</p></div>
                  <img src={req.screenshot} className="w-full h-32 object-contain rounded-lg bg-black/40" />
                  <button onClick={() => confirmTopUp(req.id)} className="w-full bg-[#00f2ea] text-black font-black py-3 rounded-xl uppercase text-xs shadow-lg active:scale-95 transition-all">Confirm Payment</button>
                </div>
              ))}
              {topUps.filter(t => t.status === 'pending').length === 0 && <p className="text-[10px] text-gray-700 font-bold uppercase text-center py-5">No Pending Requests</p>}
            </div>
            <div className="space-y-4">
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Active Orders</h3>
              {orders.filter(o => o.status === 'pending' || o.status === 'processing').map(order => (
                <div key={order.id} className="glass-card p-4 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center"><span className="text-[10px] text-gray-500">#{order.id}</span><span className="text-[10px] font-black text-white">{order.userPhone}</span></div>
                  <p className="text-sm font-black text-white">{order.amount.toLocaleString()} {order.type}s</p>
                  <div className="flex space-x-2">
                    <button onClick={() => { navigator.clipboard.writeText(order.url); alert("Link Copied"); updateOrderStatus(order.id, 'processing'); }} className="flex-1 bg-blue-500 text-white font-black py-2 rounded-lg text-[10px] uppercase shadow-lg">Copy Link</button>
                    <button onClick={() => updateOrderStatus(order.id, 'completed')} className="flex-1 bg-[#00f2ea] text-black font-black py-2 rounded-lg text-[10px] uppercase shadow-lg">Confirm</button>
                  </div>
                </div>
              ))}
              {orders.filter(o => o.status === 'pending' || o.status === 'processing').length === 0 && <p className="text-[10px] text-gray-700 font-bold uppercase text-center py-5">No Active Orders</p>}
            </div>
          </div>
        )}

        {currentView === 'orders' && (
          <div className="p-5 pt-10 space-y-6 animate-fadeIn">
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Order History</h2>
            {orders.filter(o => o.userPhone === user.phoneNumber).map(order => (
              <div key={order.id} className="glass-card p-4 rounded-2xl space-y-2 border border-white/5">
                <div className="flex justify-between"><span className="text-[10px] text-gray-500 font-mono">#{order.id}</span><span className={`text-[10px] font-black uppercase tracking-widest ${order.status === 'completed' ? 'text-green-500' : 'text-yellow-500'}`}>{order.status}</span></div>
                <p className="text-sm font-black text-white">{order.amount.toLocaleString()} {order.type}s</p>
                <p className="text-[8px] text-gray-600 font-mono truncate">{order.url}</p>
              </div>
            ))}
            {orders.filter(o => o.userPhone === user.phoneNumber).length === 0 && <div className="text-center py-20 opacity-30"><History className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-bold uppercase tracking-widest">No History Found</p></div>}
          </div>
        )}

        {currentView === 'messages' && (
          <div className="p-5 pt-10 space-y-6 animate-fadeIn">
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Notifications</h2>
            {notifications[user.phoneNumber]?.map(noti => (
              <div key={noti.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1 relative overflow-hidden">
                {!noti.isRead && <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-[#ff0050] m-3 rounded-full shadow-[0_0_10px_#ff0050]" />}
                <h4 className="text-sm font-black text-white">{noti.title}</h4>
                <p className="text-[11px] text-gray-400 leading-relaxed">{noti.message}</p>
                <p className="text-[8px] text-gray-600 font-bold uppercase pt-2">{new Date(noti.timestamp).toLocaleString()}</p>
              </div>
            ))}
            {(!notifications[user.phoneNumber] || notifications[user.phoneNumber].length === 0) && <div className="text-center py-20 opacity-30"><BellRing className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-bold uppercase tracking-widest">Inbox is Empty</p></div>}
          </div>
        )}

        {currentView === 'topup' && (
          <div className="p-5 pt-10 space-y-6 animate-fadeIn">
            <h2 className="text-2xl font-black text-white uppercase">Coin Top Up</h2>
            <div className="glass-card p-5 rounded-2xl space-y-1 border-l-4 border-l-[#00f2ea]">
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">KPay / Wave Money</p>
              <p className="text-lg font-black text-[#00f2ea]">09 652 592 192</p>
              <p className="text-[10px] text-gray-400">Name: Hein Htet Zaw</p>
            </div>
            <form onSubmit={handleTopUpSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Amount (MMK)</label>
                <input type="number" required placeholder="1000" value={topUpAmount} onChange={(e) => setTopUpAmount(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-[#00f2ea]" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Upload Receipt Screenshot</label>
                <div className="relative h-44 border-2 border-dashed border-white/10 rounded-2xl flex items-center justify-center hover:border-[#00f2ea] transition-all overflow-hidden">
                  {topUpImage ? <img src={topUpImage} className="w-full h-full object-cover" /> : <div className="text-center text-gray-600 space-y-1"><ImageIcon className="mx-auto" /><p className="text-[10px] font-bold uppercase">Click to Upload</p></div>}
                  <input type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => setTopUpImage(reader.result as string); reader.readAsDataURL(file); } }} className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
              </div>
              <button type="submit" className="w-full tiktok-gradient text-white font-black py-4 rounded-2xl uppercase shadow-xl active:scale-95 transition-all">Submit Request</button>
            </form>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto glass-card px-4 py-4 flex justify-around items-center z-50 rounded-t-[2rem] border-t border-white/5 shadow-2xl backdrop-blur-2xl">
        <button onClick={() => setCurrentView('home')} className={`flex flex-col items-center space-y-1 ${currentView === 'home' ? 'text-white scale-110' : 'text-gray-500'} transition-all`}>
          <TrendingUp className="w-5 h-5"/>
          <span className="text-[8px] font-black uppercase tracking-tighter">Home</span>
        </button>
        <button onClick={() => setCurrentView('orders')} className={`flex flex-col items-center space-y-1 ${currentView === 'orders' ? 'text-white scale-110' : 'text-gray-500'} transition-all`}>
          <History className="w-5 h-5"/>
          <span className="text-[8px] font-black uppercase tracking-tighter">Orders</span>
        </button>
        <button onClick={() => setCurrentView('messages')} className={`flex flex-col items-center space-y-1 relative ${currentView === 'messages' ? 'text-white scale-110' : 'text-gray-500'} transition-all`}>
          <BellRing className="w-5 h-5"/>
          {unreadCount > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-[#ff0050] rounded-full shadow-[0_0_8px_#ff0050]"></span>}
          <span className="text-[8px] font-black uppercase tracking-tighter">Inbox</span>
        </button>
        {user.isAdmin && <button onClick={() => setCurrentView('admin')} className={`flex flex-col items-center space-y-1 ${currentView === 'admin' ? 'text-[#00f2ea] scale-110' : 'text-gray-500'} transition-all`}>
          <ShieldCheck className="w-5 h-5"/>
          <span className="text-[8px] font-black uppercase tracking-tighter">Admin</span>
        </button>}
      </nav>
    </div>
  );
};

export default App;
