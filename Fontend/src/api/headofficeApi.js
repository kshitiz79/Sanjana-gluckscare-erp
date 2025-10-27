// src/api/headofficeApi.js

import BASE_URL from "../BaseUrl/baseUrl";

/**
 * Fetch all head offices.
 */
export const fetchHeadOffices = async () => {
  const res = await fetch(`${BASE_URL}/api/headoffices`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch head offices');
  }
  const result = await res.json();
  // Normalize data by mapping id to _id
  const normalizedData = Array.isArray(result.data)
    ? result.data.map(office => ({
        ...office,
        _id: office.id, // Add _id based on id
      }))
    : [];
  return normalizedData;
};
/**
 * Fetch head office by ID.
 */
export const fetchHeadOfficeById = async (id) => {
  const res = await fetch(`${BASE_URL}/api/headoffices/${id}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch head office');
  }
  const result = await res.json();
  return result.data;
};

/**
 * Create a new head office.
 */
export const createHeadOffice = async (data) => {
  const res = await fetch(`${BASE_URL}/api/headoffices`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to create head office');
  }
  const result = await res.json();
  return result.data;
};

/**
 * Update an existing head office.
 */
export const updateHeadOffice = async (id, updatedData) => {
  const res = await fetch(`${BASE_URL}/api/headoffices/${id}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(updatedData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to update head office');
  }
  const result = await res.json();
  return result.data;
};

/**
 * Delete a head office.
 */
export const deleteHeadOffice = async (id) => {
  const res = await fetch(`${BASE_URL}/api/headoffices/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to delete head office');
  }
  const result = await res.json();
  return result.data;
};