import React, { useState } from 'react';
import { Game, RedemptionItem } from '../types';
import { useCircleCoin } from '../context/CycleCoinContext';
import { X, CheckCircle, AlertTriangle } from 'lucide-react';
import { redeemItem as redeemItemOnServer } from '../firebase/mockFunctions';

const mockGames: Game[] = [
  // Playtika Games (Featured)
  { id: 'slotomania', name: 'Slotomania', logo: 'https://picsum.photos/seed/slotomania/200', items: [
    { id: 'slot1', name: '50,000 Coins', cost: 100 },
    { id: 'slot2', name: '150,000 Coins', cost: 250 },
    { id: 'slot3', name: '500,000 Coins', cost: 700 },
  ]},
  { id: 'bingoblitz', name: 'Bingo Blitz', logo: 'https://picsum.photos/seed/bingoblitz/200', items: [
    { id: 'bingo1', name: '100 Credits', cost: 90 },
    { id: 'bingo2', name: '300 Credits', cost: 220 },
    { id: 'bingo3', name: '1,000 Credits', cost: 650 },
  ]},
  { id: 'wsop', name: 'WSOP Poker', logo: 'https://picsum.photos/seed/wsop/200', items: [
    { id: 'wsop1', name: '100,000 Chips', cost: 120 },
    { id: 'wsop2', name: '350,000 Chips', cost: 300 },
    { id: 'wsop3', name: '1,000,000 Chips', cost: 750 },
  ]},
  { id: 'caesars', name: 'Caesars Slots', logo: 'https://picsum.photos/seed/caesars/200', items: [
    { id: 'caes1', name: '75,000 Coins', cost: 110 },
    { id: 'caes2', name: '200,000 Coins', cost: 270 },
    { id: 'caes3', name: '600,000 Coins', cost: 700 },
  ]},
  { id: 'houseoffun', name: 'House of Fun', logo: 'https://picsum.photos/seed/houseoffun/200', items: [
    { id: 'hof1', name: '100,000 Coins', cost: 130 },
    { id: 'hof2', name: '300,000 Coins', cost: 320 },
    { id: 'hof3', name: '800,000 Coins', cost: 800 },
  ]},
  { id: 'solitaire', name: 'Solitaire Grand Harvest', logo: 'https://picsum.photos/seed/solitaire/200', items: [
    { id: 'sol1', name: '50,000 Coins', cost: 95 },
    { id: 'sol2', name: '150,000 Coins', cost: 240 },
    { id: 'sol3', name: '400,000 Coins', cost: 580 },
  ]},
  { id: 'bestfiends', name: 'Best Fiends', logo: 'https://picsum.photos/seed/bestfiends/200', items: [
    { id: 'bf1', name: '500 Gold', cost: 110 },
    { id: 'bf2', name: '1,500 Gold', cost: 280 },
    { id: 'bf3', name: '4,000 Gold', cost: 650 },
  ]},
  { id: 'boardkings', name: 'Board Kings', logo: 'https://picsum.photos/seed/boardkings/200', items: [
    { id: 'bk1', name: '100 Gems', cost: 100 },
    { id: 'bk2', name: '300 Gems', cost: 260 },
    { id: 'bk3', name: '800 Gems', cost: 600 },
  ]},
  
  // Popular Games
  { id: 'fortnite', name: 'Fortnite', logo: 'https://picsum.photos/seed/fortnite/200', items: [
    { id: 'fn1', name: '1,000 V-Bucks', cost: 150 },
    { id: 'fn2', name: '2,800 V-Bucks', cost: 400 },
    { id: 'fn3', name: 'Battle Pass', cost: 300 },
  ]},
  { id: 'gta', name: 'GTA Online', logo: 'https://picsum.photos/seed/gtaonline/200', items: [
    { id: 'gta1', name: '$500,000 Cash Card', cost: 200 },
    { id: 'gta2', name: '$1,250,000 Cash Card', cost: 450 },
    { id: 'gta3', name: '$3,500,000 Megalodon Card', cost: 1000 },
  ]},
  { id: 'roblox', name: 'Roblox', logo: 'https://picsum.photos/seed/roblox/200', items: [
    { id: 'rbx1', name: '400 Robux', cost: 100 },
    { id: 'rbx2', name: '800 Robux', cost: 180 },
    { id: 'rbx3', name: '1,700 Robux', cost: 350 },
  ]},
  { id: 'minecraft', name: 'Minecraft', logo: 'https://picsum.photos/seed/minecraft/200', items: [
    { id: 'mc1', name: '1,020 Minecoins', cost: 150 },
    { id: 'mc2', name: '3,500 Minecoins', cost: 450 },
  ]},
  { id: 'cod', name: 'Call of Duty', logo: 'https://picsum.photos/seed/callofduty/200', items: [
    { id: 'cod1', name: '1,100 COD Points', cost: 180 },
    { id: 'cod2', name: '2,400 COD Points', cost: 350 },
    { id: 'cod3', name: 'Battle Pass', cost: 300 },
  ]},
  { id: 'valorant', name: 'Valorant', logo: 'https://picsum.photos/seed/valorant/200', items: [
    { id: 'val1', name: '1,000 VP', cost: 150 },
    { id: 'val2', name: '2,050 VP', cost: 300 },
    { id: 'val3', name: '5,350 VP', cost: 700 },
  ]},
  { id: 'pubg', name: 'PUBG Mobile', logo: 'https://picsum.photos/seed/pubgmobile/200', items: [
    { id: 'pubg1', name: '600 UC', cost: 120 },
    { id: 'pubg2', name: '1,500 UC', cost: 280 },
    { id: 'pubg3', name: 'Royal Pass', cost: 250 },
  ]},
  { id: 'clash', name: 'Clash Royale', logo: 'https://picsum.photos/seed/clashroyale/200', items: [
    { id: 'cr1', name: '500 Gems', cost: 100 },
    { id: 'cr2', name: '1,200 Gems', cost: 220 },
    { id: 'cr3', name: 'Pass Royale', cost: 180 },
  ]},
];

const RedeemModal: React.FC<{ 
    game: Game, 
    onClose: () => void, 
    onRedeem: (item: RedemptionItem) => void 
}> = ({ game, onClose, onRedeem }) => {
    const { balance } = useCircleCoin();
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center">
                        <img src={game.logo} alt={game.name} className="w-12 h-12 rounded-lg mr-4" />
                        <h2 className="text-2xl font-bold text-white">{game.name}</h2>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={24} /></button>
                </div>
                <div className="space-y-4">
                    {game.items.map(item => (
                        <div key={item.id} className="flex justify-between items-center bg-gray-700 p-4 rounded-lg">
                            <div>
                                <p className="font-semibold text-white">{item.name}</p>
                                <p className="text-cyan-400 font-bold">{item.cost} Coines</p>
                            </div>
                            <button 
                                onClick={() => onRedeem(item)}
                                disabled={balance < item.cost}
                                className="bg-cyan-500 text-white font-bold py-2 px-5 rounded-lg transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed hover:bg-cyan-600">
                                Redeem
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const ResultModal: React.FC<{ 
  result: { success: boolean, item?: RedemptionItem, code?: string, message?: string }, 
  onClose: () => void 
}> = ({ result, onClose }) => {
    if (!result.success) {
      return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
           <div className="bg-gray-800 rounded-xl p-8 w-full max-w-md text-center">
              <AlertTriangle className="w-20 h-20 text-yellow-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Operation Failed</h2>
              <p className="text-gray-300 mb-6">{result.message || 'An error occurred.'}</p>
              <button onClick={onClose} className="w-full bg-cyan-500 text-white font-bold py-3 rounded-lg hover:bg-cyan-600 transition-colors">
                  Close
              </button>
           </div>
        </div>
      );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
             <div className="bg-gray-800 rounded-xl p-8 w-full max-w-md text-center">
                <CheckCircle className="w-20 h-20 text-green-400 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">Redemption Complete!</h2>
                <p className="text-gray-300 mb-6">Use the following voucher code for "{result.item?.name}":</p>
                <div className="bg-gray-900 border-2 border-dashed border-cyan-400 rounded-lg p-4 font-mono text-xl text-cyan-400 mb-8">
                    {result.code}
                </div>
                <button onClick={onClose} className="w-full bg-cyan-500 text-white font-bold py-3 rounded-lg hover:bg-cyan-600 transition-colors">
                    Close
                </button>
             </div>
        </div>
    );
};


const RedeemScreen: React.FC = () => {
    const [selectedGame, setSelectedGame] = useState<Game | null>(null);
    const { user } = useCircleCoin();
    const [redemptionResult, setRedemptionResult] = useState<{ success: boolean, item?: RedemptionItem, code?: string, message?: string } | null>(null);

    const handleRedeem = async (item: RedemptionItem) => {
        const result = await redeemItemOnServer({ userId: user.uid, itemId: item.id, cost: item.cost, itemName: item.name });
        setSelectedGame(null);
        setRedemptionResult({ ...result, item });
    };

    return (
        <div className="p-6 pt-12">
            <h1 className="text-3xl font-bold text-center mb-8 text-white">Redeem Coines</h1>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {mockGames.map(game => (
                    <button key={game.id} onClick={() => setSelectedGame(game)} className="bg-gray-800 rounded-xl p-4 flex flex-col items-center justify-center aspect-square transition-transform transform hover:scale-105 hover:bg-gray-700">
                        <img src={game.logo} alt={game.name} className="w-20 h-20 rounded-lg mb-3" />
                        <p className="font-semibold text-white text-center">{game.name}</p>
                    </button>
                ))}
            </div>
            {selectedGame && <RedeemModal game={selectedGame} onClose={() => setSelectedGame(null)} onRedeem={handleRedeem} />}
            {redemptionResult && <ResultModal result={redemptionResult} onClose={() => setRedemptionResult(null)} />}
        </div>
    );
};

export default RedeemScreen;
