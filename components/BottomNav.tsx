
import React from 'react';
import { Home, Camera, ShoppingCart } from 'lucide-react';

interface BottomNavProps {
  activeScreen: 'home' | 'scan' | 'redeem';
  setActiveScreen: (screen: 'home' | 'scan' | 'redeem') => void;
}

const NavItem: React.FC<{
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon: Icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${
      isActive ? 'text-cyan-400' : 'text-gray-400 hover:text-white'
    }`}
  >
    <Icon size={24} className="mb-1" />
    <span className="text-xs font-medium">{label}</span>
  </button>
);

const BottomNav: React.FC<BottomNavProps> = ({ activeScreen, setActiveScreen }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-gray-800 border-t border-gray-700 flex justify-around items-center md:max-w-md md:mx-auto md:rounded-t-xl">
      <NavItem
        icon={Home}
        label="Wallet"
        isActive={activeScreen === 'home'}
        onClick={() => setActiveScreen('home')}
      />
      <NavItem
        icon={Camera}
        label="Earn"
        isActive={activeScreen === 'scan'}
        onClick={() => setActiveScreen('scan')}
      />
      <NavItem
        icon={ShoppingCart}
        label="Redeem"
        isActive={activeScreen === 'redeem'}
        onClick={() => setActiveScreen('redeem')}
      />
    </div>
  );
};

export default BottomNav;