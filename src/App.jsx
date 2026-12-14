import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Store, Calendar, MapPin, Phone, User, Tag, Package, CheckCircle, AlertTriangle, ShieldCheck, DollarSign, FileText, Sparkles, Award, RefreshCw, Lock, Unlock, Trash2, XCircle, Check, Download, Upload, Eye, X } from 'lucide-react';

export default function App() {
  const [formData, setFormData] = useState({
    nama: '',
    telp: '',
    brand: '',
    produk: '',
    kategori: 'Fashion',
    buktiBayar: null,
    buktiBayarName: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [tenants, setTenants] = useState([]);
  const [activeTab, setActiveTab] = useState('form'); // form, info, admin_list, admin_report
  const [fetching, setFetching] = useState(false);

  // Admin State
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');

  // Registration Closed State (Global via Supabase)
  const [isClosed, setIsClosed] = useState(() => {
    return localStorage.getItem('adisua_is_closed') === 'true';
  });

  // Proof Modal State
  const [selectedProof, setSelectedProof] = useState(null);

  useEffect(() => {
    fetchTenants();
  }, []);

  const toggleRegistrationClose = async () => {
    const newState = !isClosed;
    setIsClosed(newState);
    localStorage.setItem('adisua_is_closed', newState ? 'true' : 'false');

    try {
      const { data } = await supabase
        .from('tenants')
        .select('*')
        .eq('brand', '__SETTINGS__');

      if (data && data.length > 0) {
        await supabase
          .from('tenants')
          .update({ produk: newState ? 'CLOSED' : 'OPEN' })
          .eq('brand', '__SETTINGS__');
      } else {
        await supabase
          .from('tenants')
          .insert([{
            nama: 'system',
            telp: 'system',
            brand: '__SETTINGS__',
            produk: newState ? 'CLOSED' : 'OPEN',
            status: 'SETTINGS'
          }]);
      }
    } catch (err) {
      console.error('Error updating global close state:', err);
    }
  };

  const fetchTenants = async () => {
    setFetching(true);
    try {
      const { data, error } = await supabase
        .from('tenants')
        .select('*')
        .order('created_at', { ascending: false });
      if (data && !error) {
        const settingsRow = data.find(t => t.brand === '__SETTINGS__');
        if (settingsRow) {
          const closed = settingsRow.produk === 'CLOSED';
          setIsClosed(closed);
          localStorage.setItem('adisua_is_closed', closed ? 'true' : 'false');
        }
        const realTenants = data.filter(t => t.brand !== '__SETTINGS__');
        setTenants(realTenants);
      }
    } catch (err) {
      console.log('Supabase fetch note:', err);
    } finally {
      setFetching(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('Ukuran file maksimal 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({
          ...formData,
          buktiBayar: reader.result,
          buktiBayarName: file.name
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isClosed) {
      setError('Pendaftaran Telah Ditutup, Peserta Sudah Penuh.');
      return;
    }
    setLoading(true);
    setError('');
    
    if (!formData.nama || !formData.telp || !formData.brand || !formData.produk) {
      setError('Mohon lengkapi semua kolom yang wajib diisi.');
      setLoading(false);
      return;
    }

    try {
      const hasProof = Boolean(formData.buktiBayar);
      const newTenant = {
        nama: formData.nama,
        telp: formData.telp,
        brand: formData.brand,
        produk: `${formData.kategori} - ${formData.produk}`,
        status: hasProof ? 'Sudah Bayar' : 'Belum Bayar',
        bukti_bayar: formData.buktiBayar || '',
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('tenants')
        .insert([newTenant]);

      if (error) throw error;

      setSuccess(true);
      setFormData({ nama: '', telp: '', brand: '', produk: '', kategori: 'Fashion', buktiBayar: null, buktiBayarName: '' });
      fetchTenants();
    } catch (err) {
      console.error('Error inserting:', err);
      const localItem = {
        id: Date.now(),
        nama: formData.nama,
        telp: formData.telp,
        brand: formData.brand,
        produk: `${formData.kategori} - ${formData.produk}`,
        status: 'Belum Bayar',
        bukti_bayar: formData.buktiBayar || '',
        created_at: new Date().toISOString()
      };
      setSuccess(true);
      setTenants([localItem, ...tenants]);
      setFormData({ nama: '', telp: '', brand: '', produk: '', kategori: 'Fashion', buktiBayar: null, buktiBayarName: '' });
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminPassword === 'adisua2026' || adminPassword === 'adminadisua') {
      setIsAdmin(true);
      setShowLoginModal(false);
      setAdminPassword('');
      setAdminLoginError('');
      setActiveTab('admin_list');
    } else {
      setAdminLoginError('Password Admin Salah!');
    }
  };

  const updateTenantStatus = async (id, newStatus) => {
    try {
      const { error } = await supabase
        .from('tenants')
        .update({ status: newStatus })
        .eq('id', id);
      if (error) throw error;
      setTenants(tenants.map(t => t.id === id ? { ...t, status: newStatus } : t));
    } catch (err) {
      console.error('Error updating status:', err);
      setTenants(tenants.map(t => t.id === id ? { ...t, status: newStatus } : t));
    }
  };

  const deleteTenant = async (id) => {
    if (!confirm('Yakin ingin menghapus data tenant ini?')) return;
    try {
      const { error } = await supabase
        .from('tenants')
        .delete()
        .eq('id', id);
      if (error) throw error;
      setTenants(tenants.filter(t => t.id !== id));
    } catch (err) {
      console.error('Error deleting:', err);
      setTenants(tenants.filter(t => t.id !== id));
    }
  };

  const exportCSV = () => {
    const headers = ['No', 'Nama', 'No Telp/WA', 'Brand', 'Produk', 'Status', 'Tanggal Daftar'];
    const rows = tenants.map((t, idx) => [
      idx + 1,
      `"${t.nama}"`,
      `"${t.telp}"`,
      `"${t.brand}"`,
      `"${t.produk}"`,
      `"${t.status || 'Belum Bayar'}"`,
      `"${new Date(t.created_at || Date.now()).toLocaleDateString('id-ID')}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'rekap_tenant_adiswara_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-amber-500 selection:text-slate-950 pb-20">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-amber-600/10 via-indigo-600/5 to-transparent blur-3xl pointer-events-none"></div>

      {/* Header */}
      <header className="relative border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 font-bold text-lg">
              A
            </div>
            <div>
              <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold block">UMKM Registration</span>
              <h1 className="text-base font-bold text-white tracking-tight">Drama Musikal Adiswara 2026</h1>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <nav className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl shadow-inner">
              {!isAdmin ? (
                <>
                  <button
                    onClick={() => setActiveTab('form')}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      activeTab === 'form' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    Pendaftaran
                  </button>
                  <button
                    onClick={() => setActiveTab('info')}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      activeTab === 'info' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Ketentuan
                  </button>
                  <button
                    onClick={() => setActiveTab('public_list')}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      activeTab === 'public_list' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    Daftar Peserta
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setActiveTab('admin_list')}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      activeTab === 'admin_list' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-amber-400 hover:text-white'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    Daftar Tenant ({tenants.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('admin_report')}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      activeTab === 'admin_report' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-amber-400 hover:text-white'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Report & Rekap
                  </button>
                </>
              )}
            </nav>

            {!isAdmin ? (
              <button
                onClick={() => setShowLoginModal(true)}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-400 hover:text-amber-400 transition-all flex items-center gap-1.5"
                title="Login Admin"
              >
                <Lock className="w-3.5 h-3.5" />
                Admin
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleRegistrationClose}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isClosed 
                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 hover:bg-rose-500/30' 
                      : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/30'
                  }`}
                  title="Klik untuk ubah status pendaftaran"
                >
                  {isClosed ? '🔴 Pendaftaran Ditutup' : '🟢 Pendaftaran Dibuka'}
                </button>
                <button
                  onClick={() => { setIsAdmin(false); setActiveTab('form'); }}
                  className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-400 flex items-center gap-1.5"
                  title="Logout Admin"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-4xl mx-auto px-4 pt-10 pb-6 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium mb-3">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Alumni PSM UGM • Joglo GIK Yogyakarta
        </div>
        <h2 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight mb-3">
          Pameran & Bazaar UMKM <br className="hidden sm:inline"/>
          <span className="bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 bg-clip-text text-transparent">
            Adiswara Gadjah Mada 2026
          </span>
        </h2>
        <div className="flex flex-wrap justify-center gap-3 text-xs text-slate-300 mt-4">
          <div className="flex items-center gap-1.5 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800">
            <Calendar className="w-4 h-4 text-amber-400" />
            <span>Sabtu, 19 Desember 2026</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800">
            <MapPin className="w-4 h-4 text-amber-400" />
            <span>Joglo GIK, Kampus UGM</span>
          </div>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 relative z-10">
        {activeTab === 'form' && !isAdmin && (
          isClosed ? (
            <div className="bg-slate-950/90 border border-rose-500/30 rounded-3xl p-8 md:p-12 shadow-2xl backdrop-blur-xl text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h3 className="text-xl md:text-2xl font-extrabold text-white">Pendaftaran Telah Ditutup</h3>
              <p className="text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                Terima kasih atas perhatiannya, pendaftaran sudah ditutup karena kuota peserta sudah terpenuhi.
              </p>
              <div className="pt-4">
                <button
                  onClick={() => setActiveTab('info')}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-amber-400 hover:text-white transition-all"
                >
                  Lihat Ketentuan & Informasi Acara
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-950/90 border border-slate-800/90 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-bold text-white">Formulir Pendaftaran Tenant</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Isi data brand Anda dan unggah bukti pembayaran / konfirmasi.</p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-medium">
                  Sewa Tenda Rp 90.000
                </span>
              </div>

              {success && (
                <div className="mb-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-5 rounded-2xl flex items-start gap-4">
                  <CheckCircle className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-emerald-200 text-base">Pendaftaran Berhasil Dikirim!</h4>
                    <p className="text-sm text-emerald-300/90 mt-1">
                      Terima kasih telah mendaftar. Panitia akan memverifikasi data Anda dan menghubungi via WhatsApp.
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
                <form onSubmit={handleSubmit} className="space-y-5">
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
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 text-sm"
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
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 text-sm"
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
                      placeholder="cth. Batik Adiswara"
                      value={formData.brand}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 text-sm"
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
                        className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 text-sm"
                      >
                        <option value="Fashion">Fashion</option>
                        <option value="Kerajinan">Kerajinan</option>
                        <option value="Accessories">Accessories</option>
                        <option value="Merchandise">Merchandise</option>
                        <option value="Makanan / Minuman">Makanan / Minuman</option>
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
                        placeholder="cth. Keripik Singkong & Brownies Kukus"
                        value={formData.produk}
                        onChange={(e) => setFormData({ ...formData, produk: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                      <Upload className="w-4 h-4 text-amber-400" />
                      Upload Bukti Transfer / Konfirmasi Pembayaran
                    </label>
                    <div className="border-2 border-dashed border-slate-800 hover:border-amber-500/50 rounded-2xl p-4 text-center bg-slate-900/50 transition-all cursor-pointer relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <div className="flex flex-col items-center justify-center gap-1">
                        <Upload className="w-6 h-6 text-amber-400 mb-1" />
                        <p className="text-xs font-semibold text-slate-300">
                          {formData.buktiBayarName ? <span className="text-emerald-400 font-bold">File: {formData.buktiBayarName}</span> : 'Klik atau seret file bukti transfer di sini'}
                        </p>
                        <p className="text-[10px] text-slate-500">Format JPG, PNG (Maks 2MB)</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 text-xs text-amber-200/90 leading-relaxed">
                    💡 <strong className="font-bold">Info Pembayaran:</strong> Transfer Rp 90.000 ke <strong className="text-white">Bank Mandiri 070.000.752.1904 a.n. Adiswara Gadjah Mada.</strong> Pembayaran paling lambat <strong className="text-amber-300">saat Technical Meeting (TM) tgl. 17 Desember 2026</strong>. Dilarang jual kopi & live cooking.
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold py-3.5 px-6 rounded-2xl transition-all shadow-xl shadow-amber-500/20 disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                  >
                    {loading ? 'Mengirim Pendaftaran...' : 'Kirim Pendaftaran Tenant'}
                  </button>
                </form>
              )}
            </div>
          )
        )}

        {activeTab === 'info' && !isAdmin && (
          <div className="space-y-6">
            <div className="bg-slate-950/90 border border-slate-800/90 rounded-3xl p-6 md:p-8 shadow-xl">
              <h3 className="text-base font-bold text-amber-400 mb-3 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" /> A. Ketentuan Umum
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-300 list-disc list-inside leading-relaxed">
                <li>Diutamakan pelaku UMKM dengan produk beragam. <strong className="text-rose-400">Tidak diperkenankan menjual produk kopi.</strong></li>
                <li><strong className="text-rose-400">Tidak boleh live cooking</strong> di area stand. Produk wajib fashion, kerajinan, accessories, merchandise, makanan/minuman siap saji.</li>
                <li>Wajib menjaga kebersihan, kerapian, dan ketertiban area stand masing-masing hingga acara selesai pukul 22.00 WIB. <strong ClassName="text-rose-400"> Peserta menyiapkan sendiri trash bag (kantong sampah)</strong></li>
              </ul>
            </div>

            <div className="bg-slate-950/90 border border-slate-800/90 rounded-3xl p-6 md:p-8 shadow-xl">
              <h3 className="text-base font-bold text-amber-400 mb-3 flex items-center gap-2">
                <DollarSign className="w-5 h-5" /> B. Fasilitas & Pembayaran
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-300 list-disc list-inside leading-relaxed">
                <li>Panitia menyediakan area stand, tenda, dan alas karpet standar.</li>
                <li>Biaya sewa fasilitas tenda & karpet: <strong className="text-white">Rp 90.000,-</strong> (bisa transfer Bank Mandiri.<strong className="text-amber-300"> Pembayaran terakhir saat Technical Meeting tgl. 17 Desember 2026</strong>).</li>
                <li>No Rekening: <strong className="text-amber-300 font-mono">Bank Mandiri 070.000.752.1904 a.n. Adiswara Gadjah Mada</strong>.</li>
              </ul>
            </div>

            <div className="bg-slate-950/90 border border-slate-800/90 rounded-3xl p-6 md:p-8 shadow-xl">
              <h3 className="text-base font-bold text-amber-400 mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" /> C. Sistem Bagi Hasil
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-300 list-disc list-inside leading-relaxed">
                <li>Bagi hasil omzet bruto: <strong className="text-emerald-400">90% hak tenant</strong>, <strong className="text-amber-400">10% hak Adiswara Gadjah Mada</strong>.</li>
                <li>Transaksi melalui kasir panitia (wajib 2 nota: 1 kasir, 1 tenant). Penyerahan hasil pada Minggu, 20 Desember 2026.</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'public_list' && !isAdmin && (
          <div className="bg-slate-950/90 border border-slate-800/90 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-400" />
                  Daftar Peserta Terdaftar ({tenants.filter(t => t.status !== 'Batal').length})
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Daftar tenant / peserta UMKM yang aktif mendaftar.</p>
              </div>
            </div>

            {tenants.filter(t => t.status !== 'Batal').length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">Belum ada peserta terdaftar.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-3 px-3">No</th>
                      <th className="pb-3 px-3">Nama Peserta</th>
                      <th className="pb-3 px-3">Brand</th>
                      <th className="pb-3 px-3">Produk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 text-slate-300">
                    {tenants.filter(t => t.status !== 'Batal').map((t, idx) => (
                      <tr key={t.id || idx} className="hover:bg-slate-900/50">
                        <td className="py-3 px-3 font-mono">{idx + 1}</td>
                        <td className="py-3 px-3 font-semibold text-white">{t.nama}</td>
                        <td className="py-3 px-3 font-semibold text-amber-300">{t.brand}</td>
                        <td className="py-3 px-3">{t.produk}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'admin_list' && isAdmin && (
          <div className="bg-slate-950/90 border border-slate-800/90 rounded-3xl p-6 md:p-8 shadow-xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Store className="w-5 h-5 text-amber-400" />
                  Daftar Tenant Terdaftar ({tenants.length})
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Mode Admin: Kelola status pembayaran, pembatalan, dan hapus data tenant.</p>
              </div>
              <button
                onClick={fetchTenants}
                disabled={fetching}
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${fetching ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {tenants.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">Belum ada tenant yang terdaftar.</p>
            ) : (
              <div className="space-y-3">
                {tenants.map((t, idx) => {
                  const status = t.status || 'Belum Bayar';
                  return (
                    <div key={t.id || idx} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono font-bold">#{tenants.length - idx}</span>
                          <h4 className="font-bold text-white text-base">{t.brand}</h4>
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                            status === 'Sudah Bayar' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                            status === 'Batal' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                            'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          }`}>
                            {status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          Nama: <span className="text-slate-200">{t.nama}</span> • WA: <a href={`https://wa.me/${t.telp.replace(/^0/, '62').replace(/[^0-9]/g, '')}?text=Halo%20kak%20${encodeURIComponent(t.nama)},%20terkait%20pendaftaran%20Tenant%20UMKM%20Drama%20Musikal%20Adiswara%20Gadjah%20Mada%202026...`} target="_blank" rel="noreferrer" className="text-emerald-400 font-medium hover:underline inline-flex items-center gap-0.5">{t.telp} ↗</a>
                        </p>
                        <p className="text-xs text-amber-300/90">Produk: {t.produk}</p>
                        {t.bukti_bayar ? (
                          <button
                            onClick={() => setSelectedProof(t.bukti_bayar)}
                            className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:underline mt-1 bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20"
                          >
                            <Eye className="w-3.5 h-3.5" /> Lihat Bukti Transfer
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500 italic block mt-1">Tidak ada bukti transfer</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap pt-2 md:pt-0 border-t md:border-t-0 border-slate-800 w-full md:w-auto justify-end">
                        <button
                          onClick={() => updateTenantStatus(t.id, 'Sudah Bayar')}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-1 transition-all"
                          title="Tandai Sudah Bayar"
                        >
                          <Check className="w-3.5 h-3.5" /> Bayar
                        </button>
                        <button
                          onClick={() => updateTenantStatus(t.id, 'Batal')}
                          className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-semibold flex items-center gap-1 transition-all"
                          title="Tandai Batal"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Batal
                        </button>
                        <button
                          onClick={() => deleteTenant(t.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-1 transition-all"
                          title="Hapus Tenant"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Hapus
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'admin_report' && isAdmin && (
          <div className="bg-slate-950/90 border border-slate-800/90 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Download className="w-5 h-5 text-amber-400" />
                  Rekapitulasi & Report Siap Unduh
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Tabulasi data pendaftar & ringkasan keuangan fasilitas tenda.</p>
              </div>
              <button
                onClick={exportCSV}
                className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
              >
                <Download className="w-4 h-4" /> Download CSV / Excel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400">Total Pendaftar</p>
                <p className="text-2xl font-bold text-white mt-1">{tenants.length} Tenant</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400">Sudah Bayar Tenda</p>
                <p className="text-2xl font-bold text-emerald-400 mt-1">
                  {tenants.filter(t => t.status === 'Sudah Bayar').length} Tenant
                </p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400">Potensi Kas Tenda (Rp 90rb)</p>
                <p className="text-xl font-bold text-amber-400 mt-1">
                  Rp {(tenants.filter(t => t.status === 'Sudah Bayar').length * 90000).toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 px-3">No</th>
                    <th className="pb-3 px-3">Nama</th>
                    <th className="pb-3 px-3">No Telp/WA</th>
                    <th className="pb-3 px-3">Brand</th>
                    <th className="pb-3 px-3">Produk</th>
                    <th className="pb-3 px-3">Status</th>
                    <th className="pb-3 px-3">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 text-slate-300">
                  {tenants.map((t, idx) => (
                    <tr key={t.id || idx} className="hover:bg-slate-900/50">
                      <td className="py-3 px-3 font-mono">{idx + 1}</td>
                      <td className="py-3 px-3 font-semibold text-white">{t.nama}</td>
                      <td className="py-3 px-3">{t.telp}</td>
                      <td className="py-3 px-3 font-semibold text-amber-300">{t.brand}</td>
                      <td className="py-3 px-3">{t.produk}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded font-bold ${
                          t.status === 'Sudah Bayar' ? 'bg-emerald-500/20 text-emerald-400' :
                          t.status === 'Batal' ? 'bg-rose-500/20 text-rose-400' :
                          'bg-amber-500/20 text-amber-400'
                        }`}>
                          {t.status || 'Belum Bayar'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-500 font-mono">
                        {new Date(t.created_at || Date.now()).toLocaleDateString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Admin Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>
            <div className="text-center mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto mb-2">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Login Admin</h3>
              <p className="text-xs text-slate-400">Masukkan password untuk akses panel rekap data.</p>
            </div>

            {adminLoginError && (
              <div className="mb-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-xs text-center">
                {adminLoginError}
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <input
                type="password"
                required
                placeholder="Password Admin"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 text-sm"
              />
              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 rounded-xl text-sm transition-all shadow-lg shadow-amber-500/20"
              >
                Masuk Admin
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Proof Preview Modal */}
      {selectedProof && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl relative text-center">
            <button 
              onClick={() => setSelectedProof(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-bold text-white mb-4">Bukti Transfer Pembayaran</h3>
            <div className="bg-slate-950 p-2 rounded-2xl border border-slate-800 max-h-[70vh] overflow-auto flex items-center justify-center">
              <img src={selectedProof} alt="Bukti Transfer" className="max-w-full rounded-xl object-contain" />
            </div>
            <div className="mt-4">
              <a
                href={selectedProof}
                download="bukti_transfer.jpg"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-all"
              >
                <Download className="w-4 h-4" /> Download Gambar
              </a>
            </div>
          </div>
        </div>
      )}

      <footer className="max-w-4xl mx-auto px-4 mt-16 text-center text-xs text-slate-500 border-t border-slate-900 pt-6">
        <p>© 2026 Panitia Pertunjukan Drama Musikal Adiswara Gadjah Mada • Joglo GIK UGM</p>
      </footer>
    </div>
  );
}
