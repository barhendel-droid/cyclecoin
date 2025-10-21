import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { Transaction } from '../types';
import { User, mockAuth } from '../firebase/mockAuth';
import { onUserDocumentSnapshot, onTransactionsSnapshot } from '../firebase/mockFirestore';

interface CircleCoinContextType {
  balance: number;
  transactions: Transaction[];
  user: User;
  signOut: () => void;
}

const CycleCoinContext = createContext<CircleCoinContextType | undefined>(undefined);

interface CycleCoinProviderProps {
  children: ReactNode;
  user: User;
  onSignOut: (user: User | null) => void;
}

export const CycleCoinProvider: React.FC<CycleCoinProviderProps> = ({ children, user, onSignOut }) => {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (!user) return;

    // Subscribe to user document for balance updates
    const unsubscribeUser = onUserDocumentSnapshot(user.uid, (data) => {
      if (data) {
        setBalance(data.coinBalance);
      }
    });

    // Subscribe to transactions collection
    const unsubscribeTransactions = onTransactionsSnapshot(user.uid, (txs) => {
      setTransactions(txs);
    });

    return () => {
      unsubscribeUser();
      unsubscribeTransactions();
    };
  }, [user]);
  
  const signOut = () => {
    mockAuth.signOut();
    onSignOut(null);
  }

  const value = { balance, transactions, user, signOut };

  return (
    <CycleCoinContext.Provider value={value}>
      {children}
    </CycleCoinContext.Provider>
  );
};

export const useCircleCoin = (): CircleCoinContextType => {
  const context = useContext(CycleCoinContext);
  if (context === undefined) {
    throw new Error('useCircleCoin must be used within a CycleCoinProvider');
  }
  return context;
};