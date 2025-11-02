import { User } from '@/types/auth';

export const storage = {
    // Users
    getUsers: (): User[] => {
        if (typeof window === 'undefined') return [];
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
    },

    setUsers: (users: User[]): void => {
        if (typeof window === 'undefined') return;
        localStorage.setItem('users', JSON.stringify(users));
    },

    // Current User
    getCurrentUser: (): User | null => {
        if (typeof window === 'undefined') return null;
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    },

    setCurrentUser: (user: User | null): void => {
        if (typeof window === 'undefined') return;
        localStorage.setItem('currentUser', JSON.stringify(user));
    },

    // Password
    getPassword: (email: string): string | null => {
        if (typeof window === 'undefined') return null;
        return localStorage.getItem(`pwd_${email}`);
    },

    setPassword: (email: string, password: string): void => {
        if (typeof window === 'undefined') return;
        localStorage.setItem(`pwd_${email}`, password);
    },

    // Clear all
    clearAll: (): void => {
        if (typeof window === 'undefined') return;
        localStorage.clear();
    }
};