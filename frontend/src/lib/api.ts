// API service for backend communication
const API_BASE = 'http://localhost:8000';

export interface User {
    user_id: string;
    username: string;
    display_name: string;
    balance: number;
}

export interface RegisterRequest {
    display_name: string;
}

export interface LoginRequest {
    user_id: string; // Can be UUID (User ID) or username
}

export interface TransferRequest {
    sender_id: string;
    receiver_username: string;
    amount: number;
}

export interface Transaction {
    id: string;
    timestamp: string;
    sender_username: string;
    receiver_username: string;
    amount: number;
    status: string;
}

// Register a new user
export const register = async (data: RegisterRequest): Promise<User> => {
    try {
        const response = await fetch(`${API_BASE}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            let errorMessage = 'Registration failed';
            try {
                const error = await response.json();
                errorMessage = error.detail || error.message || errorMessage;
            } catch (e) {
                errorMessage = `HTTP ${response.status}: ${response.statusText}`;
            }
            throw new Error(errorMessage);
        }

        return await response.json();
    } catch (error: any) {
        // Re-throw with more context if it's not already an Error
        if (error instanceof Error) {
            throw error;
        }
        throw new Error(error.message || 'Network error: Could not connect to server');
    }
};

// Login with user_id (UUID or username)
export const login = async (data: LoginRequest): Promise<User> => {
    try {
        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            let errorMessage = 'Login failed';
            try {
                const error = await response.json();
                errorMessage = error.detail || error.message || errorMessage;
            } catch (e) {
                errorMessage = `HTTP ${response.status}: ${response.statusText}`;
            }
            throw new Error(errorMessage);
        }

        return await response.json();
    } catch (error: any) {
        if (error instanceof Error) {
            throw error;
        }
        throw new Error(error.message || 'Network error: Could not connect to server');
    }
};

// Get user by ID (UUID or username)
export const getUser = async (user_id: string): Promise<User> => {
    const response = await fetch(`${API_BASE}/user/${user_id}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'User not found');
    }

    return response.json();
};

// Transfer money
export const transfer = async (data: TransferRequest): Promise<{ success: boolean; message: string; new_balance?: number }> => {
    const response = await fetch(`${API_BASE}/transfer`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Transfer failed');
    }

    return response.json();
};

// Get transactions for a user
export const getTransactions = async (user_id: string): Promise<Transaction[]> => {
    const response = await fetch(`${API_BASE}/transactions/${user_id}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to fetch transactions');
    }

    return response.json();
};

