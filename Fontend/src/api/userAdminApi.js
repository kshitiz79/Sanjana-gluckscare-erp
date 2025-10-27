// src/api/userAdminApi.js
import BASE_URL from "../BaseUrl/baseUrl";

export async function updateUserPassword(userId, newPassword) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/api/users/${userId}/password`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ password: newPassword })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to update password');
  }

  return await response.json();
}
