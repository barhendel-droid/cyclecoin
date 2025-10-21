import React from 'react';
import { useCircleCoin } from '../context/CycleCoinContext';
import { Transaction } from '../types';
import { PlusCircle, MinusCircle } from 'lucide-react';

const TransactionItem: React.FC<{ transaction: Transaction }> = ({ transaction }) => {
  const isPositive = transaction.amount > 0;
  return (
    <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
      <div className="flex items-center">
        {isPositive ? (
          <PlusCircle className="w-6 h-6 text-green-400 mr-4" />
        ) : (
          <MinusCircle className="w-6 h-6 text-red-400 mr-4" />
        )}
        <div>
          <p className="font-semibold text-white">{transaction.description}</p>
          <p className="text-sm text-gray-400">{new Date(transaction.timestamp).toLocaleDateString('he-IL')}</p>
        </div>
      </div>
      <p className={`font-bold text-lg ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
        {isPositive ? '+' : ''}{transaction.amount}
      </p>
    </div>
  );
};

const HomeScreen: React.FC = () => {
  const { balance, transactions, user } = useCircleCoin();

  return (
    <div className="p-6 pt-20">
      <header className="text-center mb-10">
        <p className="text-sm text-gray-400">Hello, {user.email}</p>
        <h1 className="text-lg font-medium text-gray-400 mb-2">Current Balance</h1>
        <div className="text-6xl font-bold text-cyan-400 tracking-tight">
            {balance.toLocaleString()}
        </div>
        <p className="text-xl font-semibold text-white mt-1">Coines</p>
      </header>
      
      <section>
        <h2 className="text-xl font-bold mb-4 text-white">Transaction History</h2>
        <div className="space-y-3">
          {transactions.length > 0 ? (
            transactions.map(tx => <TransactionItem key={tx.id} transaction={tx} />)
          ) : (
            <p className="text-center text-gray-500 py-8">No transactions to display.</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomeScreen;