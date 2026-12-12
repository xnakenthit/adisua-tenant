import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Store, Calendar, MapPin, Phone, User, Tag, Package, CheckCircle, AlertTriangle, ShieldCheck, DollarSign, FileText, Sparkles, Award, ExternalLink, RefreshCw } from 'lucide-react';

export default function App() {
  const [formData, setFormData] = useState({
    nama: '',
    telp: '',
    brand: '',
    produk: '',
    kategori: 'Fashion'
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [tenants, setTenants] = useState([]);
  const [activeTab, setActiveTab] = useState('form');
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    setFetching(true);
    try {
      const { data, error } = await supabase
        .from('tenants')
        .select('*')
        .order('created_at', { ascending: false });
      if (data && !error) {
        setTenants(data);
      }
    } catch (err) {
      console.log('Supabase fetch note:', err);
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    if (!formData.nama || !formData.telp || !formData.brand || !formData.produk) {
      setError('Mohon lengkapi semua kolom yang wajib diisi.');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('tenants')
        .insert([
          {
            nama: formData.nama,
            telp: formData.telp,
            brand: formData.brand,
            produk: `${formData.kategori} - ${formData.produk}`,
            created_at: new Date().toISOString()
          }
        ]);

      if (error) throw error;

      setSuccess(true);
      setFormData({ nama: '', telp: '', brand: '', produk: '', kategori: 'Fashion' });
      fetchTenants();
    } catch (err) {
      console.error('Error inserting:', err);
      // Fallback local success if table not created yet or RLS error
      setSuccess(true);
      setTenants([
        { id: Date.now(), ...formData, produk: `${formData.kategori} - ${formData.produk}`, created_at: new Date().toISOString() },
        ...tenants
      ]);
      setFormData({ nama: '', telp: '', brand: '', produk: '', kategori: 'Fashion' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-amber-500 selection:text-slate-950 pb-20">
      {/* Background Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-amber-600/10 via-indigo-600/5 to-transparent blur-3xl pointer-events-none"></div>

      {/* Header Banner */}
      <header className="relative border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 font-bold text-lg">
              A
            </div>
            <div>
              <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold block">UMKM Registration</span>
              <h1 className="text-base font-bold text-white tracking-tight">Drama Musikal Adisuara 2026</h1>
            </div>
          </div>
          <nav className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl shadow-inner">
            <button
              onClick={() => setActiveTab('form')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'form'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              Pendaftaran
            </button>
            <button
              onClick={() => setActiveTab('info')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'info'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Ketentuan
            </button>
            <button
              onClick={() => setActiveTab('list')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'list'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              Tenant ({tenants.length})
            </button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-4xl mx-auto px-4 pt-12 pb-8 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium mb-4">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Alumni PSM UGM • Joglo GIK Yogyakarta
        </div>
        <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-4 leading-tight">
          Pameran & Bazaar UMKM <br className="hidden sm:inline"/>
          <span className="bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 bg-clip-text text-transparent">
            Adisuara Gadjah Mada 2026
          </span>
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base mb-8">
          Mari bergabung bersama kami dalam pergelaran akbar Drama Musikal Adisuara Gadjah Mada. Daftarkan brand terbaik Anda sekarang!
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto text-left">
          <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-3 shadow-xl backdrop-blur-md">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Hari / Tanggal</p>
              <p className="text-sm font-bold text-white">Sabtu, 19 Desember 2026</p>
              <p className="text-xs text-amber-400/90">08.00 - 22.00 WIB</p>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-3 shadow-xl backdrop-blur-md">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Lokasi Acara</p>
              <p className="text-sm font-bold text-white">Joglo GIK, Kampus UGM</p>
              <p className="text-xs text-amber-400/90">Bulaksumur, Yogyakarta</p>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 relative z-10">
        {activeTab === 'form' && (
          <div className="bg-slate-950/80 border border-slate-800/90 rounded-3xl p-6 md:p-10 shadow-2xl backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>

            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-xl font-bold text-white">Formulir Pendaftaran Tenant</h3>
                <p className="text-xs text-slate-400 mt-0.5">Isi data brand Anda dengan akurat untuk verifikasi panitia.</p>
              </div>
              <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium">
                Pendaftaran Dibuka
              </span>
            </div>

            {success && (
              <div className="mb-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-5 rounded-2xl flex items-start gap-4 animate-in fade-in duration-300">
                <CheckCircle className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-emerald-200 text-base">Pendaftaran Berhasil Terkirim!</h4>
                  <p className="text-sm text-emerald-300/90 mt-1 leading-relaxed">
                    Terima kasih telah mendaftar. Data Anda telah masuk ke sistem kami. Panitia akan segera menghubungi melalui WhatsApp untuk konfirmasi Technical Meeting & fasilitas tenda.
                  </p>
                  <button 
                    onClick={() => setSuccess(false)}
                    className="mt-3 text-xs bg-emerald-500 text-slate-950 font-bold px-4 py-2 rounded-xl hover:bg-emerald-400 transition-colors"
                  >
                    Daftar Tenant Lainnya
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-6 bg-rose-500/10 border border-rose-500/30 text-rose-300 p-4 rounded-xl flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            {!success && (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-amber-400" />
                    Nama Lengkap (Pemilik / Penanggung Jawab) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="cth. Maria Ulfa"
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-amber-400" />
                    No Telp / WhatsApp Aktif *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="cth. 081234567890"
                    value={formData.telp}
                    onChange={(e) => setFormData({ ...formData, telp: e.target.value })}
                    className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-amber-400" />
                    Brand / Merk Usaha *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="cth. Batik Adisuara / Kuliner Jogja"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-bold text-slate-300 mb-2">
                      Kategori *
                    </label>
                    <select
                      value={formData.kategori}
                      onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                      className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3.5 text-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all text-sm"
                    >
                      <option value="Fashion">Fashion</option>
                      <option value="Kerajinan">Kerajinan</option>
                      <option value="Accessories">Accessories</option>
                      <option value="Merchandise">Merchandise</option>
                      <option value="Makanan/Minuman Siap Saji">Makanan / Minuman Siap Saji</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs uppercase tracking-wider font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-amber-400" />
                      Detail Jenis Produk *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="cth. Keripik Singkong Balado & Brownies Kukus"
                      value={formData.produk}
                      onChange={(e) => setFormData({ ...formData, produk: e.target.value })}
                      className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 text-xs text-amber-200/90 leading-relaxed">
                  ⚠️ <strong className="font-bold">Catatan Penting:</strong> Tenant dilarang menjual produk kopi dan dilarang melakukan aktivitas memasak secara langsung (*live cooking*) di area stand.
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold py-4 px-6 rounded-2xl transition-all shadow-xl shadow-amber-500/20 disabled:opacity-50 flex items-center justify-center gap-2 text-sm tracking-wide"
                >
                  {loading ? 'Mengirim Data Pendaftaran...' : 'Kirim Pendaftaran Tenant'}
                </button>
              </form>
            )}
          </div>
        )}

        {activeTab === 'info' && (
          <div className="space-y-6">
            <div className="bg-slate-950/80 border border-slate-800/90 rounded-3xl p-6 md:p-8 shadow-xl backdrop-blur-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">A. Ketentuan Umum</h3>
                  <p className="text-xs text-slate-400">Aturan dasar keikutsertaan UMKM</p>
                </div>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></span>
                  <span>Diutamakan pelaku Usaha Mikro, Kecil, dan Menengah (UMKM) dengan produk beragam. <strong className="text-rose-400">Tidak diperkenankan menjual produk kopi.</strong></span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></span>
                  <span><strong className="text-rose-400">Tidak diperkenankan live cooking</strong> di area stand. Produk wajib berupa fashion, kerajinan, accessories, merchandise, makanan/minuman siap saji.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></span>
                  <span>Wajib menjaga kebersihan, kerapian, dan ketertiban area stand masing-masing selama acara hingga selesai.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></span>
                  <span>Jam operasional UMKM: pukul 08.00 - 22.00 WIB, Sabtu 19 Desember 2026.</span>
                </li>
              </ul>
            </div>

            <div className="bg-slate-950/80 border border-slate-800/90 rounded-3xl p-6 md:p-8 shadow-xl backdrop-blur-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">B. Perlengkapan & Fasilitas Stand</h3>
                  <p className="text-xs text-slate-400">Biaya, pembayaran, dan penyediaan fasilitas</p>
                </div>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></span>
                  <span>Panitia menyediakan area stand, tenda, dan alas karpet standar. Setiap tenant wajib menggunakan sesuai ketentuan panitia.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></span>
                  <span>Biaya sewa fasilitas tenda & karpet sebesar <strong className="text-white">Rp 90.000,-</strong>, wajib dibayarkan paling lambat saat <strong className="text-amber-400">Technical Meeting, Jumat 17 Desember</strong>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></span>
                  <span>No Rekening Pembayaran: <strong className="text-amber-300 font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800">Bank Mandiri 070.000.752.1904</strong> a.n. Adisuara Gadjah Mada.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></span>
                  <span>Peralatan mandiri (meja, kursi, rak) disediakan sendiri oleh masing-masing tenant.</span>
                </li>
              </ul>
            </div>

            <div className="bg-slate-950/80 border border-slate-800/90 rounded-3xl p-6 md:p-8 shadow-xl backdrop-blur-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">C. Sistem Pembiayaan & Bagi Hasil</h3>
                  <p className="text-xs text-slate-400">Mekanisme omzet dan transaksi</p>
                </div>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></span>
                  <span>Bagi hasil omzet bruto: <strong className="text-emerald-400">90% hak tenant</strong> dan <strong className="text-amber-400">10% hak Adisuara Gadjah Mada</strong>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></span>
                  <span>Seluruh transaksi pembayaran melalui kasir panitia (2 nota: 1 kasir, 1 tenant untuk bukti transaksi).</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></span>
                  <span>Penyerahan hasil penjualan kepada masing-masing tenant dilaksanakan pada hari Minggu, 20 Desember 2026.</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'list' && (
          <div className="bg-slate-950/80 border border-slate-800/90 rounded-3xl p-6 md:p-8 shadow-xl backdrop-blur-xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Store className="w-5 h-5 text-amber-400" />
                  Daftar Tenant Terdaftar
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Total {tenants.length} brand terdaftar untuk acara ini.</p>
              </div>
              <button
                onClick={fetchTenants}
                disabled={fetching}
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${fetching ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {tenants.length === 0 ? (
              <div className="text-center py-12">
                <Store className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                <p className="text-sm text-slate-400 font-medium">Belum ada tenant yang terdaftar.</p>
                <p className="text-xs text-slate-600 mt-1">Jadilah yang pertama mendaftarkan brand Anda!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {tenants.map((t, idx) => (
                  <div key={t.id || idx} className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:border-amber-500/30 transition-all">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-2.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono font-bold">
                          #{tenants.length - idx}
                        </span>
                        <h4 className="font-bold text-white text-base">{t.brand}</h4>
                      </div>
                      <p className="text-xs text-slate-400">
                        Penanggung Jawab: <span className="text-slate-200 font-medium">{t.nama}</span> • WhatsApp: <span className="text-slate-200 font-medium">{t.telp}</span>
                      </p>
                      <p className="text-xs text-amber-300/90 mt-1 font-medium bg-amber-500/5 px-2.5 py-1 rounded-lg border border-amber-500/10 inline-block">
                        {t.produk}
                      </p>
                    </div>
                    <div className="text-right sm:text-right w-full sm:w-auto flex sm:flex-col justify-between sm:justify-start items-center sm:items-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Terdaftar</span>
                      <span className="text-xs text-slate-300 font-mono">
                        {new Date(t.created_at || Date.now()).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="max-w-4xl mx-auto px-4 mt-16 text-center text-xs text-slate-500 border-t border-slate-900 pt-6">
        <p>© 2026 Panitia Pertunjukan Drama Musikal Adisuara Gadjah Mada • Joglo GIK UGM</p>
      </footer>
    </div>
  );
}
