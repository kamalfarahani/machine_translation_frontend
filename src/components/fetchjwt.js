const TOKEN_KEYS = {
  ACCESS: 'access_token',
  REFRESH: 'refresh_token'
};

const ENDPOINTS = {
  REFRESH: '/auth/token/refresh/',
  LOGIN: '/login'
};

class AuthError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
  }
}

const getToken = (key) => {
  return sessionStorage.getItem(key) || localStorage.getItem(key);
};

const getStorageType = (key) => {
  return sessionStorage.getItem(key) ? sessionStorage : localStorage;
};

const clearTokens = () => {
  [TOKEN_KEYS.ACCESS, TOKEN_KEYS.REFRESH].forEach(key => {
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
  });
};

const refreshAccessToken = async () => {
  const refreshToken = getToken(TOKEN_KEYS.REFRESH);
  
  if (!refreshToken) {
    throw new AuthError('No refresh token available', 401);
  }

  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}${ENDPOINTS.REFRESH}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh: refreshToken }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new AuthError(`Token refresh failed: ${error}`, response.status);
    }

    const { access: newAccessToken } = await response.json();
    
    if (!newAccessToken) {
      throw new AuthError('Invalid response: no access token received', 422);
    }

    getStorageType(TOKEN_KEYS.ACCESS).setItem(TOKEN_KEYS.ACCESS, newAccessToken);
    return newAccessToken;
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }
    throw new AuthError(`Network error during token refresh: ${error.message}`, 500);
  }
};

const handleAuthFailure = () => {
  clearTokens();
  window.location.href = ENDPOINTS.LOGIN;
};

export const fetchWithAuth = async (url, options = {}) => {
  let accessToken = getToken(TOKEN_KEYS.ACCESS);
  
  if (!accessToken) {
    throw new AuthError('No access token available', 401);
  }

  const createHeaders = (token) => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...options.headers,
  });

  try {
    let response = await fetch(url, {
      ...options,
      headers: createHeaders(accessToken),
    });

    if (response.status === 401) {
      try {
        accessToken = await refreshAccessToken();
        response = await fetch(url, {
          ...options,
          headers: createHeaders(accessToken),
        });
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError.message);
        handleAuthFailure();
        throw refreshError;
      }
    }

    return response;
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }
    throw new Error(`Fetch error: ${error.message}`);
  }
};

export default fetchWithAuth;