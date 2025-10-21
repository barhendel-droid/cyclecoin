import { User } from './mockAuth';
import { Transaction } from '../types';

// --- In-memory Firestore Database ---
interface UserDoc {
    uid: string;
    email: string;
    displayName: string;
    coinBalance: number;
    activeChallenge: {
        baseObject: string;
        validationObject: string;
    } | null;
}
interface VoucherDoc {
    id: string;
    points: number;
    isUsed: boolean;
    storeId: string;
}

interface DB {
    users: { [uid: string]: UserDoc };
    transactions: Transaction[];
    vouchers: { [id: string]: VoucherDoc };
}

const db: DB = {
    users: {
        'user123': { 
            uid: 'user123', 
            email: 'user@example.com', 
            displayName: 'Demo User',
            coinBalance: 150,
            activeChallenge: null 
        },
        'partner123': {
            uid: 'partner123',
            email: 'partner@example.com',
            displayName: 'Demo Partner',
            coinBalance: 0,
            activeChallenge: null
        }
    },
    transactions: [
        { id: '1', description: 'מיחזור חולצות', amount: 10, timestamp: Date.now(), type: 'ai_challenge', userId: 'user123' },
        { id: '2', description: 'שובר למשחק', amount: -50, timestamp: Date.now() - 86400000, type: 'redeem', userId: 'user123' },
    ],
    vouchers: {},
};
// --- End Database ---

// --- Real-time Subscription System ---
type Listener<T> = (data: T) => void;
const listeners: { [path: string]: Set<Listener<any>> } = {};

const subscribe = <T>(path: string, callback: Listener<T>): (() => void) => {
    if (!listeners[path]) {
        listeners[path] = new Set();
    }
    listeners[path].add(callback);
    return () => {
        listeners[path]?.delete(callback);
    };
};

const notify = (path: string, data: any) => {
    listeners[path]?.forEach(listener => listener(data));
};
// --- End Subscription System ---

// --- Firestore Mock Functions ---
export const onUserDocumentSnapshot = (uid: string, callback: Listener<UserDoc | null>): (() => void) => {
    const path = `users/${uid}`;
    // Immediately call with current data
    callback(db.users[uid] || null);
    return subscribe(path, callback);
};

export const onTransactionsSnapshot = (uid: string, callback: Listener<Transaction[]>): (() => void) => {
    const path = `transactions/${uid}`;
    const getUserTransactions = () => db.transactions.filter(t => t.userId === uid).sort((a,b) => b.timestamp - a.timestamp);
    callback(getUserTransactions());
    return subscribe(path, () => callback(getUserTransactions()));
};

export const getDocument = async <T>(path: string): Promise<T | null> => {
    const [collection, id] = path.split('/');
    // @ts-ignore
    const doc = db[collection]?.[id] || null;
    return Promise.resolve(doc ? { ...doc } as T : null);
};

export const updateDocument = async (path: string, updates: object): Promise<void> => {
    const [collection, id] = path.split('/');
    // @ts-ignore
    if (db[collection]?.[id]) {
        // @ts-ignore
        Object.assign(db[collection][id], updates);
        // @ts-ignore
        notify(path, { ...db[collection][id] });

        // If user balance is updated, also notify transaction listeners in case a tx caused it
        if (collection === 'users') {
             notify(`transactions/${id}`, null); // data is not used, just triggers refetch
        }
    }
    return Promise.resolve();
};

export const addDocument = async <T extends {id: string}>(collection: keyof DB, data: T): Promise<T> => {
    if (collection === 'transactions') {
        db.transactions.push(data as unknown as Transaction);
    } else {
         // @ts-ignore
        db[collection][data.id] = data;
    }
    // @ts-ignore - notify any collection-wide listeners if needed
    // notify(collection, ...); 
    
    // For transactions, we notify the specific user's transaction list
    if ('userId' in data) {
         notify(`transactions/${data.userId}`, null);
    }

    return Promise.resolve(data);
}

// Helper to create a new user document on sign up
export const createNewUserDocument = (user: User) => {
    if (!db.users[user.uid]) {
        db.users[user.uid] = {
            uid: user.uid,
            email: user.email,
            displayName: user.email.split('@')[0],
            coinBalance: 0,
            activeChallenge: null
        };
        notify(`users/${user.uid}`, db.users[user.uid]);
    }
};