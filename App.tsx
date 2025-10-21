import React, { useState } from 'react';
import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import { CycleCoinProvider } from './context/CycleCoinContext';
import UserApp from './screens/UserApp';
import PartnerPortal from './screens/PartnerPortal';
import AuthScreen from './screens/AuthScreen';
import { mockAuth, User } from './firebase/mockAuth';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(mockAuth.currentUser);

  const handleAuthChange = (user: User | null) => {
    setCurrentUser(user);
  };

  if (!currentUser) {
    return <AuthScreen onAuthChange={handleAuthChange} />;
  }

  return (
    <CycleCoinProvider user={currentUser} onSignOut={handleAuthChange}>
      <HashRouter>
        <div className="min-h-screen bg-gray-900 text-white">
          <Routes>
            <Route path="/" element={<UserApp />} />
            <Route path="/partner" element={<PartnerPortal />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </HashRouter>
    </CycleCoinProvider>
  );
}

const NotFound = () => (
    <div className="flex flex-col items-center justify-center h-screen text-center p-4">
        <h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1>
        <p className="mb-8">The page you are looking for does not exist.</p>
        <div className="space-x-4">
            <Link to="/" className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded">
                Go to User App
            </Link>
            <Link to="/partner" className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded">
                Go to Partner Portal
            </Link>
        </div>
    </div>
);


export default App;