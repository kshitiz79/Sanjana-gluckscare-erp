// src/api/stockistApi.js

import BASE_URL from "../BaseUrl/baseUrl";

export const fetchStockists = async () => {
  const res = await fetch(`${BASE_URL}/api/stockists`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch stockists');
  }
  const data = await res.json();
  
  // Handle response format
  if (data.success && data.data) {
    return data.data;
  } else if (Array.isArray(data)) {
    return data;
  } else {
    return data.stockists || [];
  }
};

export const getStockistById = async (id) => {
  const res = await fetch(`${BASE_URL}/api/stockists/${id}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch stockist details');
  }
  const data = await res.json();
  
  // Handle response format
  if (data.success && data.data) {
    return data.data;
  } else {
    return data;
  }
};

/**
 * Update an existing stockist by ID
 */
export const updateStockist = async (id, stockistData) => {
  const res = await fetch(`${BASE_URL}/api/stockists/${id}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(stockistData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to update stockist');
  }
  const result = await res.json();
  return result.data || result;
};


export const createStockist = async (stockistData) => {
  const res = await fetch(`${BASE_URL}/api/stockists`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(stockistData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to create stockist');
  }
  const result = await res.json();
  return result.data || result;
};





export const deleteStockist = async (id) => {
  const res = await fetch(`${BASE_URL}/api/stockists/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to delete stockist');
  }
  const result = await res.json();
  return result.data || result;
};






export const scheduleStockistVisit = async (visitData) => {
  const res = await fetch(`${BASE_URL}/api/stockists/visits`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(visitData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to schedule visit');
  }
  const result = await res.json();
  return result.data || result;
};






export const fetchStockistVisits = async (userId) => {
  const res = await fetch(`${BASE_URL}/api/stockists/visits/user/${userId}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch visits');
  }
  const result = await res.json();
  return result.data || result;
};






export const confirmStockistVisit = async (visitId, locationData) => {
  const res = await fetch(`${BASE_URL}/api/stockists/visits/${visitId}/confirm`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(locationData),
  });
  
  const data = await res.json();
  console.log('API Response:', data);
  
  if (!res.ok) {
    throw new Error(data.message || 'Failed to confirm visit');
  }
  
  // Check if the response indicates success
  if (!data.success) {
    throw new Error(data.message || 'Visit confirmation failed');
  }
  
  return data;
};

export const fetchStockistsByHeadOffice = async (headOfficeId) => {
  const res = await fetch(`${BASE_URL}/api/stockists/by-head-office/${headOfficeId}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch stockists for head office');
  }
  const data = await res.json();
  
  // Handle response format
  if (Array.isArray(data)) {
    return data;
  } else if (data.success && data.data) {
    return data.data;
  } else {
    return data.stockists || [];
  }
};

export const fetchStockistsByMultipleHeadOffices = async (headOfficeIds) => {
  try {
    const allStockists = [];
    for (const headOfficeId of headOfficeIds) {
      const stockists = await fetchStockistsByHeadOffice(headOfficeId);
      allStockists.push(...stockists);
    }
    return allStockists;
  } catch (error) {
    throw new Error(error.message || 'Failed to fetch stockists from head offices');
  }
};

// NEW: Get stockists for current user's head offices (using token)
export const fetchMyStockists = async () => {
  const res = await fetch(`${BASE_URL}/api/stockists/my-stockists`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch your stockists');
  }
  const data = await res.json();
  
  // Handle response format
  if (data.success && data.data) {
    return data.data;
  } else if (Array.isArray(data)) {
    return data;
  } else {
    return data.stockists || [];
  }
};