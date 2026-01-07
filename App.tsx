
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, Package, ShoppingCart, History, 
  Menu, X, CheckCircle, Cloud, Plus, BarChart, 
  Search, Trash2, Loader2, Image as ImageIcon, 
  Minus, CreditCard, Banknote, Printer, Download, 
  Eye, TrendingUp, AlertTriangle, ChevronLeft
} from 'lucide-react';
import { 
  BarChart as ReBarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import * as XLSX from 'xlsx';

// --- Types & Interfaces ---
interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  costPrice: number;
  stock: number;
  imageUrl: string;
  barcode: string;
}

interface CartItem extends Product {
  quantity: number;
}

interface SaleTransaction {
  id: string;
  items: CartItem[];
  total: number;
  profit: number;
  timestamp: number;
  paymentMethod: 'cash' | 'card';
}

// --- Constants ---
const IMGBB_API_KEY = 'bb426961b4b0c5d37770939726690dab';
const INITIAL_CATEGORIES = ['المعلبات', 'الألبان والأجبان', 'الخضروات والفواكه', 'المشروبات', 'المنظفات', 'أخرى'];

const UnityTradeLogo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M30 25V60C30 71.0457 38.9543 80 50 80C61.0457 80 70 71.0457 70 60V25" stroke="#1E3A8A" strokeWidth="12" strokeLinecap="round" />
    <path d="M70 55V25M70 25L60 35M70 25L80 35" stroke="#10B981" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="50" cy="80" r="4" fill="#1E3A8A" />
  </svg>
);

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success'>('idle');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('unity_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('supermarket_products');
    return saved ? JSON.parse(saved) : [];
  });
  const [transactions, setTransactions] = useState<SaleTransaction[]>(() => {
    const saved = localStorage.getItem('supermarket_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('unity_categories', JSON.stringify(categories));
    localStorage.setItem('supermarket_products', JSON.stringify(products));
    localStorage.setItem('supermarket_transactions', JSON.stringify(transactions));
  }, [categories, products, transactions]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginForm.username === 'admin' && loginForm.password === '123') {
      setIsLoggedIn(true);
      localStorage.setItem('isLoggedIn', 'true');
    } else {
      alert('بيانات الدخول غير صحيحة');
    }
  };

  const addTransaction = (t: SaleTransaction) => {
    setSyncStatus('syncing');
    setTransactions([t, ...transactions]);
    setTimeout(() => {
      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 3000);
    }, 800);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 text-right font-['Cairo']" dir="rtl">
        <div className="max-w-md w-full bg-white rounded-[3rem] shadow-2xl p-12 space-y-8 animate-in zoom-in-95 duration-500">
          <div className="text-center">
            <UnityTradeLogo className="w-20 h-20 mx-auto mb-4" />
            <h1 className="text-3xl font-black text-slate-900">UnityTrade</h1>
            <p className="text-emerald-600 font-bold text-xs uppercase tracking-widest mt-1">نظام المحاسبة السحابي</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <input required type="text" className="w-full px-6 py-4 bg-slate-100 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-emerald-500" placeholder="اسم المستخدم" value={loginForm.username} onChange={e => setLoginForm({...loginForm, username: e.target.value})} />
            <input required type="password" className="w-full px-6 py-4 bg-slate-100 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-emerald-500" placeholder="كلمة المرور" value={loginForm.password} onChange={e => setLoginForm({...loginForm, password: e.target.value})} />
            <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-lg hover:bg-emerald-600 transition-all active:scale-95 shadow-xl">دخول</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 font-['Cairo']" dir="rtl">
      <aside className={`fixed lg:static inset-y-0 right-0 z-50 w-72 bg-slate-900 text-white transition-transform duration-500 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="p-8 h-full flex flex-col">
          <div className="flex flex-col items-center gap-4 mb-10 pb-8 border-b border-white/5">
            <div className="bg-white p-2 rounded-2xl shadow-lg"><UnityTradeLogo className="w-12 h-12" /></div>
            <h1 className="text-xl font-black">UnityTrade</h1>
          </div>
          <nav className="space-y-2 flex-1">
            {[
              { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
              { id: 'pos', label: 'نقطة البيع', icon: ShoppingCart },
              { id: 'inventory', label: 'المخزون', icon: Package },
              { id: 'history', label: 'سجل المبيعات', icon: History },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${activeTab === item.id ? 'bg-emerald-600 shadow-xl text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-bold">{item.label}</span>
              </button>
            ))}
          </nav>
          <button onClick={() => { setIsLoggedIn(false); localStorage.removeItem('isLoggedIn'); }} className="mt-auto w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-slate-500 hover:text-red-400 transition-all">
            <X className="w-5 h-5" /> <span className="text-sm font-bold">خروج</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white/80 backdrop-blur-xl border-b px-8 py-5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 bg-slate-100 rounded-xl"><Menu className="w-6 h-6" /></button>
            <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">
              {activeTab === 'dashboard' ? 'الرئيسية' : activeTab === 'pos' ? 'كاشير' : activeTab === 'inventory' ? 'المخزن' : 'السجل'}
            </h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex px-4 py-2 bg-slate-50 rounded-xl border items-center gap-3">
              {syncStatus === 'syncing' ? <Loader2 className="w-4 h-4 animate-spin text-blue-500" /> : <Cloud className="w-4 h-4 text-emerald-500" />}
              <span className="text-[10px] font-black text-slate-500 uppercase">Unity Cloud Secured</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-left hidden sm:block">
                <p className="text-sm font-black text-slate-800">أحمد المسؤول</p>
                <p className="text-[9px] font-black text-emerald-600">ADMIN</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black">A</div>
            </div>
          </div>
        </header>

        <div className="p-8 h-full overflow-y-auto custom-scrollbar">
          <div className="max-w-[1600px] mx-auto">
            {activeTab === 'dashboard' && <DashboardView products={products} transactions={transactions} categories={categories} setCategories={setCategories} />}
            {activeTab === 'pos' && <POSView products={products} setProducts={setProducts} addTransaction={addTransaction} categories={categories} />}
            {activeTab === 'inventory' && <InventoryView products={products} setProducts={setProducts} categories={categories} />}
            {activeTab === 'history' && <HistoryView transactions={transactions} setTransactions={setTransactions} />}
          </div>
        </div>
      </main>
    </div>
  );
}

// --- Dashboard View ---
function DashboardView({ products, transactions, categories, setCategories }: any) {
  const [newCat, setNewCat] = useState('');
  const stats = useMemo(() => {
    const total = transactions.reduce((acc: number, t: any) => acc + t.total, 0);
    const profit = transactions.reduce((acc: number, t: any) => acc + t.profit, 0);
    const lowStock = products.filter((p: any) => p.stock < 10).length;
    return { total, profit, lowStock, count: transactions.length };
  }, [products, transactions]);

  const chartData = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const label = d.toLocaleDateString('ar-EG', { weekday: 'short' });
      const val = transactions.filter((t: any) => new Date(t.timestamp).toDateString() === d.toDateString())
                               .reduce((sum: number, t: any) => sum + t.total, 0);
      return { name: label, value: val };
    });
  }, [transactions]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="إجمالي المبيعات" value={`${stats.total.toLocaleString()} ₪`} icon={BarChart} color="emerald" />
        <StatCard title="صافي الأرباح" value={`${stats.profit.toLocaleString()} ₪`} icon={TrendingUp} color="blue" />
        <StatCard title="عدد الفواتير" value={stats.count.toString()} icon={History} color="purple" />
        <StatCard title="نقص المخزون" value={stats.lowStock.toString()} icon={AlertTriangle} color="red" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border p-8 flex flex-col min-h-[400px] shadow-sm">
          <h3 className="text-xl font-black mb-8 flex items-center gap-3"><div className="w-2 h-8 bg-emerald-500 rounded-full"></div> المبيعات الأسبوعية</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <ReBarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold'}} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
                  {chartData.map((_, index) => <Cell key={index} fill={index === 6 ? '#10b981' : '#e2e8f0'} />)}
                </Bar>
              </ReBarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-slate-900 p-10 rounded-[3rem] text-white text-center flex flex-col justify-center items-center shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
          <Plus className="w-12 h-12 text-emerald-400 mb-6" />
          <h3 className="text-2xl font-black mb-4">إدارة الأقسام</h3>
          <p className="text-slate-400 text-sm font-bold mb-8">أضف تصنيفات جديدة لتسهيل عملية البيع.</p>
          <div className="space-y-3 w-full">
            <input className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 font-bold text-center focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="اسم القسم" value={newCat} onChange={e => setNewCat(e.target.value)} />
            <button onClick={() => { if(newCat) { setCategories([...categories, newCat]); setNewCat(''); } }} className="w-full bg-emerald-600 py-4 rounded-2xl font-black hover:bg-emerald-500 transition-all shadow-lg">إضافة القسم</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: any) {
  const colors: any = {
    emerald: 'bg-emerald-50 text-emerald-600',
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    red: 'bg-red-50 text-red-600'
  };
  return (
    <div className="bg-white p-8 rounded-[2.5rem] border shadow-sm group hover:shadow-xl transition-all">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-black text-slate-400 uppercase mb-2 tracking-widest">{title}</p>
          <h4 className="text-3xl font-black text-slate-900 group-hover:text-emerald-600 transition-colors">{value}</h4>
        </div>
        <div className={`p-4 rounded-2xl ${colors[color]} group-hover:scale-110 transition-transform`}>
          <Icon className="w-7 h-7" />
        </div>
      </div>
    </div>
  );
}

// --- POS View ---
function POSView({ products, setProducts, addTransaction, categories }: any) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCat, setActiveCat] = useState('الكل');
  const [search, setSearch] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTx, setLastTx] = useState<SaleTransaction | null>(null);

  const filtered = products.filter((p: any) => (activeCat === 'الكل' || p.category === activeCat) && (p.name.includes(search) || p.barcode.includes(search)));
  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const addToCart = (p: Product) => {
    const existing = cart.find(item => item.id === p.id);
    const currentQtyInCart = existing ? existing.quantity : 0;
    
    if (p.stock <= currentQtyInCart) {
      alert(`عذراً، الكمية المتوفرة في المخزن من "${p.name}" هي ${p.stock} فقط.`);
      return;
    }

    if (existing) {
      setCart(cart.map(item => item.id === p.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...p, quantity: 1 }]);
    }
  };

  const checkout = (method: 'cash' | 'card') => {
    if (cart.length === 0) return;
    
    // حساب الربح لهذه العملية: (سعر البيع - سعر التكلفة) * الكمية لكل منتج
    const transactionProfit = cart.reduce((acc, item) => acc + (item.price - item.costPrice) * item.quantity, 0);

    const tx: SaleTransaction = { 
      id: Math.random().toString(36).substr(2, 6).toUpperCase(), 
      items: [...cart], 
      total, 
      profit: transactionProfit,
      timestamp: Date.now(), 
      paymentMethod: method 
    };

    addTransaction(tx);
    
    // تحديث المخزون
    setProducts(products.map((p: any) => {
      const ci = cart.find(i => i.id === p.id);
      return ci ? { ...p, stock: p.stock - ci.quantity } : p;
    }));

    setLastTx(tx);
    setCart([]);
    setShowReceipt(true);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 h-[calc(100vh-140px)]">
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        <div className="flex flex-col gap-4">
          <div className="relative">
            <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 w-6 h-6" />
            <input className="w-full pr-14 pl-6 py-5 bg-white rounded-[2rem] shadow-sm font-bold text-lg border-none focus:ring-2 focus:ring-emerald-500" placeholder="ابحث بالاسم أو الباركود..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            <button onClick={() => setActiveCat('الكل')} className={`px-8 py-3 rounded-xl font-black whitespace-nowrap transition-all ${activeCat === 'الكل' ? 'bg-slate-900 text-white shadow-xl' : 'bg-white text-slate-500 hover:bg-slate-100'}`}>الكل</button>
            {categories.map((c: string) => (
              <button key={c} onClick={() => setActiveCat(c)} className={`px-8 py-3 rounded-xl font-black whitespace-nowrap transition-all ${activeCat === c ? 'bg-emerald-600 text-white shadow-xl' : 'bg-white text-slate-500 hover:bg-slate-100'}`}>{c}</button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {filtered.map((p: Product) => (
            <div key={p.id} onClick={() => addToCart(p)} className={`bg-white rounded-[1.8rem] aspect-square overflow-hidden relative group cursor-pointer border-2 border-transparent hover:border-emerald-500 transition-all hover:shadow-xl active:scale-95 shadow-sm ${p.stock <= 0 ? 'opacity-50 grayscale' : ''}`}>
              <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={p.name} />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent p-4 flex flex-col justify-end">
                <p className="text-white font-black text-xs line-clamp-1">{p.name}</p>
                <div className="flex justify-between items-end">
                   <p className="text-emerald-400 font-black text-lg">{p.price.toFixed(2)} ₪</p>
                   <p className="text-white/50 text-[8px] font-bold">مخزون: {p.stock}</p>
                </div>
              </div>
              {p.stock <= 0 && <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white font-black text-xs">نفذت الكمية</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Cart Sidebar */}
      <div className="w-full lg:w-[400px] bg-white rounded-[2.5rem] border shadow-2xl flex flex-col overflow-hidden">
        <div className="p-6 border-b flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3"><div className="bg-slate-900 p-2 rounded-xl text-white"><ShoppingCart className="w-5 h-5" /></div><h3 className="font-black text-lg">السلة</h3></div>
          <button onClick={() => setCart([])} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 p-6 space-y-4 overflow-y-auto custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 opacity-50 space-y-4">
               <ShoppingCart className="w-16 h-16" />
               <p className="font-black">السلة فارغة</p>
            </div>
          ) : cart.map((item, idx) => (
            <div key={idx} className="flex gap-4 items-center bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              <img src={item.imageUrl} className="w-12 h-12 rounded-xl object-cover" alt="" />
              <div className="flex-1 truncate"><p className="font-black text-xs">{item.name}</p><p className="text-emerald-600 font-black text-sm">{item.price} ₪</p></div>
              <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-xl border font-black text-xs">
                <button onClick={() => {
                  const q = item.quantity - 1;
                  if(q === 0) setCart(cart.filter(i=>i.id!==item.id));
                  else setCart(cart.map(i=>i.id===item.id?{...i,quantity:q}:i));
                }}><Minus className="w-3 h-3 text-slate-400" /></button>
                <span className="w-4 text-center">{item.quantity}</span>
                <button onClick={() => {
                   // فحص المخزون قبل الزيادة في السلة
                   const original = products.find(p => p.id === item.id);
                   if (original && original.stock > item.quantity) {
                     setCart(cart.map(i=>i.id===item.id?{...i,quantity:i.quantity+1}:i));
                   } else {
                     alert("لا يوجد المزيد في المخزون");
                   }
                }}><Plus className="w-3 h-3 text-slate-400" /></button>
              </div>
            </div>
          ))}
        </div>
        <div className="p-8 bg-slate-900 space-y-6">
          <div className="flex justify-between text-white font-black text-2xl"><span>الإجمالي</span><div className="text-right"><span className="text-4xl text-emerald-400">{total.toFixed(2)}</span><span className="text-xs mr-2 text-emerald-400 uppercase">₪</span></div></div>
          <div className="grid grid-cols-2 gap-4">
            <button onClick={() => checkout('cash')} disabled={cart.length === 0} className="bg-white text-slate-900 py-4 rounded-2xl font-black flex flex-col items-center gap-1 hover:bg-emerald-500 hover:text-white transition-all disabled:opacity-20 active:scale-95"><Banknote className="w-6 h-6" /> كاش</button>
            <button onClick={() => checkout('card')} disabled={cart.length === 0} className="bg-white/10 text-white py-4 rounded-2xl font-black flex flex-col items-center gap-1 hover:bg-blue-600 transition-all disabled:opacity-20 active:scale-95"><CreditCard className="w-6 h-6" /> بطاقة</button>
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt && lastTx && (
        <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-xl flex items-center justify-center p-6">
          <div className="bg-white rounded-[3rem] w-full max-w-sm p-10 space-y-8 animate-in zoom-in-95 text-center shadow-3xl">
            <CheckCircle className="w-20 h-20 text-emerald-500 mx-auto" />
            <h2 className="text-2xl font-black text-slate-900">تمت العملية بنجاح</h2>
            <div className="p-6 bg-slate-50 rounded-2xl font-black text-slate-600 text-sm leading-relaxed">
               رقم الفاتورة: #{lastTx.id}<br/>
               المبلغ: {lastTx.total.toFixed(2)} ₪<br/>
               طريقة الدفع: {lastTx.paymentMethod === 'cash' ? 'نقدي' : 'بطاقة'}
            </div>
            <div className="flex gap-4">
              <button onClick={() => window.print()} className="flex-1 bg-slate-900 text-white py-4 rounded-xl font-black flex items-center justify-center gap-2 shadow-lg"><Printer className="w-5 h-5" /> طباعة</button>
              <button onClick={() => setShowReceipt(false)} className="flex-1 bg-slate-100 py-4 rounded-xl font-black hover:bg-slate-200 transition-colors">إغلاق</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- Inventory View ---
function InventoryView({ products, setProducts, categories }: any) {
  const [modal, setModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState<any>({ name: '', price: 0, costPrice: 0, stock: 0, category: categories[0], imageUrl: '', barcode: '' });

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    fd.append('key', IMGBB_API_KEY);
    try {
      const res = await fetch('https://api.imgbb.com/1/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if(json.success) setFormData({ ...formData, imageUrl: json.data.url });
    } catch { alert("خطأ في رفع الصورة للسحابة"); }
    finally { setIsUploading(false); }
  };

  const save = () => {
    if (!formData.name || !formData.imageUrl || formData.price <= 0) return alert("يرجى إكمال جميع البيانات الأساسية");
    setProducts([...products, { ...formData, id: Date.now().toString() }]);
    setModal(false);
    setFormData({ name: '', price: 0, costPrice: 0, stock: 0, category: categories[0], imageUrl: '', barcode: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] border shadow-sm">
        <h3 className="text-xl font-black">إدارة المخزون ({products.length})</h3>
        <button onClick={() => setModal(true)} className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-black flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-900/20"><Plus className="w-5 h-5" /> إضافة صنف</button>
      </div>
      <div className="bg-white rounded-[2.5rem] border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead className="bg-slate-50 border-b">
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="p-8">المنتج</th><th className="p-8">القسم</th><th className="p-8">سعر البيع</th><th className="p-8">المخزون</th><th className="p-8">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {products.map((p: Product) => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="p-8 flex items-center gap-4">
                    <img src={p.imageUrl} className="w-14 h-14 rounded-2xl object-cover border" alt="" />
                    <div className="font-black text-slate-800">{p.name}<p className="text-[10px] text-slate-400 font-mono mt-1">{p.barcode || 'بدون باركود'}</p></div>
                  </td>
                  <td className="p-8"><span className="bg-slate-100 px-3 py-1 rounded-lg text-[10px] font-black uppercase text-slate-500">{p.category}</span></td>
                  <td className="p-8 font-black text-emerald-600 text-lg">{p.price.toFixed(2)} ₪</td>
                  <td className="p-8"><span className={`font-black px-3 py-1 rounded-lg text-[10px] ${p.stock < 10 ? 'bg-red-50 text-red-500 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>{p.stock} قطعة</span></td>
                  <td className="p-8"><button onClick={() => setProducts(products.filter((i:any)=>i.id!==p.id))} className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-5 h-5" /></button></td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr><td colSpan={5} className="p-20 text-center text-slate-300 font-black">لا توجد منتجات في المخزن</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <div className="bg-white rounded-[3rem] w-full max-w-2xl p-12 space-y-8 animate-in zoom-in-95 duration-300 overflow-y-auto max-h-[90vh] custom-scrollbar">
            <div className="flex justify-between items-center"><h3 className="text-3xl font-black text-slate-900">إضافة صنف جديد</h3><button onClick={()=>setModal(false)} className="p-2 bg-slate-100 rounded-full hover:rotate-90 transition-transform"><X className="w-6 h-6"/></button></div>
            <div className="grid grid-cols-2 gap-6">
              <div className="col-span-2 space-y-2"><label className="text-[10px] font-black text-slate-400 mr-2 uppercase">اسم المنتج</label><input className="w-full bg-slate-100 p-5 rounded-2xl font-bold border-none" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} placeholder="مثلاً: علبة حليب 1 لتر" /></div>
              <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 mr-2 uppercase">سعر البيع (₪)</label><input className="w-full bg-slate-100 p-5 rounded-2xl font-bold border-none" type="number" value={formData.price} onChange={e=>setFormData({...formData, price: parseFloat(e.target.value)})} /></div>
              <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 mr-2 uppercase">سعر التكلفة (₪)</label><input className="w-full bg-slate-100 p-5 rounded-2xl font-bold border-none" type="number" value={formData.costPrice} onChange={e=>setFormData({...formData, costPrice: parseFloat(e.target.value)})} /></div>
              <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 mr-2 uppercase">المخزون (قطعة)</label><input className="w-full bg-slate-100 p-5 rounded-2xl font-bold border-none" type="number" value={formData.stock} onChange={e=>setFormData({...formData, stock: parseInt(e.target.value)})} /></div>
              <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 mr-2 uppercase">القسم</label><select className="w-full bg-slate-100 p-5 rounded-2xl font-black border-none" value={formData.category} onChange={e=>setFormData({...formData, category: e.target.value})}>{categories.map((c:any)=><option key={c} value={c}>{c}</option>)}</select></div>
              <div className="col-span-2 space-y-2"><label className="text-[10px] font-black text-slate-400 mr-2 uppercase">الباركود</label><input className="w-full bg-slate-100 p-5 rounded-2xl font-bold border-none" value={formData.barcode} onChange={e=>setFormData({...formData, barcode: e.target.value})} placeholder="اختياري" /></div>
              <div className="col-span-2"><div className="border-4 border-dashed border-slate-100 rounded-[2.5rem] p-8 bg-slate-50 flex items-center gap-8"><div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center border overflow-hidden shadow-sm">{isUploading ? <Loader2 className="animate-spin text-emerald-600"/> : formData.imageUrl ? <img src={formData.imageUrl} className="w-full h-full object-cover" alt="" /> : <ImageIcon className="text-slate-200"/>}</div><div className="flex-1"><p className="text-sm font-bold text-slate-500 mb-4 tracking-tight leading-relaxed">ارفع صورة واضحة للمنتج ليتم تخزينها سحابياً.</p><input type="file" id="up" className="hidden" onChange={upload} /><label htmlFor="up" className="bg-slate-900 text-white px-8 py-3 rounded-xl text-sm font-black cursor-pointer hover:bg-emerald-600 transition-all shadow-lg active:scale-95">اختر صورة</label></div></div></div>
            </div>
            <button onClick={save} disabled={isUploading} className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black text-xl shadow-xl hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-20">حفظ المنتج</button>
          </div>
        </div>
      )}
    </div>
  );
}

