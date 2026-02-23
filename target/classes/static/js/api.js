const API_BASE_URL = 'http://localhost:8089/api';

class Api {
    static async request(endpoint, method = 'GET', body = null) {
        const headers = {
            'Content-Type': 'application/json'
        };

        const config = {
            method,
            headers
        };

        if (body) {
            config.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            if (!response.ok) {
                const text = await response.text();
                try {
                    const errorData = JSON.parse(text);
                    throw new Error(errorData.message || 'API Request Failed');
                } catch (e) {
                    if (text) {
                        throw new Error(text);
                    }
                    throw new Error('API Request Failed');
                }
            }
            // Handle empty responses (e.g., from DELETE)
            const text = await response.text();
            return text ? JSON.parse(text) : null;
        } catch (error) {
            console.error('API Error:', error);
            alert(error.message);
            throw error;
        }
    }

    static get(endpoint) {
        return this.request(endpoint, 'GET');
    }

    static post(endpoint, body) {
        return this.request(endpoint, 'POST', body);
    }

    static delete(endpoint) {
        return this.request(endpoint, 'DELETE');
    }
}
