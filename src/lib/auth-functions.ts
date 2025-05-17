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

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  try {
    const { data } = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/login`, 
      { email, password },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        withCredentials: true
      }
    );

    if (!data.success) {
      throw new Error(data.error || 'Login failed');
    }

  // Set token cookie on successful login
  if (data.token) {
    document.cookie = `token=${data.token}; path=/; secure; samesite=none; max-age=${7 * 24 * 60 * 60}`; // 7 gün
  }

    return data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

export async function registerUser(email: string, password: string, name: string): Promise<AuthResponse> {
  try {
    const { data } = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/register`,
      { email, password, name },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        withCredentials: true
      }
    );

    if (!data.success) {
      throw new Error(data.error || 'Registration failed');
    }

    // Set token cookie on successful login
    if (data.token) {
      document.cookie = `token=${data.token}; path=/; secure; samesite=none; max-age=${7 * 24 * 60 * 60}`; // 7 gün
    }

    return data;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
}

export async function logoutUser() {
  try {
    const { data } = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/logout`,
      {},
      {
        headers: {
          'Accept': 'application/json'
        },
        withCredentials: true
      }
    );

    if (!data.success) {
      throw new Error(data.error || 'Logout failed');
    }

    // Başarılı logout'ta local storage ve cookie'leri temizle
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
    }
    
    return data;
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
}

export async function getUser() {
  try {
    const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/get-user`, {
      headers: {
        'Accept': 'application/json'
      },
      withCredentials: true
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
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        document.cookie = 'sessionId=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
      }
    }
    console.error('Get user error:', error);
    throw error;
  }
}