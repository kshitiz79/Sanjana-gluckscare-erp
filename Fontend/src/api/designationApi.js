import BASE_URL from "../BaseUrl/baseUrl";

// Get all designations
export const fetchDesignations = async () => {
  const res = await fetch(`${BASE_URL}/api/designations`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch designations');
  }
  const data = await res.json();
  return data.success ? data.data : [];
};

// Get designation by ID
export const fetchDesignationById = async (id) => {
  const res = await fetch(`${BASE_URL}/api/designations/${id}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch designation');
  }
  const data = await res.json();
  return data.success ? data.data : null;
};

// Create new designation
export const createDesignation = async (designationData) => {
  const res = await fetch(`${BASE_URL}/api/designations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(designationData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to create designation');
  }
  const data = await res.json();
  return data;
};

// Update designation
export const updateDesignation = async (id, designationData) => {
  const res = await fetch(`${BASE_URL}/api/designations/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(designationData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to update designation');
  }
  const data = await res.json();
  return data;
};

// Delete designation
export const deleteDesignation = async (id) => {
  const res = await fetch(`${BASE_URL}/api/designations/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to delete designation');
  }
  const data = await res.json();
  return data;
};