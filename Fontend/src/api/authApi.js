// authApi.js

import BASE_URL from "../BaseUrl/baseUrl";



// Login user
export async function loginUser(email, password) {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    // If server responded with an error message
    const errorData = await response.json();
    throw new Error(errorData.msg || 'Invalid credentials');
  }

  return await response.json();
}
export async function registerUser(payload) {
  // Check if payload is FormData or regular object
  const isFormData = payload instanceof FormData;
  
  const response = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: isFormData ? {} : { 'Content-Type': 'application/json' },
    body: isFormData ? payload : JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.msg || 'Error creating user.');
  }

  return await response.json();
}

// ========================
// EMAIL-BASED LOGIN API FUNCTIONS
// ========================

// Check if email is registered
export async function checkEmailRegistered(email) {
  const response = await fetch(`${BASE_URL}/api/auth/check-email-registered`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.msg || 'Error checking email registration');
  }

  return data;
}

// Send OTP to email for login
export async function sendEmailOTP(email) {
  const response = await fetch(`${BASE_URL}/api/auth/send-email-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.msg || 'Error sending OTP');
  }

  return data;
}

// Verify email OTP
export async function verifyEmailOTP(email, otp) {
  const response = await fetch(`${BASE_URL}/api/auth/verify-email-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp }),
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.msg || 'Error verifying OTP');
  }

  return data;
}

// Login with email and OTP (passwordless)
export async function emailLogin(email, otp) {
  const response = await fetch(`${BASE_URL}/api/auth/email-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp }),
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.msg || 'Email login failed');
  }

  return data;
}