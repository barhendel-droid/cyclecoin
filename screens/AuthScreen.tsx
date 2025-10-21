import React, { useState } from 'react';
import { mockAuth, User } from '../firebase/mockAuth';

interface AuthScreenProps {
  onAuthChange: (user: User | null) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthChange }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // כניסה ישירה ללא סיסמה
      const result = await mockAuth.signInWithEmail(email, 'password123');
      onAuthChange(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'התרחשה שגיאה');
    } finally {
      setLoading(false);
    }
  };

  // כניסה מהירה
  const quickLogin = async (userEmail: string) => {
    setLoading(true);
    try {
      const result = await mockAuth.signInWithEmail(userEmail, 'password123');
      onAuthChange(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'התרחשה שגיאה');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-gray-800 rounded-lg shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-cyan-400 mb-2">Coine</h1>
            <p className="text-gray-400">
              Welcome to the App
            </p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => quickLogin('user@example.com')}
              disabled={loading}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-4 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg"
            >
              {loading ? 'Loading...' : 'Enter the System'}
            </button>

            {error && (
              <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-4 py-3 rounded-lg text-sm text-center">
                {error}
              </div>
            )}
          </div>

          <div className="mt-8 p-4 bg-gray-700 rounded-lg">
            <p className="text-xs text-gray-300 text-center">
              📱 Demo Version - Fleiatech Gaming Presentation
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;

