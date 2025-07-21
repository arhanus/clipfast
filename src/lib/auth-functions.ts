import api from './axios';
import axios from 'axios';

interface AuthResponse {
  success: boolean;
  token: string;
  user: {
    uid: string;
    email: string;
    name: string;
    credits: number;
    plan: string;
    isVerified: boolean;
  };
  requiresVerification?: boolean;
}

// Token yönetimi için yardımcı fonksiyonlar
export const tokenStorage = {
  getToken: (): string | null => {
    if (typeof window === 'undefined') {
      console.log('getToken: Window is undefined (server-side)');
      return null;
    }
    
    // Önce localStorage'dan kontrol et
    const token = localStorage.getItem('token');
    console.log('getToken: localStorage token:', token);
    
    if (token) return token;
    
    // Sonra cookie'den kontrol et
    const cookies = document.cookie.split(';');
    console.log('getToken: Checking cookies:', cookies);
    
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.startsWith('token=')) {
        const cookieToken = cookie.substring('token='.length);
        console.log('getToken: Found token in cookies:', cookieToken);
        return cookieToken;
      }
    }
    console.log('getToken: No token found');
    return null;
  },
  
  setToken: (token: string): void => {
    if (typeof window === 'undefined') {
      console.log('setToken: Window is undefined (server-side)');
      return;
    }
    
    console.log('setToken: Setting token:', token);
    
    try {
      // Token'ı localStorage'a kaydet
      localStorage.setItem('token', token);
      console.log('setToken: Token set in localStorage');
      
      // Token'ı cookie'ye kaydet
      document.cookie = `token=${token}; path=/; max-age=2592000; SameSite=Lax`; // 30 gün
      console.log('setToken: Token set in cookie');
    } catch (error) {
      console.error('setToken: Error setting token:', error);
      throw error;
    }
  },
  
  removeToken: (): void => {
    if (typeof window === 'undefined') {
      console.log('removeToken: Window is undefined (server-side)');
      return;
    }
    
    console.log('removeToken: Removing token');
    localStorage.removeItem('token');
    document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
  }
};

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  try {
    console.log("🔐 Starting login process...");
    console.log("📧 Email:", email);
    console.log("🌐 API URL:", `${process.env.NEXT_PUBLIC_API_URL}/api/login`);
    
    const { data } = await api.post(`/api/login`, 
      { email, password },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    );
    
    console.log("✅ Raw response from backend:", data);
    
    if (!data.success) {
      throw new Error(data.error || 'Login failed');
    }

    // Eğer email doğrulanmamışsa ve doğrulama gerekiyorsa
    if (data.requiresVerification) {
      console.log("⚠️ Verification required!");
      return data;
    }

    // Email doğrulanmışsa token'ı kaydet ve devam et
    if (data.token) {
      console.log("🔑 Token received, saving...");
      tokenStorage.setToken(data.token);
    }
    
    console.log("🎉 Login successful!");
    return data;
  } catch (error) {
    console.error("❌ Login error:", error);
    if (axios.isAxiosError(error) && error.response && error.response.data && error.response.data.error) {
      throw new Error(error.response.data.error);
    }
    throw new Error('Login failed');
  }
}

export async function registerUser(email: string, password: string, name: string): Promise<AuthResponse> {
  try {
    const { data } = await api.post(`/api/register`,
      { email, password, name },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        }
      }
    );

    if (!data.success) {
      throw new Error(data.error || 'Registration failed');
    }

    // Doğrulama gerekiyorsa token kaydetmeden dön
    if (data.requiresVerification) {
      return data;
    }

    // Email doğrulanmışsa token'ı kaydet
    if (data.token) {
      tokenStorage.setToken(data.token);
    }

    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response && error.response.data && error.response.data.error) {
      throw new Error(error.response.data.error);
    }
    throw new Error('Registration failed');
  }
}

export async function verifyEmail(email: string, code: string): Promise<AuthResponse> {
  try {
    const { data } = await api.post(`/api/verify-email`,
      { email, code },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        }
      }
    );

    if (!data.success) {
      throw new Error(data.error || 'Verification failed');
    }

    // Doğrulama başarılıysa token'ı kaydet
    if (data.token) {
      tokenStorage.setToken(data.token);
    }

    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response && error.response.data && error.response.data.error) {
      throw new Error(error.response.data.error);
    }
    throw new Error('Verification failed');
  }
}

export async function resendVerificationCode(email: string): Promise<{ success: boolean }> {
  try {
    const { data } = await api.post(`/api/send-verification`,
      { email },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        }
      }
    );

    if (!data.success) {
      throw new Error(data.error || 'Failed to resend verification email');
    }

    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response && error.response.data && error.response.data.error) {
      throw new Error(error.response.data.error);
    }
    throw new Error('Failed to resend verification email');
  }
}

export async function logoutUser() {
  try {
    const { data } = await api.post(`/api/logout`,
      {},
      {
        headers: {
          'Accept': 'application/json'
        }
      }
    );

    if (!data.success) {
      throw new Error(data.error || 'Logout failed');
    }

    // Token'ı temizle
    tokenStorage.removeToken();
    
    return data;
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
}

export async function getUser() {
  try {
    const { data } = await api.get(`/api/get-user`, {
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!data.success) {
      throw new Error(data.error || 'Failed to get user');
    }

    return {
      name: data.user.name,
      email: data.user.email,
      credits: data.user.credits,
      plan: data.user.plan
    };
  } catch (error) {
    console.error('Get user error:', error);
    throw error;
  }
}