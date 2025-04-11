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
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
      cache: 'no-store'
    });

    const data = await response.json(); // Response body'yi bir kere parse et

    if (!response.ok) {
      throw new Error(data.error || 'Login failed');
    }

    // data'yı tekrar parse etmeye gerek yok
    return data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

export async function registerUser(email: string, password: string, name: string): Promise<AuthResponse> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ email, password, name }),
      cache: 'no-store'
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Registration failed');
    }

    return await response.json();
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
}

export async function logoutUser() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/logout`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json'
      },
      credentials: 'include',
      cache: 'no-store'
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Logout failed');
    }

    // Başarılı logout'ta local storage ve cookie'leri temizle
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      document.cookie = 'sessionId=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
    }
    
    return await response.json();
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
}

export async function getUser() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/get-user`, {
      headers: {
        'Accept': 'application/json'
      },
      credentials: 'include',
      cache: 'no-store'
    });

    if (!response.ok) {
      if (response.status === 401) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
          document.cookie = 'sessionId=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
        }
      }
      const data = await response.json();
      throw new Error(data.error || 'Failed to get user');
    }

    const data = await response.json();
    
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