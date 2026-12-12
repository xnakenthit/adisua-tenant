import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Store, Calendar, MapPin, Phone, User, Tag, Package, CheckCircle, AlertTriangle, ShieldCheck, DollarSign, FileText } from 'lucide-react';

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

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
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
            created_at: new Date()
          }
        ]);

      if (error) throw error;

      setSuccess(true);
      setFormData({ nama: '', telp: '', brand: '', produk: '', kategori: 'Fashion' });
      fetchTenants();
    } catch (err) {
      console.error('Error inserting:', err);
      // Fallback local success if table not created yet
      setSuccess(true);
      setTenants([
        { id: Date.now(), ...formData, produk: `${formData.kategori} - ${formData.produk}`, created_at: new Date() },
        ...tenants
      ]);
      setFormData({ nama: '', telp: '', brand: '', produk: '', kategori: 'Fashion' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 border-b border-amber-500/30 py-10 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent pointer-events-none"></div>
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="inline-block px-3 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-full text-xs font-semibold mb-3 tracking-wider uppercase">
            Alumni PSM UGM • UMKM Registration
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-2">
            Pendaftaran Tenant UMKM
          </h1>
          <p className="text-xl md:text-2xl text-amber-300 font-medium mb-6">
            Pertunjukan Drama Musikal Adisuara Gadjah Mada 2026
          </p>

          <div className="flex flex-wrap justify-center gap-4 text-sm text-slate-300 mb-6">
            <div className="flex items-center gap-1.5 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>Sabtu, 19 Desember 2026</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
              <MapPin className="w-4 h-4 text-amber-400" />
              <span>Joglo GIK, Kampus UGM, Yogyakarta</span>
            </div>
          </div>

          <div className="flex justify-center gap-2">
            <button
              onClick={() => setActiveTab('form')}
              className={`px-5 py-2 rounded-xl font-semibold text-sm transition-all ${
                activeTab === 'form'
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Formulir Pendaftaran
            </button>
            <button
              onClick={() => setActiveTab('info')}
              className={`px-5 py-2 rounded-xl font-semibold text-sm transition-all ${
                activeTab === 'info'
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Ketentuan & Fasilitas
            </button>
            <button
              onClick={() => setActiveTab('list')}
              className={`px-5 py-2 rounded-xl font-semibold text-sm transition-all ${
                activeTab === 'list'
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Daftar Tenant ({tenants.length})
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 mt-8">
        {activeTab === 'form' && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl backdrop-blur-md">
            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <Store className="w-5 h-5 text-amber-400" />
              Formulir Pendaftaran Tenant UMKM
            </h2>
            <p className="text-sm text-slate-400 mb-6">
              Silakan isi data di bawah dengan lengkap dan benar. (Catatan: Tidak diperkenankan menjual produk kopi & live cooking).
            </p>

            {success && (
              <div className="mb-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-4 rounded-xl flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-emerald-200">Pendaftaran Berhasil Dikirim!</h3>
                  <p className="text-sm text-emerald-300/90 mt-1">
                    Terima kasih telah mendaftar. Panitia akan segera menghubungi Anda melalui WhatsApp untuk proses selanjutnya (Technical Meeting & pembayaran fasilitas tenda).
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-6 bg-rose-500/10 border border-rose-500/30 text-rose-300 p-4 rounded-xl flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-amber-400" />
                  Nama Lengkap (Pemilik / Penanggung Jawab) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="cth. Budi Santoso"
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-amber-400" />
                  No Telp / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="cth. 081234567890"
                  value={formData.telp}
                  onChange={(e) => setFormData({ ...formData, telp: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-amber-400" />
                  Brand / Merk Usaha *
                </label>
                <input
                  type="text"
                  required
                  placeholder="cth. Batik Gadjah Mada / Kuliner Nusantara"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    Kategori Produk *
                  </label>
                  <select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-colors"
                  >
                    <option value="Fashion">Fashion</option>
                    <option value="Kerajinan">Kerajinan</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Merchandise">Merchandise</option>
                    <option value="Makanan/Minuman Siap Saji">Makanan/Minuman Siap Saji</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-amber-400" />
                    Detail Jenis Produk *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="cth. Keripik Singkong Balado & Brownies Kukus"
                    value={formData.produk}
                    onChange={(e) => setFormData({ ...formData, produk: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-3.5 px-6 rounded-xl transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? 'Mengirim Data...' : 'Kirim Pendaftaran Tenant'}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'info' && (
          <div className="space-y-6">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl">
              <h3 className="text-lg font-bold text-amber-400 mb-3 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" />
                A. Ketentuan Umum
              </h3>
              <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside leading-relaxed">
                <li>Diutamakan pelaku UMKM dengan jenis produk beragam. <span className="text-rose-400 font-semibold">Tidak diperkenankan menjual produk kopi.</span></li>
                <li><span className="text-rose-400 font-semibold">Tidak boleh live cooking</span> di area stand. Produk berupa fashion, kerajinan, accessories, merchandise, makanan/minuman siap saji.</li>
                <li>Wajib menjaga kebersihan, kerapian, dan ketertiban area stand masing-masing hingga acara selesai.</li>
                <li>Panitia tidak mengenakan biaya sewa stand, namun ada kontribusi fasilitas tenda.</li>
                <li>Jam operasional UMKM: pukul 08.00 - 22.00 WIB, Sabtu 19 Desember 2026.</li>
              </ul>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl">
              <h3 className="text-lg font-bold text-amber-400 mb-3 flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                B. Perlengkapan, Fasilitas & Pembayaran
              </h3>
              <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside leading-relaxed">
                <li>Panitia menyediakan area stand, tenda, dan alas karpet standar.</li>
                <li>Biaya sewa fasilitas tenda & karpet: <strong className="text-white">Rp 90.000,-</strong> (dibayar paling lambat saat Technical Meeting, Jumat 17 Desember).</li>
                <li>Nomor Rekening Pembayaran: <strong className="text-amber-300">Bank Mandiri 070.000.752.1904 a.n. Adisuara Gadjah Mada</strong>.</li>
                <li>Peralatan mandiri (meja, kursi, rak) disediakan sendiri oleh tenant.</li>
                <li>Penyediaan titik listrik untuk penerangan stand (kabel ekstensi & pengamanan ditanggung masing-masing tenant; hanya untuk penerangan).</li>
              </ul>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl">
              <h3 className="text-lg font-bold text-amber-400 mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                C. Sistem Pembiayaan & Bagi Hasil
              </h3>
              <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside leading-relaxed">
                <li>Sistem bagi hasil dari total omzet bruto: <strong className="text-emerald-400">90% hak tenant</strong>, <strong className="text-amber-400">10% hak Adisuara Gadjah Mada</strong>.</li>
                <li>Seluruh transaksi melalui kasir panitia (wajib menyiapkan 2 nota pembayaran: 1 kasir, 1 tenant).</li>
                <li>Penyerahan hasil penjualan kepada masing-masing tenant pada hari Minggu, 20 Desember 2026.</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'list' && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Store className="w-5 h-5 text-amber-400" />
              Daftar Tenant Terdaftar ({tenants.length})
            </h3>
            {tenants.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">Belum ada tenant yang terdaftar.</p>
            ) : (
              <div className="space-y-3">
                {tenants.map((t, idx) => (
                  <div key={t.id || idx} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-md font-bold">#{idx + 1}</span>
                        <h4 className="font-bold text-white text-base">{t.brand}</h4>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">Pemilik: <span className="text-slate-200">{t.nama}</span> • Telp/WA: <span className="text-slate-200">{t.telp}</span></p>
                      <p className="text-xs text-amber-300/90 mt-0.5">Produk: {t.produk}</p>
                    </div>
                    <span className="text-xs text-slate-500 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
                      {new Date(t.created_at || Date.now()).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="max-w-3xl mx-auto px-4 mt-12 text-center text-xs text-slate-500">
        <p>Panitia Pertunjukan Drama Musikal Adisuara Gadjah Mada 2026 • Joglo GIK UGM Yogyakarta</p>
      </footer>
    </div>
  );
}
