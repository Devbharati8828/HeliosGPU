/**
 * HelioScope API Client
 * Wraps browser fetch to communicate with the Express backend.
 */
// Uses VITE_API_URL in production (e.g. Render backend), Vite proxy in dev when unset
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const BASE_URL = `${API_BASE}/api/v1`;

async function fetchAPI(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  try {
    const response = await fetch(url, { ...options, credentials: 'include', headers });
    const data = await response.json();
    
    if (!response.ok || !data.success) {
      const errorMsg = data?.error?.message || 'API request failed';
      throw new Error(errorMsg);
    }
    
    return data.data;
  } catch (err) {
    console.error(`[API Error] ${endpoint}:`, err);
    throw err;
  }
}

export const apiClient = {
  locations: {
    search: (query) => 
      fetchAPI(`/locations/search?q=${encodeURIComponent(query)}`),
      
    create: (locationData) => 
      fetchAPI('/locations', {
        method: 'POST',
        body: JSON.stringify(locationData),
      }),
  },
  
  solar: {
    getDay: (lat, lon, dateStr, timeStr, locationId = null) => {
      let qs = `lat=${lat}&lon=${lon}&date=${dateStr}&time=${timeStr}`;
      if (locationId) qs += `&location_id=${locationId}`;
      return fetchAPI(`/solar/day?${qs}`);
    },
  },
  
  terrain: {
    getSources: () => fetchAPI('/terrain/sources'),
  },

  analysis: {
    createSession: (data) => 
      fetchAPI('/analysis', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
      
    submitResult: (analysisId, resultData) => 
      fetchAPI(`/analysis/${analysisId}/result`, {
        method: 'POST',
        body: JSON.stringify(resultData),
      }),
  }
};
