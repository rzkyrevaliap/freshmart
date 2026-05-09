/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingBasket, 
  ShoppingCart, 
  ReceiptText, 
  CheckCircle2, 
  XCircle, 
  Plus, 
  Minus, 
  Trash2, 
  Store,
  ChevronRight,
  TestTube2,
  Check,
  AlertCircle,
  Search,
  Filter,
  Edit2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Barang, Transaksi } from './models';

// Sample Data
const KATALOG_AWAL: Barang[] = [
  new Barang('b1', 'Beras Premium 5kg', 75000, 'Pokok', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=200', 'Beras kualitas super, putih, bersih, dan pulen saat dimasak.'),
  new Barang('b2', 'Minyak Goreng 2L', 34000, 'Cairan', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=200', 'Minyak kelapa sawit murni dengan penyaringan dua kali.'),
  new Barang('b3', 'Telur Ayam 1kg', 28000, 'Protein', 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&q=80&w=200', 'Telur ayam negeri segar langsung dari peternakan.'),
  new Barang('b4', 'Gula Pasir 1kg', 16000, 'Pokok', 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&q=80&w=200', 'Gula tebu murni, butiran kristal putih dan manis alami.'),
  new Barang('b5', 'Indomie Goreng (Pack)', 15000, 'Instan', 'https://images.unsplash.com/photo-1612927335773-97fb44444bc0?auto=format&fit=crop&q=80&w=200', 'Mie instan favorit sejuta umat, isi 5 bungkus per pack.'),
  new Barang('b6', 'Susu UHT 1L', 19000, 'Minuman', 'https://images.unsplash.com/photo-1563636619-e9108b4ef1fd?auto=format&fit=crop&q=80&w=200', 'Susu cair segar berkualitas tinggi dengan kalsium alami.'),
];

export default function App() {
  const [katalog, setKatalog] = useState<Barang[]>(KATALOG_AWAL);
  const [cart, setCart] = useState<{ id: string; jumlah: number }[]>([]);
  const [activeTab, setActiveTab] = useState<'katalog' | 'transaksi' | 'test' | 'input' | 'detail'>('katalog');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<any>(null);
  const [selectedProduct, setSelectedProduct] = useState<Barang | null>(null);
  const [detailQty, setDetailQty] = useState(1);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  // Form State for new/edit item
  const [editingItem, setEditingItem] = useState<Barang | null>(null);
  const [newItem, setNewItem] = useState({
    nama: '',
    harga: '',
    kategori: 'Pokok',
    gambar: '',
    deskripsi: ''
  });

  const categories = ['Semua', 'Pokok', 'Protein', 'Sayuran', 'Bumbu', 'Minuman', 'Instan'];

  // --- Core Functions for Requirements ---

  const handleOpenDetail = (barang: Barang) => {
    setSelectedProduct(barang);
    setDetailQty(1);
    setActiveTab('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddKatalog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.nama || !newItem.harga) return;
    
    try {
      const hargaNum = parseInt(newItem.harga);
      const gambarDefault = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200';
      
      if (editingItem) {
        // Edit Mode
        setKatalog((prev: any) => prev.map((item: any) => 
          item.id === editingItem.id 
            ? new Barang(item.id, newItem.nama, hargaNum, newItem.kategori, newItem.gambar || item.gambar, newItem.deskripsi)
            : item
        ));
        setEditingItem(null);
      } else {
        // Add Mode
        const id = `b-${Date.now()}`;
        const barangBaru = new Barang(
          id, 
          newItem.nama, 
          hargaNum, 
          newItem.kategori, 
          newItem.gambar || gambarDefault,
          newItem.deskripsi
        );
        setKatalog(prev => [...prev, barangBaru]);
      }
      
      setNewItem({ nama: '', harga: '', kategori: 'Pokok', gambar: '', deskripsi: '' });
      setActiveTab('katalog');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const startEdit = (barang: Barang) => {
    setEditingItem(barang);
    setNewItem({
      nama: barang.nama,
      harga: barang.harga.toString(),
      kategori: barang.kategori,
      gambar: barang.gambar || '',
      deskripsi: barang.deskripsi || ''
    });
    setActiveTab('input');
  };

  const deleteItem = (id: string) => {
    if (confirm('Hapus barang ini dari katalog?')) {
      setKatalog(prev => prev.filter((item: any) => item.id !== id));
      setCart(prev => prev.filter((item: any) => item.id !== id));
    }
  };

  // Requirement: Hitung total
  const calculateTotal = (items: { id: string; jumlah: number }[]) => {
    const rawTransaction = new Transaksi();
    items.forEach(item => {
      const g = katalog.find(b => b.id === item.id);
      if (g) rawTransaction.tambahBarang(g, item.jumlah);
    });
    return rawTransaction.hitungTotal();
  };

  // Requirement: Tampilkan struk
  const processCheckout = () => {
    if (cart.length === 0) return;
    
    const transaction = new Transaksi();
    cart.forEach(item => {
      const g = katalog.find(b => b.id === item.id);
      if (g) transaction.tambahBarang(g, item.jumlah);
    });
    
    setLastTransaction(transaction.tampilkanStruk());
    setShowReceipt(true);
    setCart([]);
  };

  // --- Test Logic ---
  const [testResults, setTestResults] = useState<{
    totalCalculation: 'PASS' | 'FAIL' | null;
    itemInput: 'PASS' | 'FAIL' | null;
    integration: 'PASS' | 'FAIL' | null;
  }>({
    totalCalculation: null,
    itemInput: null,
    integration: null
  });

  const runAllTests = () => {
    // 1. Test Perhitungan Total Belanja
    try {
      const t = new Transaksi();
      const b1 = new Barang('test1', 'Test 1', 10000, 'Test');
      const b2 = new Barang('test2', 'Test 2', 5000, 'Test');
      t.tambahBarang(b1, 2); // 20000
      t.tambahBarang(b2, 1); // 5000
      const total = t.hitungTotal();
      setTestResults(prev => ({ ...prev, totalCalculation: total === 25000 ? 'PASS' : 'FAIL' }));
    } catch {
      setTestResults(prev => ({ ...prev, totalCalculation: 'FAIL' }));
    }

    // 2. Test Input Barang
    try {
      const t = new Transaksi();
      const b = new Barang('test3', 'Test 3', 5000, 'Test');
      t.tambahBarang(b, 1);
      const items = t.getItems();
      const isInputOk = items.length === 1 && items[0].barang.id === 'test3' && items[0].jumlah === 1;
      
      // Negative check
      let negativeFailed = false;
      try { t.tambahBarang(b, -1); negativeFailed = true; } catch {}
      try { new Barang('neg', 'Neg', -5000, 'Test'); negativeFailed = true; } catch {}

      setTestResults(prev => ({ ...prev, itemInput: (isInputOk && !negativeFailed) ? 'PASS' : 'FAIL' }));
    } catch {
      setTestResults(prev => ({ ...prev, itemInput: 'FAIL' }));
    }

    // 3. Integration Test
    try {
      const t = new Transaksi();
      const b = new Barang('i1', 'Integ', 10000, 'Test');
      t.tambahBarang(b, 3);
      const total = t.hitungTotal();
      const struk = t.tampilkanStruk();
      const isOk = total === 30000 && struk.items.length === 1 && struk.total === 30000;
      setTestResults(prev => ({ ...prev, integration: isOk ? 'PASS' : 'FAIL' }));
    } catch {
      setTestResults(prev => ({ ...prev, integration: 'FAIL' }));
    }
  };

  useEffect(() => {
    runAllTests();
  }, []);

  // --- UI Helpers ---

  const addToCart = (id: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === id);
      if (existing) return prev.map(i => i.id === id ? { ...i, jumlah: i.jumlah + 1 } : i);
      return [...prev, { id, jumlah: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === id);
      if (existing && existing.jumlah > 1) return prev.map(i => i.id === id ? { ...i, jumlah: i.jumlah - 1 } : i);
      return prev.filter(i => i.id !== id);
    });
  };

  const filteredKatalog = useMemo(() => {
    return katalog.filter(item => {
      const matchesSearch = item.nama.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'Semua' || item.kategori === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [katalog, searchTerm, selectedCategory]);

  const totalBelanja = useMemo(() => calculateTotal(cart), [cart]);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-600 p-2 rounded-lg text-white">
              <Store size={24} />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">FreshMart</h1>
              <p className="text-xs text-neutral-500">Toko Bahan Makanan Terpercaya</p>
            </div>
          </div>
          
          <nav className="flex gap-1 bg-neutral-100 p-1 rounded-full">

  <button
    onClick={() => setActiveTab('katalog')}
    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
      activeTab === 'katalog'
        ? 'bg-white shadow-sm text-emerald-700'
        : 'text-neutral-500 hover:text-neutral-700'
    }`}
  >
    Katalog
  </button>

  <button
    onClick={() => setActiveTab('input')}
    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
      activeTab === 'input'
        ? 'bg-white shadow-sm text-emerald-700'
        : 'text-neutral-500 hover:text-neutral-700'
    }`}
  >
    Tambah Barang
  </button>

  <button
    onClick={() => setActiveTab('test')}
    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
      activeTab === 'test'
        ? 'bg-white shadow-sm text-emerald-700'
        : 'text-neutral-500 hover:text-neutral-700'
    }`}
  >
    System Test
  </button>

</nav>
            

          <button 
            onClick={() => setActiveTab('transaksi')}
            className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full font-semibold text-sm hover:bg-emerald-100 transition-colors relative"
          >
            <ShoppingCart size={18} />
            Keranjang
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                {cart.reduce((a, b) => a + b.jumlah, 0)}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'katalog' && (
            <motion.div 
              key="katalog"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-4">
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold text-neutral-800">Cari Bahan Makanan</h2>
                  <p className="text-neutral-500">Pilih bahan segar berkualitas untuk kebutuhan anda.</p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                    <input 
                      type="text" 
                      placeholder="Cari nama barang..."
                      className="pl-10 pr-4 py-2 bg-white border border-neutral-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all w-full sm:w-64"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Category Filter */}
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all border ${
                      selectedCategory === cat 
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/20' 
                        : 'bg-white border-neutral-200 text-neutral-600 hover:border-emerald-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {filteredKatalog.length > 0 ? (
                  filteredKatalog.map((barang) => (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={{ y: -8 }}
                      key={barang.id} 
                      onClick={() => handleOpenDetail(barang)}
                      className="bg-white rounded-[2rem] overflow-hidden border border-neutral-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.1)] transition-all duration-500 group flex flex-col h-full cursor-pointer"
                    >
                      <div className="h-48 overflow-hidden relative">
                        <img 
                          src={barang.gambar} 
                          alt={barang.nama} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-emerald-700 shadow-sm">
                          {barang.kategori}
                        </div>
                        
                        {/* Admin Actions Overlay */}
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                          <button 
                            onClick={(e) => { e.stopPropagation(); startEdit(barang); }}
                            className="p-3 bg-white rounded-full text-blue-600 hover:bg-blue-50 shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 backdrop-blur-sm"
                            title="Edit Barang"
                          >
                            <Edit2 size={20} />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); deleteItem(barang.id); }}
                            className="p-3 bg-white rounded-full text-rose-600 hover:bg-rose-50 shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-75 backdrop-blur-sm"
                            title="Hapus Barang"
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>
                      </div>

                      <div className="p-6 flex flex-col flex-1">
                        <div className="flex-1 mb-4">
                          <h3 className="font-extrabold text-neutral-800 text-lg mb-2 leading-tight group-hover:text-emerald-700 transition-colors">
                            {barang.nama}
                          </h3>
                          <p className="text-neutral-500 text-sm leading-relaxed line-clamp-2 h-10">
                            {barang.deskripsi || 'Bahan makanan segar pilihan berkualitas tinggi untuk keluarga.'}
                          </p>
                        </div>
                        
                        <div className="pt-4 border-t border-neutral-50 flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-tighter">Harga Satuan</span>
                            <span className="text-emerald-700 font-black text-xl tracking-tight">
                              Rp {barang.harga.toLocaleString('id-ID')}
                            </span>
                          </div>
                          
                          <motion.button 
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => { e.stopPropagation(); addToCart(barang.id); }}
                            className="p-3 bg-emerald-600 text-white rounded-2xl hover:bg-neutral-900 shadow-md shadow-emerald-600/20 transition-all group/btn"
                          >
                            <Plus size={24} className="group-hover/btn:rotate-90 transition-transform duration-300" />
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center space-y-4">
                    <div className="bg-neutral-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-neutral-400">
                      <Search size={32} />
                    </div>
                    <p className="text-neutral-500 font-medium">Tidak ada barang yang sesuai pencarian.</p>
                    <button 
                      onClick={() => { setSearchTerm(''); setSelectedCategory('Semua'); }}
                      className="text-emerald-600 font-bold hover:underline"
                    >
                      Reset Filter
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'input' && (
            <motion.div 
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-xl mx-auto"
            >
              <div className="bg-white rounded-3xl border border-neutral-200 shadow-xl overflow-hidden">
                <div className="p-8 border-b border-neutral-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">{editingItem ? 'Edit Detail Barang' : 'Tambah Stok Baru'}</h2>
                    <p className="text-neutral-500">
                      {editingItem ? `Mengubah data untuk: ${editingItem.nama}` : 'Masukkan detail bahan makanan ke dalam katalog.'}
                    </p>
                  </div>
                  {editingItem && (
                    <button 
                      onClick={() => {
                        setEditingItem(null);
                        setNewItem({ nama: '', harga: '', kategori: 'Pokok', gambar: '', deskripsi: '' });
                      }}
                      className="p-2 hover:bg-neutral-100 rounded-full text-neutral-400"
                    >
                      <X size={24} />
                    </button>
                  )}
                </div>
                
                <form onSubmit={handleAddKatalog} className="p-8 space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-neutral-700">Nama Bahan</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Contoh: Bawang Merah 500g"
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                      value={newItem.nama}
                      onChange={(e) => setNewItem({ ...newItem, nama: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-neutral-700">Harga (Rp)</label>
                      <input 
                        type="number" 
                        required
                        min="0"
                        placeholder="Harga satuan"
                        className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                        value={newItem.harga}
                        onChange={(e) => setNewItem({ ...newItem, harga: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-neutral-700">Kategori</label>
                      <select 
                        className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-white"
                        value={newItem.kategori}
                        onChange={(e) => setNewItem({ ...newItem, kategori: e.target.value })}
                      >
                        <option>Pokok</option>
                        <option>Protein</option>
                        <option>Sayuran</option>
                        <option>Bumbu</option>
                        <option>Minuman</option>
                        <option>Instan</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-neutral-700">Foto Barang (.jpg / .png)</label>
                    <div className="relative group">
                      <input 
                        type="file" 
                        accept="image/png, image/jpeg, image/jpg"
                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                             const reader = new FileReader();
                             reader.onloadend = () => {
                               setNewItem({ ...newItem, gambar: reader.result as string });
                             };
                             reader.readAsDataURL(file);
                          }
                        }}
                      />
                      <div className="w-full px-4 py-3 rounded-xl border border-dashed border-neutral-300 group-hover:border-emerald-500 bg-neutral-50 text-neutral-500 flex items-center justify-center gap-2 transition-all">
                        {newItem.gambar ? (
                          <div className="flex items-center gap-3">
                            <img src={newItem.gambar} className="w-8 h-8 rounded object-cover" alt="Preview" />
                            <span className="text-xs font-medium text-emerald-600">Foto berhasil dipilih</span>
                          </div>
                        ) : (
                          <>
                            <Plus size={18} />
                            <span className="text-sm">Klik atau seret file gambar ke sini</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-neutral-700">Deskripsi Singkat</label>
                    <textarea 
                      rows={3}
                      placeholder="Jelaskan kualitas atau detail barang anda..."
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
                      value={newItem.deskripsi}
                      onChange={(e) => setNewItem({ ...newItem, deskripsi: e.target.value })}
                    />
                  </div>

                  <button 
                    type="submit"
                    className={`w-full text-white py-4 rounded-2xl font-black text-lg transition-all shadow-lg active:scale-[0.98] mt-4 ${
                      editingItem ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20' : 'bg-neutral-900 hover:bg-emerald-600 shadow-neutral-900/20'
                    }`}
                  >
                    {editingItem ? 'Simpan Perubahan' : 'Simpan ke Katalog'}
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {activeTab === 'transaksi' && (
            <motion.div 
              key="transaksi"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <div className="bg-white rounded-3xl border border-neutral-200 shadow-xl overflow-hidden">
                <div className="p-8 border-b border-neutral-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Ringkasan Pesanan</h2>
                    <p className="text-neutral-500">Konfirmasi belanjaan anda sebelum checkout.</p>
                  </div>
                  <ShoppingBasket className="text-neutral-300" size={32} />
                </div>
                
                <div className="p-8 space-y-6">
                  {cart.length === 0 ? (
                    <div className="text-center py-12 flex flex-col items-center gap-4">
                      <div className="bg-neutral-100 p-6 rounded-full text-neutral-400">
                        <ShoppingBasket size={48} />
                      </div>
                      <p className="text-neutral-500 font-medium italic">Keranjang belanja anda masih kosong.</p>
                      <button 
                        onClick={() => setActiveTab('katalog')}
                        className="text-emerald-600 font-bold flex items-center gap-2 hover:underline"
                      >
                        Mulai Belanja <ChevronRight size={18} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-4">
                        {cart.map(item => {
                          const g = katalog.find(b => b.id === item.id);
                          if (!g) return null;
                          return (
                            <div key={item.id} className="flex items-center gap-4 py-2">
                              <img src={g.gambar} alt={g.nama} className="w-16 h-16 rounded-xl object-cover border border-neutral-100" />
                              <div className="flex-1">
                                <h4 className="font-bold text-neutral-800 text-ellipsis overflow-hidden line-clamp-1">{g.nama}</h4>
                                <p className="text-sm text-neutral-500">Rp {g.harga.toLocaleString('id-ID')}</p>
                              </div>
                              <div className="flex items-center gap-3 bg-neutral-50 p-1 rounded-lg border border-neutral-200">
                                <button onClick={() => removeFromCart(g.id)} className="p-1 hover:bg-white hover:shadow-sm rounded transition-all text-neutral-500">
                                  <Minus size={14} />
                                </button>
                                <span className="font-bold w-4 text-center text-sm">{item.jumlah}</span>
                                <button onClick={() => addToCart(g.id)} className="p-1 hover:bg-white hover:shadow-sm rounded transition-all text-neutral-500">
                                  <Plus size={14} />
                                </button>
                              </div>
                              <div className="text-right min-w-[100px]">
                                <p className="font-bold text-neutral-900 leading-none">Rp {(item.jumlah * g.harga).toLocaleString('id-ID')}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="pt-6 border-t border-neutral-100 space-y-3">
                        <div className="flex justify-between text-neutral-500">
                          <span>Subtotal</span>
                          <span>Rp {totalBelanja.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex justify-between text-neutral-500">
                          <span>Biaya Layanan</span>
                          <span>Gratis</span>
                        </div>
                        <div className="flex justify-between text-xl font-black text-neutral-900 pt-3 border-t border-neutral-100 border-dashed">
                          <span>TOTAL</span>
                          <span className="text-emerald-700">Rp {totalBelanja.toLocaleString('id-ID')}</span>
                        </div>
                      </div>

                      <button 
                        onClick={processCheckout}
                        className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 active:scale-[0.98]"
                      >
                        Checkout & Cetak Struk
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'detail' && selectedProduct && (
            <motion.div 
              key="detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-4xl mx-auto"
            >
              <button 
                onClick={() => setActiveTab('katalog')}
                className="flex items-center gap-2 text-neutral-500 font-bold mb-6 hover:text-emerald-600 transition-colors group"
              >
                <div className="bg-white p-2 rounded-full border border-neutral-200 group-hover:border-emerald-200 shadow-sm">
                  <ChevronRight size={20} className="rotate-180" />
                </div>
                Kembali ke Katalog
              </button>

              <div className="bg-white rounded-[2.5rem] border border-neutral-200 shadow-xl overflow-hidden flex flex-col md:flex-row min-h-[500px]">
                {/* Image Section */}
                <div className="md:w-1/2 relative bg-neutral-50 border-r border-neutral-100">
                  <img 
                    src={selectedProduct.gambar} 
                    alt={selectedProduct.nama} 
                    className="w-full h-full object-cover min-h-[300px]"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-6 left-6">
                    <span className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest text-emerald-700 shadow-lg">
                      {selectedProduct.kategori}
                    </span>
                  </div>
                </div>

                {/* Info Section */}
                <div className="md:w-1/2 p-10 flex flex-col">
                  <div className="flex-1">
                    <h2 className="text-4xl font-black text-neutral-900 mb-4 leading-tight">
                      {selectedProduct.nama}
                    </h2>
                    <p className="text-emerald-700 font-black text-3xl mb-8 flex items-baseline gap-2">
                       Rp {selectedProduct.harga.toLocaleString('id-ID')}
                       <span className="text-neutral-400 text-sm font-bold lowercase tracking-normal">/ pcs</span>
                    </p>
                    
                    <div className="space-y-6">
                      <section>
                        <h4 className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-3 border-b border-neutral-100 pb-2">Informasi Produk</h4>
                        <p className="text-neutral-600 leading-relaxed text-lg">
                          {selectedProduct.deskripsi || 'Bahan makanan berkualitas tinggi yang dipilih secara teliti untuk menjamin kesegaran dan rasa terbaik bagi dapur anda.'}
                        </p>
                      </section>
                      
                      <section className="bg-neutral-50 rounded-3xl p-6 border border-neutral-100">
                        <h4 className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-4">Pengaturan Jumlah</h4>
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-4 bg-white border border-neutral-200 rounded-2xl p-2 shadow-sm">
                            <button 
                              onClick={() => setDetailQty(Math.max(1, detailQty - 1))}
                              className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-neutral-50 text-neutral-600 transition-colors"
                            >
                              <Minus size={20} />
                            </button>
                            <span className="text-xl font-black w-8 text-center text-neutral-900">{detailQty}</span>
                            <button 
                              onClick={() => setDetailQty(detailQty + 1)}
                              className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-neutral-50 text-neutral-600 transition-colors"
                            >
                              <Plus size={20} />
                            </button>
                          </div>
                          <div className="flex-1 text-right">
                             <p className="text-[10px] font-bold text-neutral-400 uppercase">Estimasi Subtotal</p>
                             <p className="text-xl font-black text-neutral-900">
                               Rp {(selectedProduct.harga * detailQty).toLocaleString('id-ID')}
                             </p>
                          </div>
                        </div>
                      </section>
                    </div>
                  </div>

                  <div className="mt-10">
                    <motion.button 
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setCart(prev => {
                          const existing = prev.find(i => i.id === selectedProduct.id);
                          if (existing) return prev.map(i => i.id === selectedProduct.id ? { ...i, jumlah: i.jumlah + detailQty } : i);
                          return [...prev, { id: selectedProduct.id, jumlah: detailQty }];
                        });
                        setActiveTab('transaksi');
                      }}
                      className="w-full bg-emerald-600 text-white py-5 rounded-[1.5rem] font-black text-xl hover:bg-neutral-900 shadow-xl shadow-emerald-600/20 transition-all flex items-center justify-center gap-3 group"
                    >
                      <ShoppingCart size={24} className="group-hover:scale-110 transition-transform" />
                      Tambah Ke Keranjang
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'test' && (
            <motion.div 
              key="test"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="bg-white rounded-3xl border border-neutral-200 shadow-xl overflow-hidden p-8">
                <div className="flex items-center gap-4 mb-8">
                  <div className="bg-amber-100 p-3 rounded-2xl text-amber-600">
                    <TestTube2 size={32} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">System Validation</h2>
                    <p className="text-neutral-500">Verifikasi kelayakan logika bisnis aplikasi.</p>
                  </div>
                  <button 
                    onClick={runAllTests}
                    className="ml-auto bg-neutral-900 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-neutral-800"
                  >
                    Run Tests
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Unit Test 1 */}
                  <div className="flex items-center justify-between p-5 bg-neutral-50 rounded-2xl border border-neutral-200 transition-all">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${testResults.totalCalculation === 'PASS' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                        {testResults.totalCalculation === 'PASS' ? <Check size={20} /> : <XCircle size={20} />}
                      </div>
                      <div>
                        <h4 className="font-bold text-neutral-800">Unit Test Total Belanja</h4>
                        <p className="text-xs text-neutral-500">Memeriksa akurasi aritmatika kalkulasi harga.</p>
                      </div>
                    </div>
                    <span className={`px-4 py-1 rounded-full text-xs font-black tracking-widest ${testResults.totalCalculation === 'PASS' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                      {testResults.totalCalculation || 'PENDING'}
                    </span>
                  </div>

                  {/* Unit Test 2 */}
                  <div className="flex items-center justify-between p-5 bg-neutral-50 rounded-2xl border border-neutral-200 transition-all">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${testResults.itemInput === 'PASS' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                        {testResults.itemInput === 'PASS' ? <Check size={20} /> : <XCircle size={20} />}
                      </div>
                      <div>
                        <h4 className="font-bold text-neutral-800">Unit Test Input Barang</h4>
                        <p className="text-xs text-neutral-500">Validasi input data barang (No Negative values).</p>
                      </div>
                    </div>
                    <span className={`px-4 py-1 rounded-full text-xs font-black tracking-widest ${testResults.itemInput === 'PASS' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                      {testResults.itemInput || 'PENDING'}
                    </span>
                  </div>

                  {/* Integration Test */}
                  <div className="flex items-center justify-between p-5 bg-emerald-50 rounded-2xl border border-emerald-200 transition-all shadow-sm shadow-emerald-100">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${testResults.integration === 'PASS' ? 'bg-emerald-200 text-emerald-700' : 'bg-rose-100 text-rose-600'}`}>
                        {testResults.integration === 'PASS' ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                      </div>
                      <div>
                        <h4 className="font-bold text-emerald-900">Integration Test Toko</h4>
                        <p className="text-xs text-emerald-600">Simulasi Alur: Input → Transaksi → Total → Struk.</p>
                      </div>
                    </div>
                    <span className={`px-4 py-1 rounded-full text-xs font-black tracking-widest ${testResults.integration === 'PASS' ? 'bg-emerald-600 text-white' : 'bg-rose-500 text-white'}`}>
                      {testResults.integration || 'PENDING'}
                    </span>
                  </div>
                </div>

                <div className="mt-8 p-4 bg-blue-50 border border-blue-100 rounded-2xl flex gap-3 items-start">
                  <AlertCircle className="text-blue-500 flex-shrink-0" size={20} />
                  <p className="text-sm text-blue-700">
                    <strong>Catatan:</strong> Semua pengujian dilakukan secara otomatis menggunakan instance dari Class <code>Transaksi</code> dan <code>Barang</code> sesuai spesifikasi studi kasus.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* MODAL: Struk Belanja */}
      <AnimatePresence>
        {showReceipt && lastTransaction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReceipt(false)}
              className="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-[32px] overflow-hidden shadow-2xl"
            >
              <div className="bg-emerald-600 p-8 text-white text-center">
                <ReceiptText size={48} className="mx-auto mb-4" />
                <h3 className="text-2xl font-black uppercase tracking-widest">FreshMart</h3>
                <p className="text-emerald-100 text-sm">Terima kasih atas kunjungan anda!</p>
              </div>
              
              <div className="p-8 space-y-6 font-mono text-sm uppercase">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">ID:</span>
                    <span className="font-bold">{lastTransaction.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">TGL:</span>
                    <span className="font-bold">{lastTransaction.tanggal.toLocaleDateString()} {lastTransaction.tanggal.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                <div className="border-t border-neutral-200 border-dashed pt-4 space-y-3">
                  {lastTransaction.items.map((item: any, idx: number) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between font-bold text-neutral-800">
                        <span>{item.nama}</span>
                        <span>Rp {item.subtotal.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between text-xs text-neutral-500">
                        <span>{item.jumlah} x {item.harga.toLocaleString('id-ID')}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t-2 border-neutral-400 pt-4 space-y-2">
                  <div className="flex justify-between text-lg font-black text-neutral-900">
                    <span>TOTAL</span>
                    <span>Rp {lastTransaction.total.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                <div className="text-center pt-6 text-[10px] text-neutral-400 italic">
                  Simpan struk ini sebagai bukti pembayaran yang sah.
                </div>
              </div>

              <div className="p-6 pt-0">
                <button 
                  onClick={() => setShowReceipt(false)}
                  className="w-full bg-neutral-100 text-neutral-600 py-3 rounded-2xl font-bold hover:bg-neutral-200 transition-all"
                >
                  Tutup Struk
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