// --- History View ---
function HistoryView({ transactions, setTransactions }: any) {
  const [selectedTx, setSelectedTx] = useState<SaleTransaction | null>(null);

  const handleExportExcel = () => {
    const data = transactions.map((t: any) => ({
      'رقم الفاتورة': t.id,
      'التاريخ': new Date(t.timestamp).toLocaleString('ar-EG'),
      'الإجمالي (₪)': t.total,
      'الربح (₪)': t.profit,
      'طريقة الدفع': t.paymentMethod === 'cash' ? 'كاش' : 'بطاقة'
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sales");
    XLSX.writeFile(wb, `UnityTrade_Sales_${new Date().toLocaleDateString()}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 p-12 rounded-[3rem] text-white flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px]"></div>
        <div className="relative z-10"><h3 className="text-3xl font-black mb-2">سجل العمليات</h3><p className="text-emerald-400 font-bold tracking-widest text-[10px] uppercase">Unity Cloud Secured Ledger</p></div>
        <div className="flex gap-4 relative z-10">
          <button onClick={handleExportExcel} className="bg-white text-slate-900 px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:scale-105 transition-all shadow-lg"><Download className="w-5 h-5" /> تصدير Excel</button>
          <button onClick={() => { if(window.confirm("تنبيه: سيتم مسح السجل بالكامل، هل أنت متأكد؟")) setTransactions([]); }} className="bg-red-500/10 text-red-400 px-8 py-4 rounded-2xl font-black border border-red-400/20 hover:bg-red-500 hover:text-white transition-all">تفريغ السجل</button>
        </div>
      </div>
      <div className="bg-white rounded-[2.5rem] border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-slate-50 border-b">
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="p-8">رقم الفاتورة</th><th className="p-8">التاريخ والوقت</th><th className="p-8">طريقة الدفع</th><th className="p-8">الإجمالي</th><th className="p-8">التفاصيل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {transactions.map((t: SaleTransaction) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-8 font-black text-slate-800">#{t.id}</td>
                  <td className="p-8"><p className="font-bold text-slate-700">{new Date(t.timestamp).toLocaleDateString('ar-EG')}</p><p className="text-[10px] text-slate-400 font-bold">{new Date(t.timestamp).toLocaleTimeString('ar-EG')}</p></td>
                  <td className="p-8"><span className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase ${t.paymentMethod === 'cash' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>{t.paymentMethod === 'cash' ? 'نقدي' : 'بطاقة'}</span></td>
                  <td className="p-8 font-black text-emerald-600 text-xl">{t.total.toFixed(2)} ₪</td>
                  <td className="p-8"><button onClick={()=>setSelectedTx(t)} className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-900 hover:text-white transition-all"><Eye className="w-5 h-5"/></button></td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr><td colSpan={5} className="p-20 text-center text-slate-300 font-black">لا توجد عمليات مسجلة حالياً</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Details Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-[110] bg-slate-900/80 backdrop-blur-xl flex items-center justify-center p-6">
           <div className="bg-white rounded-[3rem] w-full max-w-lg p-10 space-y-6 animate-in zoom-in-95 shadow-3xl">
              <div className="flex justify-between items-center border-b pb-6">
                 <h3 className="text-2xl font-black">تفاصيل الفاتورة #{selectedTx.id}</h3>
                 <button onClick={()=>setSelectedTx(null)} className="p-2 bg-slate-100 rounded-full"><X className="w-5 h-5"/></button>
              </div>
              <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                 {selectedTx.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                       <div className="flex gap-4 items-center">
                          <img src={item.imageUrl} className="w-10 h-10 rounded-lg object-cover" alt="" />
                          <div><p className="font-black text-xs">{item.name}</p><p className="text-[10px] text-slate-400">كمية: {item.quantity}</p></div>
                       </div>
                       <p className="font-black text-emerald-600">{(item.price * item.quantity).toFixed(2)} ₪</p>
                    </div>
                 ))}
              </div>
              <div className="pt-6 border-t flex justify-between items-center">
                 <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">الإجمالي النهائي</p>
                 <p className="text-3xl font-black text-emerald-600">{selectedTx.total.toFixed(2)} ₪</p>
              </div>
              <button onClick={()=>window.print()} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black flex items-center justify-center gap-3 active:scale-95 transition-all"><Printer className="w-5 h-5"/> طباعة الفاتورة</button>
           </div>
        </div>
      )}
    </div>
  );
}
