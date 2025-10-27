// frontend/src/api/pdfApi.js
import BASE_URL from "../BaseUrl/baseUrl";

const API_URL = `${BASE_URL}/api/pdfs`;

export const createPdf = async (formData) => {
  const res = await fetch(API_URL, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Error uploading PDF.');
  }

  return await res.json();
};

export const getPdfs = async () => {
  const res = await fetch(API_URL);
  if (!res.ok) {
    throw new Error("Failed to fetch PDFs");
  }
  const data = await res.json();
  return data.data.map(pdf => ({
    ...pdf,
    _id: pdf.id
  }));
};

export const getPdfSignedUrl = async (id) => {
  if (!BASE_URL) {
    throw new Error('BASE_URL is not set in frontend BaseUrl/baseUrl.');
  }

  const requestUrl = `${API_URL}/${id}/signed-url`;

  let res;
  try {
    res = await fetch(requestUrl);
  } catch (fetchErr) {
    // network/invalid-URL error will surface here (invalid URL will throw)
    throw new Error(`Network or invalid request URL: ${fetchErr.message}`);
  }

  // If server returns non-JSON error body, try to show it
  if (!res.ok) {
    let errorText;
    try {
      const json = await res.json();
      errorText = json.message || JSON.stringify(json);
    } catch (e) {
      errorText = await res.text().catch(() => res.statusText || 'Unknown error');
    }
    throw new Error(`Server returned ${res.status}: ${errorText}`);
  }

  const payload = await res.json();

  if (!payload || !payload.data || !payload.data.signedUrl) {
    throw new Error('Server response missing signedUrl.');
  }

  let url = payload.data.signedUrl;

  // Normalize: if value starts with '//' or missing protocol, add https
  if (url.startsWith('//')) {
    url = 'https:' + url;
  } else if (!/^https?:\/\//i.test(url)) {
    // if it's missing protocol but looks like a host/path, prepend https://
    url = 'https://' + url;
  }

  // Validate URL using URL constructor
  try {
    // eslint-disable-next-line no-new
    new URL(url);
  } catch (err) {
    throw new Error(`Received invalid signed URL from server: ${url}`);
  }

  return url;
};
export const deletePdf = async (id) => {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Error deleting PDF.');
  }
  return await res.json();
};

export const updatePdf = async (id, data) => {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Error updating PDF.');
  }
  return await res.json();
};



