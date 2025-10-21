import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Loader } from 'lucide-react';
import { generateVoucher as generateVoucherOnServer } from '../firebase/mockFunctions';
import { useCircleCoin } from '../context/CycleCoinContext';

const PartnerPortal: React.FC = () => {
    const [itemSize, setItemSize] = useState('קטן');
    const [generatedVoucherId, setGeneratedVoucherId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [key, setKey] = useState(0); // To force QR code re-render
    const { user } = useCircleCoin();

    const coinValues: { [key: string]: number } = {
        'קטן': 5,
        'בינוני': 15,
        'גדול': 30,
    };

    const generateVoucher = async () => {
        setIsLoading(true);
        setGeneratedVoucherId(null);

        // Allow some time for UI update
        await new Promise(res => setTimeout(res, 50));

        try {
            const amount = coinValues[itemSize];
            const { voucherId } = await generateVoucherOnServer({ amount, storeId: user.uid });
            
            if (voucherId) {
                setGeneratedVoucherId(voucherId);
                setKey(prev => prev + 1); // Update key to force re-render
            } else {
                throw new Error("Failed to get voucher ID from server");
            }

        } catch (error) {
            console.error("Error generating voucher:", error);
            alert("שגיאה ביצירת השובר.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-6 pt-12 flex flex-col items-center min-h-screen">
            <h1 className="text-3xl font-bold text-center mb-8 text-white">Generate CycleCoin Voucher</h1>
            
            <div className="w-full max-w-md bg-gray-800 rounded-xl p-8 space-y-6">
                 <div>
                    <p className="text-sm text-center text-gray-400">Logged in as partner: {user.email}</p>
                 </div>
                <div>
                    <label htmlFor="item-size" className="block text-lg font-medium text-gray-300 mb-2">
                        Item Quantity
                    </label>
                    <select
                        id="item-size"
                        value={itemSize}
                        onChange={(e) => setItemSize(e.target.value)}
                        className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-cyan-500"
                    >
                        <option>Small</option>
                        <option>Medium</option>
                        <option>Large</option>
                    </select>
                </div>
                
                <button
                    onClick={generateVoucher}
                    disabled={isLoading}
                    className="w-full bg-green-500 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-colors disabled:bg-gray-500 hover:bg-green-600"
                >
                    {isLoading ? <><Loader className="animate-spin mr-2" /> Generating voucher...</> : 'Generate Voucher'}
                </button>
            </div>

            {generatedVoucherId && (
                <div className="mt-10 w-full max-w-md bg-white rounded-xl p-6 flex flex-col items-center text-center">
                    <p className="text-gray-800 font-bold text-lg mb-1">Scan this code to receive {coinValues[itemSize]} Coines</p>
                    <QRCodeSVG 
                        key={key}
                        value={generatedVoucherId} 
                        size={256} 
                        includeMargin={true}
                        level={"H"}
                    />
                </div>
            )}
        </div>
    );
};

export default PartnerPortal;