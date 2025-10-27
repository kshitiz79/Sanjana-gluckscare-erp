import BASE_URL from "../BaseUrl/baseUrl";

export const fetchChemists = async () => {
  const res = await fetch(`${BASE_URL}/api/chemists`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch chemists');
  }
  const data = await res.json();
  
  // Handle response format - backend now returns { success: true, data: [...] }
  if (data.success && data.data) {
    return data.data;
  } else if (Array.isArray(data)) {
    return data;
  } else {
    return data.chemists || [];
  }
};

export const getChemistById = async (id) => {
  const res = await fetch(`${BASE_URL}/api/chemists/${id}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch chemist details');
  }
  const data = await res.json();
  
  // Handle response format - backend now returns { success: true, data: {...} }
  if (data.success && data.data) {
    return data.data;
  } else {
    return data;
  }
};

export const createChemist = async (chemistData) => {
  const res = await fetch(`${BASE_URL}/api/chemists`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(chemistData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to create chemist');
  }
  const result = await res.json();
  // Handle response format - backend now returns { success: true, data: {...} }
  return result.data || result;
};

export const deleteChemist = async (id) => {
  const res = await fetch(`${BASE_URL}/api/chemists/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to delete chemist');
  }
  const result = await res.json();
  // Handle response format - backend now returns { success: true, data: {...} }
  return result.data || result;
};

export const scheduleChemistVisit = async (visitData) => {
  const res = await fetch(`${BASE_URL}/api/chemists/visits`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(visitData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to schedule visit');
  }
  const result = await res.json();
  return result.data || result;
};

export const fetchChemistVisits = async (userId) => {
  const res = await fetch(`${BASE_URL}/api/chemists/visits/user/${userId}`);
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch visits');
  }
  const result = await res.json();
  return result.data || result;
};

export const confirmChemistVisit = async (visitId, locationData) => {
  const res = await fetch(`${BASE_URL}/api/chemists/visits/${visitId}/confirm`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(locationData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to confirm visit');
  }
  const result = await res.json();
  return result.data || result;
};


export const updateChemist = async (id, chemistData) => {
  const res = await fetch(`${BASE_URL}/api/chemists/${id}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(chemistData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to update chemist');
  }
  const result = await res.json();
  // Handle response format - backend now returns { success: true, data: {...} }
  return result.data || result;
};

export const fetchChemistsByHeadOffice = async (headOfficeId) => {
  const res = await fetch(`${BASE_URL}/api/chemists/by-head-office/${headOfficeId}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch chemists for head office');
  }
  const data = await res.json();
  
  // Handle response format - backend now returns { success: true, data: [...] }
  if (Array.isArray(data)) {
    return data;
  } else if (data.success && data.data) {
    return data.data;
  } else if (data.Data) {
    return data.Data;
  } else {
    return data.chemists || [];
  }
};

export const fetchChemistsByMultipleHeadOffices = async (headOfficeIds) => {
  try {
    const allChemists = [];
    for (const headOfficeId of headOfficeIds) {
      const chemists = await fetchChemistsByHeadOffice(headOfficeId);
      allChemists.push(...chemists);
    }
    return allChemists;
  } catch (error) {
    throw new Error(error.message || 'Failed to fetch chemists from head offices');
  }
};

// NEW: Get chemists for current user's head offices (using token)
export const fetchMyChemists = async () => {
  const res = await fetch(`${BASE_URL}/api/chemists/my-chemists`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch your chemists');
  }
  const data = await res.json();
  
  // Handle response format - backend now returns { success: true, data: [...] }
  if (data.success && data.data) {
    return data.data;
  } else if (Array.isArray(data)) {
    return data;
  } else {
    return data.chemists || [];
  }
};