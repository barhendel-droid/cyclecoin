export interface User {
    uid: string;
    email: string;
}

// In-memory user store for the demo
const users: { [email: string]: { passwordHash: string, user: User } } = {
    'user@example.com': { passwordHash: 'password123', user: { uid: 'user123', email: 'user@example.com' } },
    'partner@example.com': { passwordHash: 'password123', user: { uid: 'partner123', email: 'partner@example.com' } },
};

const SESSION_STORAGE_KEY = 'circlecoin_user';

class MockAuth {
    private _currentUser: User | null = null;

    constructor() {
        const savedUser = sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (savedUser) {
            this._currentUser = JSON.parse(savedUser);
        }
    }

    get currentUser(): User | null {
        return this._currentUser;
    }

    async signInWithEmail(email: string, password: string): Promise<{ user: User }> {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const storedUser = users[email];
                if (storedUser && storedUser.passwordHash === password) {
                    this._currentUser = storedUser.user;
                    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(this._currentUser));
                    resolve({ user: this._currentUser });
                } else {
                    reject(new Error("Authentication failed: Invalid credentials."));
                }
            }, 500);
        });
    }

    async signUpWithEmail(email: string, password: string): Promise<{ user: User }> {
         return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (users[email]) {
                    reject(new Error("Authentication failed: User already exists."));
                    return;
                }
                const uid = `user_${Date.now()}`;
                const newUser: User = { uid, email };
                users[email] = { passwordHash: password, user: newUser };
                this._currentUser = newUser;
                sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(this._currentUser));
                resolve({ user: this._currentUser });
            }, 500);
        });
    }

    signOut(): void {
        this._currentUser = null;
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
}

export const mockAuth = new MockAuth();
