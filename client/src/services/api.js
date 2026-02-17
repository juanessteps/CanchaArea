// Use environment variable or default to localhost
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getAuthHeader() {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
}

export async function getCanchas(filters = {}) {
    const query = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_URL}/canchas?${query}`);
    if (!response.ok) {
        throw new Error('Failed to fetch canchas');
    }
    return response.json();
}

export async function createReservation(reservationData) {
    const response = await fetch(`${API_URL}/reservar`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...getAuthHeader()
        },
        body: JSON.stringify(reservationData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Failed to create reservation');
    }

    return data;
}
