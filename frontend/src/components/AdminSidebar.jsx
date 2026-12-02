import { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Package,
  ShoppingBag,
  Store,
  CreditCard,
  Users,
  ShieldCheck,
  ArrowLeft,
  LogOut,
  User,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useShopProfile } from '../context/ShopProfileContext';
import apiClient from '../services/apiClient';

const AdminSidebar = ({ isOpen = false, onOpen, onClose }) => {
  const { user, logout, isSuperAdmin } = useAuth();
  const { shopProfile } = useShopProfile();
  const navigate = useNavigate();
  const location = useLocation();
  const [newOrdersCount, setNewOrdersCount] = useState(0);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/admin/stats')
      .then((res) => {
        if (active && typeof res.data?.pending_orders === 'number') {
          setNewOrdersCount(res.data.pending_orders);
        }
      })
      .catch(() => {
        // silent fail
      });
    return () => {
      active = false;
    };
  }, [location.pathname]);

  // Tutup drawer otomatis saat pindah halaman di mobile/tablet
  useEffect(() => {
    onClose?.();
  }, [location.pathname]);

  const navItems = [
    { name: 'Dashboard Ringkas', path: '/admin/dashboard', icon: LayoutDashboard },
    {
      name: 'Pesanan Masuk',
      path: '/admin/pesanan',
      icon: ShoppingBag,
      badge: newOrdersCount > 0 ? String(newOrdersCount) : null
    },
    { name: 'Produk Buket', path: '/admin/produk', icon: Package },
    { name: 'Kategori Buket', path: '/admin/kategori', icon: Layers },
    { name: 'Profil Toko', path: '/admin/profil-toko', icon: Store },
    ...(isSuperAdmin
      ? [
          { name: 'Metode Pembayaran', path: '/admin/metode-pembayaran', icon: CreditCard, badge: 'Super' },
          { name: 'Kelola Pengguna', path: '/admin/pengguna', icon: Users, badge: 'Super' }
        ]
      : []),
    { name: 'Profil Akun Saya', path: '/admin/profil', icon: User }
  ];

  const handleLogout = async () => {
    onClose?.();
    await logout();
    navigate('/login', { replace: true });
  };

  const brandInitials = shopProfile?.nama_toko
    ? shopProfile.nama_toko.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : 'IB';

  return (
    <>
      {/* Mobile & Tablet Top Header Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-borderMuted/40 px-4 py-3 flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpen}
            className="p-2 -ml-1 rounded-xl text-gray-700 hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
            aria-label="Buka menu admin"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link to="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
            {shopProfile?.logo ? (
              <div className="w-8 h-8 rounded-lg bg-white overflow-hidden flex items-center justify-center p-0.5 border border-borderMuted/40 shrink-0">
                <img
                  src={shopProfile.logo}
                  alt={shopProfile.nama_toko || 'Logo'}
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-playfair font-bold text-sm shrink-0">
                {brandInitials}
              </div>
            )}
            <div className="min-w-0">
              <span className="font-playfair font-bold text-sm text-gray-900 block truncate leading-tight">
                {shopProfile?.nama_toko || 'Intan Buket'}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-secondary">
                <ShieldCheck className="w-3 h-3" />
                <span>Panel Admin</span>
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {newOrdersCount > 0 && (
            <Link
              to="/admin/pesanan"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-bold"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{newOrdersCount}</span>
            </Link>
          )}
          <Link
            to="/"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FBF9F6] border border-borderMuted/50 text-[11px] font-semibold text-gray-700 hover:text-primary"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Toko</span>
          </Link>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="lg:hidden fixed inset-0 z-40 bg-black/45 backdrop-blur-xs transition-opacity animate-fadeIn"
        />
      )}

      {/* Sidebar (Fixed Drawer on Mobile/Tablet, Sticky Left Column on Desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 lg:w-64 bg-white border-r border-borderMuted/40 flex flex-col h-screen lg:sticky lg:top-0 shadow-xl lg:shadow-sm shrink-0 transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 lg:p-6 border-b border-borderMuted/30 flex items-center justify-between gap-2">
          <Link to="/admin/dashboard" className="flex items-center gap-3 min-w-0">
            {shopProfile?.logo ? (
              <div className="w-10 h-10 rounded-xl bg-white overflow-hidden flex items-center justify-center p-0.5 border border-borderMuted/40 shadow-sm shrink-0">
                <img
                  src={shopProfile.logo}
                  alt={shopProfile.nama_toko || 'Logo'}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    if (e.currentTarget.nextElementSibling) {
                      e.currentTarget.nextElementSibling.style.display = 'flex';
                    }
                  }}
                />
                <div style={{ display: 'none' }} className="w-full h-full rounded-xl bg-primary text-white items-center justify-center font-playfair font-bold text-xl">
                  {shopProfile?.nama_toko ? shopProfile.nama_toko.charAt(0).toUpperCase() : 'IB'}
                </div>
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-playfair font-bold text-xl shadow-sm shrink-0">
                {brandInitials}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-playfair font-bold text-base lg:text-lg text-gray-900 leading-tight truncate">
                {shopProfile?.nama_toko || 'Intan Buket'}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-secondary">
                <ShieldCheck className="w-3 h-3" />
                <span>Panel Admin</span>
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Admin User Info Card */}
        <Link
          to="/admin/profil"
          title="Buka Pengaturan Profil Saya"
          className="px-5 py-3 bg-[#FBF9F6] hover:bg-[#F5F2EC] border-b border-borderMuted/20 flex items-center gap-3 transition-colors group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-full bg-secondary/10 group-hover:bg-primary/20 text-secondary group-hover:text-primary flex items-center justify-center font-bold text-xs shrink-0 transition-colors">
            {user?.nama_lengkap ? user.nama_lengkap.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-gray-900 group-hover:text-primary truncate transition-colors">
              {user?.nama_lengkap || 'Admin'}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase text-secondary bg-secondary/10">
                {user?.role || 'admin'}
              </span>
            </div>
          </div>
        </Link>

        {/* Navigation List */}
        <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
          <div className="text-[10px] uppercase font-bold tracking-wider text-textMuted px-3 mb-2">
            Menu Utama
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => onClose?.()}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-primary text-white shadow-soft'
                      : 'text-gray-600 hover:bg-[#F5F3F0] hover:text-gray-900'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-textMuted'}`} />
                      <span className="truncate">{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold shrink-0 ${
                        isActive ? 'bg-white/20 text-white' : 'bg-primary-light text-primary'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Footer Actions: Lihat Toko & Keluar */}
        <div className="p-4 border-t border-borderMuted/30 bg-[#FBF9F6] space-y-2">
          <Link
            to="/"
            onClick={() => onClose?.()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-white border border-borderMuted/60 text-xs font-semibold text-gray-800 rounded-xl hover:border-primary hover:text-primary transition-colors shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Lihat Toko</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 rounded-xl hover:bg-rose-100 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
