const API_BASE = 'http://localhost:5000/api';

const SlotPointAPI = {
    // 1. Login & Register (PostgreSQL માંથી ચેક કરશે)
    async login(email, password) {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (data.success) {
            localStorage.setItem('slotpoint_current_user', JSON.stringify(data.user));
        }
        return data;
    },

    async register(userData) {
        const res = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        return await res.json();
    },

    // 2. Live Dashboard Data (PostgreSQL માંથી લાઈવ આંકડા)
    async getLiveStats() {
        const res = await fetch(`${API_BASE}/dashboard/live-stats`);
        return await res.json();
    },

    // 3. કોઈપણ ડેટા લાવવા (GET) અને સેવ કરવા (POST) માટે
    async get(endpoint) {
        const res = await fetch(`${API_BASE}${endpoint}`);
        return await res.json();
    },

    async post(endpoint, body) {
        const res = await fetch(`${API_BASE}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        return await res.json();
    }
};
