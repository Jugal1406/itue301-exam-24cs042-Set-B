const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const TOKEN_KEY = 'medislot_token';
export const USER_KEY = 'medislot_user';

const request = async (endpoint, { method = 'GET', body, token } = {}) => {
  const authToken = token || localStorage.getItem(TOKEN_KEY);
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401 && authToken) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event('medislot:unauthorized'));
    }

    const error = new Error(
      data?.message || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
};

export const registerUser = (payload) =>
  request('/auth/register', { method: 'POST', body: payload });

export const loginUser = (payload) =>
  request('/auth/login', { method: 'POST', body: payload });

export const getDoctors = () => request('/doctors');

export const toggleDoctorAvailability = (doctorId) =>
  request(`/doctors/${doctorId}`, { method: 'PATCH' });

export const bookAppointment = (payload) =>
  request('/appointments', { method: 'POST', body: payload });

export const getMyAppointments = () => request('/appointments/my');

export const getDoctorAppointments = () => request('/appointments/doctor');

export const cancelAppointment = (appointmentId) =>
  request(`/appointments/${appointmentId}/cancel`, { method: 'PATCH' });

export const updateAppointmentStatus = (appointmentId, status) =>
  request(`/appointments/${appointmentId}/status`, {
    method: 'PATCH',
    body: { status },
  });
