import BASE_URL from "../BaseUrl/baseUrl";

// Fetch all states
export const fetchStates = async () => {
  const res = await fetch(`${BASE_URL}/api/states`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch states');
  }
  const result = await res.json();
  return result.data || [];
};

// Create a new state
export const createState = async (stateData) => {
  const res = await fetch(`${BASE_URL}/api/states`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(stateData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to create state');
  }
  const result = await res.json();
  return result.data;
};

// Update a state
export const updateState = async (id, stateData) => {
  const res = await fetch(`${BASE_URL}/api/states/${id}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(stateData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to update state');
  }
  const result = await res.json();
  return result.data;
};

// Delete a state
export const deleteState = async (id) => {
  const res = await fetch(`${BASE_URL}/api/states/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to delete state');
  }
  const result = await res.json();
  return result.data;
};

// Get state by ID
export const fetchStateById = async (id) => {
  const res = await fetch(`${BASE_URL}/api/states/${id}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch state');
  }
  const result = await res.json();
  return result.data;
};