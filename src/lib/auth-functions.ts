import { AxiosError } from 'axios';
import api from './axios';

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
      return null;
    }
    
    // Önce localStorage'dan kontrol et
    const token = localStorage.getItem('token');
    
    if (token) return token;
    
    // Sonra cookie'den kontrol et
    const cookies = document.cookie.split(';');
    
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.startsWith('token=')) {
        const cookieToken = cookie.substring('token='.length);
        return cookieToken;
      }
    }
    return null;
  },
  
  setToken: (token: string): void => {
    if (typeof window === 'undefined') {
      return;
    }
    
    
    try {
      // Token'ı localStorage'a kaydet
      localStorage.setItem('token', token);
      
      // Token'ı cookie'ye kaydet
      document.cookie = `token=${token}; path=/; max-age=2592000; SameSite=Lax`; // 30 gün
    } catch {
      throw new Error('Failed to set token');
    }
  },
  
  removeToken: (): void => {
    if (typeof window === 'undefined') {
      return;
    }
    
    localStorage.removeItem('token');
    document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
  }
};

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  try {
    
    const { data } = await api.post(`/api/login`, 
      { email, password },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    );
    
    if (!data.success) {
      throw new Error(data.error || 'Login failed');
    }

    // Eğer email doğrulanmamışsa ve doğrulama gerekiyorsa
    if (data.requiresVerification || (data.user && !data.user.isVerified)) {
      return { ...data, requiresVerification: true };
    }

    // Email doğrulanmışsa token'ı kaydet ve devam et
    if (data.token) {
      tokenStorage.setToken(data.token);
    }
    
    return data;
  } catch (error) {
    if (error instanceof AxiosError && error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    if (error instanceof Error) {
      throw new Error(error.message);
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
     // ✅ Backend'den gelen hatayı kontrol et
     if (error instanceof AxiosError && error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    
    // ✅ Axios hata mesajını kontrol et
    if (error instanceof Error) {
      throw new Error(error.message);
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
  } catch {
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
  } catch {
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
  } catch {
    throw new Error('Logout failed');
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
  } catch {
    throw new Error('Failed to get user');
  }
}