import React, { useState } from 'react';
import BottomNav from '../components/BottomNav';
import HomeScreen from './HomeScreen';
import ScanScreen from './ScanScreen';
import RedeemScreen from './RedeemScreen';
import { useCircleCoin } from '../context/CycleCoinContext';
import { LogOut } from 'lucide-react';

type Screen = 'home' | 'scan' | 'redeem';

const UserApp: React.FC = () => {
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const { signOut, user } = useCircleCoin();

  const renderScreen = () => {
    switch (activeScreen) {
      case 'home':
        return <HomeScreen />;
      case 'scan':
        return <ScanScreen onScanSuccess={() => setActiveScreen('home')} />;
      case 'redeem':
        return <RedeemScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-900 text-white font-sans md:max-w-md md:mx-auto md:shadow-2xl md:shadow-cyan-500/10">
      <header className="absolute top-0 right-0 p-4 z-10">
        <button onClick={signOut} className="flex items-center text-gray-400 hover:text-white transition-colors">
          <LogOut size={18} className="mr-1" />
          <span className="text-sm">Logout</span>
        </button>
      </header>
      <main className="pb-20">
        {renderScreen()}
      </main>
      <BottomNav activeScreen={activeScreen} setActiveScreen={setActiveScreen} />
    </div>
  );
};

export default UserApp;