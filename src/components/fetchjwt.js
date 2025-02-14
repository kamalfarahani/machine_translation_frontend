// jwt friendly fetching


export const fetchWithAuth = async (url, options = {}) => {  
    // Get the access token and refresh token from either sessionStorage or localStorage
    let accessToken = sessionStorage.getItem('access_token') || localStorage.getItem('access_token');
    const refreshToken = sessionStorage.getItem('refresh_token') || localStorage.getItem('refresh_token');

    // Function to determine which storage is being used
    const getStorageType = (key) => {
        return sessionStorage.getItem(key) ? sessionStorage : localStorage;
    };

    // Function to refresh the access token
    const refreshAccessToken = async () => {
      const refreshResponse = await fetch(`${import.meta.env.VITE_API_URL}/auth/token/refresh/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh: refreshToken }),
      });
  
      if (refreshResponse.ok) {
        const { access: newAccessToken } = await refreshResponse.json();
        // Store the access token in the storage type being used
        getStorageType('access_token').setItem('access_token', newAccessToken);
        return newAccessToken;
      } else {
        // If refresh fails, redirect to login or handle accordingly
        window.location.href = '/login';
        throw new Error('Failed to refresh token');
      }
    };
  
    // Add authorization header
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
      ...options.headers,
    };
  
    // First attempt to fetch the resource
    let response = await fetch(url, { ...options, headers });
  
    // If the response is 401 Unauthorized, try refreshing the token and retry the request
    if (response.status === 401) {
      try {
        // Refresh the access token
        accessToken = await refreshAccessToken();
  
        // Update the headers with the new access token
        headers['Authorization'] = `Bearer ${accessToken}`;
  
        // Retry the original request with the new access token
        response = await fetch(url, { ...options, headers });
      } catch (error) {
        console.error('Error refreshing token:', error);
        throw error; // Propagate the error if token refresh fails
      }
    }
  
    return response;
  };

export default fetchWithAuth;