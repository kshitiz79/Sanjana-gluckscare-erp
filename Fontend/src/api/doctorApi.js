import BASE_URL from "../BaseUrl/baseUrl";

export const fetchDoctors = async () => {
  const res = await fetch(`${BASE_URL}/api/doctors`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch doctors');
  }
  const data = await res.json();

  // Handle both old and new response formats
  if (data.success && data.data) {
    return data.data; // New standardized format
  } else if (Array.isArray(data)) {
    return data; // Old format - direct array
  } else {
    return data.Data || data.doctors || []; // Other possible formats
  }
};

export const getDoctorById = async (id) => {
  const res = await fetch(`${BASE_URL}/api/doctors/${id}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch doctor details');
  }
  const data = await res.json();

  // Handle response format
  if (data.success && data.data) {
    return data.data;
  } else {
    return data;
  }
};

export const createDoctor = async (doctorData) => {
  const res = await fetch(`${BASE_URL}/api/doctors`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(doctorData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to create doctor');
  }
  const result = await res.json();
  return result.data || result;
};

export const updateDoctor = async (id, updatedData) => {
  const res = await fetch(`${BASE_URL}/api/doctors/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(updatedData),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to update doctor');
  }
  const result = await res.json();
  return result.data || result;
};

export const deleteDoctor = async (id) => {
  const res = await fetch(`${BASE_URL}/api/doctors/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to delete doctor');
  }
  const result = await res.json();
  return result.data || result;
};

export const fetchDoctorsByHeadOffice = async (headOfficeId) => {
  const res = await fetch(`${BASE_URL}/api/doctors/by-head-office/${headOfficeId}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to fetch doctors for head office');
  }
  const data = await res.json();

  // Handle response format
  if (Array.isArray(data)) {
    return data;
  } else if (data.success && data.data) {
    return data.data;
  } else {
    return data.doctors || [];
  }
};

export const fetchDoctorsByMultipleHeadOffices = async (headOfficeIds) => {
  try {
    const allDoctors = [];
    for (const headOfficeId of headOfficeIds) {
      const doctors = await fetchDoctorsByHeadOffice(headOfficeId);
      allDoctors.push(...doctors);
    }
    return allDoctors;
  } catch (error) {
    throw new Error(error.message || 'Failed to fetch doctors from head offices');
  }
};

// NEW: Get doctors for current user's head offices (using token)
export const fetchMyDoctors = async () => {
  const url = `${BASE_URL}/api/doctors/my-doctors`;
  // Fetching my doctors from URL

  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'Content-Type': 'application/json',
    },
  });

  // API response status

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: 'Unknown error' }));
    // API Error
    throw new Error(errorData.message || 'Failed to fetch your doctors');
  }

  const data = await res.json();
  // API Response received

  // Handle response format
  if (data.success && data.data) {
    return data.data;
  } else if (Array.isArray(data)) {
    return data;
  } else {
    return data.doctors || [];
  }
};