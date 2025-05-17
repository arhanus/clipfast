import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  getIdToken,
  User
} from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { auth, googleProvider } from './firebase';
import axios from 'axios';
import Cookies from 'js-cookie';

// API için axios instance'ı oluştur
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

async function exchangeTokenAndSetCookie(user: User) {
  try {
    const firebaseToken = await getIdToken(user, true);
    
    // Firebase token'ı ile backend'den JWT al
    const { data } = await api.post('/api/auth/token', 
      { firebaseToken },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    );
    const { token } = data;
    
    // Geçerli hostname'i al
    const hostname = window.location.hostname;
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
    
    // Production ve development için cookie ayarları
    if (isLocalhost) {
      // Development'ta basic cookie
      Cookies.set('token', token, {
        path: '/',
      });
    } else {
      // Production'da tam domain kullan
      const domain = hostname.includes('vercel.app') 
        ? hostname // clipfast.vercel.app gibi tam domain
        : hostname.split('.').slice(-2).join('.'); // example.com gibi

      console.log('Setting cookie with domain:', domain);
      
      Cookies.set('token', token, {
        domain: domain,
        path: '/',
        secure: true,
        sameSite: 'none'
      });
    }
    
    // API instance'ına default Authorization header'ı ekle
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    // Debug için
    console.log('Token set in cookie:', !!token);
    console.log('Authorization header set:', !!api.defaults.headers.common['Authorization']);
  } catch (error) {
    console.error('Token exchange error:', error);
    throw error;
  }
}

// API isteklerinde hata olursa token'ı yenile
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && auth.currentUser) {
      try {
        // Token'ı yenile
        await exchangeTokenAndSetCookie(auth.currentUser);
        // Başarısız olan isteği tekrar dene
        return api(error.config);
      } catch (refreshError) {
        // Token yenileme başarısız olursa çıkış yap
        await logoutUser();
        throw refreshError;
      }
    }
    throw error;
  }
);

interface AuthResponse {
  success: boolean;
  user: {
    uid: string;
    email: string;
    name: string;
    credits: number;
    plan: string;
  };
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  try {
    console.log('Login attempt for:', email);
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    console.log('Firebase login successful, user:', user.uid);
    
    try {
      await exchangeTokenAndSetCookie(user);
      console.log('Token exchange successful');
    } catch (tokenError) {
      console.error('Token exchange failed:', tokenError);
      throw new Error('Failed to set authentication token');
    }
    
    // API'den kullanıcı bilgilerini al
    try {
      const { data } = await api.get('/api/me');
      console.log('User data retrieved successfully');
      return { success: true, user: data.user };
    } catch (apiError) {
      console.error('API /me request failed:', apiError);
      throw new Error('Failed to get user data from API');
    }
  } catch (error) {
    console.error('Login error:', error);
    if (error instanceof FirebaseError) {
      throw new Error(error.message || 'Login failed');
    }
    throw error;
  }
}

export async function registerUser(email: string, password: string, name: string): Promise<AuthResponse> {
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await exchangeTokenAndSetCookie(user);
    
    // API'ye kullanıcı bilgilerini gönder
    const { data } = await api.post('/api/register', { name });
    return { success: true, user: data.user };
  } catch (error) {
    console.error('Registration error:', error);
    if (error instanceof FirebaseError) {
      throw new Error(error.message || 'Registration failed');
    }
    throw error;
  }
}

export async function logoutUser(): Promise<void> {
  try {
    await firebaseSignOut(auth);
    
    // Geçerli hostname'i al
    const hostname = window.location.hostname;
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
    
    // Cookie'yi temizle
    if (isLocalhost) {
      Cookies.remove('token', { path: '/' });
    } else {
      const domain = hostname.includes('vercel.app') 
        ? hostname 
        : hostname.split('.').slice(-2).join('.');
        
      Cookies.remove('token', {
        domain: domain,
        path: '/',
        secure: true,
        sameSite: 'none'
      });
    }
    
    // API header'ını temizle
    delete api.defaults.headers.common['Authorization'];
    
    // Sayfayı yeniden yükle
    window.location.reload();
  } catch (error) {
    console.error('Logout error:', error);
    if (error instanceof FirebaseError) {
      throw new Error(error.message || 'Logout failed');
    }
    throw error;
  }
}

export async function signInWithGoogle(): Promise<AuthResponse> {
  try {
    const { user } = await signInWithPopup(auth, googleProvider);
    await exchangeTokenAndSetCookie(user);
    
    // API'den kullanıcı bilgilerini al
    const { data } = await api.get('/api/me');
    return { success: true, user: data.user };
  } catch (error) {
    console.error('Google sign in error:', error);
    if (error instanceof FirebaseError) {
      throw new Error(error.message || 'Google sign in failed');
    }
    throw error;
  }
}

export async function getUser(): Promise<AuthResponse['user'] | null> {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      return null;
    }

    await exchangeTokenAndSetCookie(currentUser);
    
    // API'den kullanıcı bilgilerini al
    const { data } = await api.get('/api/me');
    return data.user;
  } catch (error) {
    console.error('Get user error:', error);
    return null;
  }
}