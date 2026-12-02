import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  // Verifikasi dan sinkronisasi session dengan server backend saat aplikasi dimuat
  useEffect(() => {
    const verifySession = async () => {
      const savedToken = localStorage.getItem('token');
      if (savedToken) {
        try {
          const profile = await authService.getProfile();
          setUser(profile);
          localStorage.setItem('user', JSON.stringify(profile));
        } catch (error) {
          // Token tidak valid atau server menolak
          setUser(null);
          setToken(null);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setIsInitializing(false);
    };

    verifySession();
  }, []);

  const extractAuthError = (error, fallbackMessage) => {
    const status = error.response?.status;
    if (!error.response) {
      return 'Gagal terhubung ke server. Silakan periksa koneksi atau coba lagi.';
    }
    if (status >= 500) {
      return 'Terjadi gangguan pada server. Silakan coba beberapa saat lagi.';
    }
    if (error.response?.data?.errors) {
      const firstKey = Object.keys(error.response.data.errors)[0];
      return error.response.data.errors[firstKey][0];
    }
    if (error.response?.data?.message && !String(error.response.data.message).includes('SQLSTATE')) {
      return error.response.data.message;
    }
    return fallbackMessage;
  };

  /**
   * Login pengguna via API Laravel Sanctum
   */
  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const data = await authService.login(email, password);
      // Backend mengembalikan: { message, user, token }
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('token', data.token);
      setIsLoading(false);
      return { success: true, user: data.user, message: data.message };
    } catch (error) {
      setIsLoading(false);
      return {
        success: false,
        error: extractAuthError(error, 'Gagal login, email atau kata sandi salah.'),
      };
    }
  };

  /**
   * Register pelanggan baru via API Laravel Sanctum
   */
  const register = async (userData) => {
    setIsLoading(true);
    try {
      const data = await authService.register(userData);
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('token', data.token);
      setIsLoading(false);
      return { success: true, user: data.user, message: data.message };
    } catch (error) {
      setIsLoading(false);
      return {
        success: false,
        error: extractAuthError(error, 'Pendaftaran akun gagal. Silakan periksa kembali data Anda.'),
      };
    }
  };

  /**
   * Logout pengguna dari backend dan hapus sesi lokal
   */
  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
    } catch (e) {
      // Ignore network error on logout
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      setIsLoading(false);
    }
  };

  /**
   * Update state data pengguna lokal dan localStorage
   */
  const updateUser = (updatedUserData) => {
    setUser(updatedUserData);
    localStorage.setItem('user', JSON.stringify(updatedUserData));
  };

  /**
   * Refresh data profil langsung dari backend
   */
  const refreshProfile = async () => {
    try {
      const profile = await authService.getProfile();
      setUser(profile);
      localStorage.setItem('user', JSON.stringify(profile));
      return profile;
    } catch (e) {
      return null;
    }
  };

  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';
  const isSuperAdmin = user?.role === 'superadmin';

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isLoading,
      isInitializing,
      login,
      register,
      logout,
      updateUser,
      refreshProfile,
      isAuthenticated: Boolean(token && user),
      isAdmin,
      isSuperAdmin
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
