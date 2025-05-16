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
  withCredentials: true
});

async function exchangeTokenAndSetCookie(user: User) {
  try {
    const firebaseToken = await getIdToken(user, true);
    
    // Firebase token'ı ile backend'den JWT al
    const { data } = await api.post('/api/auth/token', { firebaseToken });
    const { token } = data;
    
    // JWT'yi cookie'ye kaydet
    Cookies.set('token', token);
    
    // API instance'ına default Authorization header'ı ekle
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } catch (error) {
    console.error('Token exchange error:', error);
    throw error;
  }
}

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
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    await exchangeTokenAndSetCookie(user);
    
    // API'den kullanıcı bilgilerini al
    const { data } = await api.get('/api/me');
    return { success: true, user: data.user };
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
    
    // Kendi token'ımızı ve header'ı temizle
    Cookies.remove('token', { path: '/' });
    delete api.defaults.headers.common['Authorization'];

    // Sayfayı yeniden yükle - bu tüm oturum cookie'lerini temizleyecek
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