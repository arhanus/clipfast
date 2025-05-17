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
  };
}

// Token yönetimi için yardımcı fonksiyonlar
const tokenStorage = {
  getToken: (): string | null => {
    if (typeof window === 'undefined') return null;
    
    // Önce localStorage'dan kontrol et
    const token = localStorage.getItem('authToken');
    if (token) return token;
    
    // Sonra cookie'den kontrol et
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.startsWith('token=')) {
        return cookie.substring('token='.length);
      }
    }
    return null;
  },
  
  setToken: (token: string): void => {
    if (typeof window === 'undefined') return;
    
    // Token'ı hem localStorage'a hem de cookie'ye kaydet
    localStorage.setItem('authToken', token);
    document.cookie = `token=${token}; path=/; max-age=2592000`; // 30 gün
  },
  
  removeToken: (): void => {
    if (typeof window === 'undefined') return;
    
    localStorage.removeItem('authToken');
    document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
  }
};

// API isteklerinde otomatik olarak token eklemek için axios instance oluştur
const authAxios = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true
});

// Her istekte token'ı header'a ekle
authAxios.interceptors.request.use(config => {
  const token = tokenStorage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  try {
    const { data } = await authAxios.post(`/api/login`, 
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

    // Token'ı kaydet
    if (data.token) {
      tokenStorage.setToken(data.token);
    }

    return data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

export async function registerUser(email: string, password: string, name: string): Promise<AuthResponse> {
  try {
    const { data } = await authAxios.post(`/api/register`,
      { email, password, name },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    );

    if (!data.success) {
      throw new Error(data.error || 'Registration failed');
    }

    // Token'ı kaydet
    if (data.token) {
      tokenStorage.setToken(data.token);
    }

    return data;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
}

export async function logoutUser() {
  try {
    const { data } = await authAxios.post(`/api/logout`,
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
    const { data } = await authAxios.get(`/api/get-user`, {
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
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      tokenStorage.removeToken();
    }
    console.error('Get user error:', error);
    throw error;
  }
}