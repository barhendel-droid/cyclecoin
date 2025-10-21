
import React, { useState, useRef, useEffect } from 'react';
import { useCircleCoin } from '../context/CycleCoinContext';
import { Upload, Loader, XCircle, Award, CameraOff, Wand2 } from 'lucide-react';
import { Html5Qrcode, Html5QrcodeError } from 'html5-qrcode';
import { getAIChallenge as getAIChallengeFromServer, validateAIChallenge as validateAIChallengeOnServer, redeemVoucher as redeemVoucherOnServer } from '../firebase/mockFunctions';

interface AIChallenge {
    baseObject: string;
    validationObject: string;
}

interface ScanScreenProps {
  onScanSuccess: () => void;
}

type ScanMode = 'item' | 'voucher';
type AIChallengeState = 'idle' | 'challenged' | 'loading' | 'result';

const ScanScreen: React.FC<ScanScreenProps> = ({ onScanSuccess }) => {
  const [mode, setMode] = useState<ScanMode>('item');
  const { user } = useCircleCoin();

  // State for AI Challenge (Item Scanning)
  const [challenge, setChallenge] = useState<AIChallenge | null>(null);
  const [aiState, setAiState] = useState<AIChallengeState>('idle');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{ success: boolean; coinsAwarded: number; reason: string; } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State for voucher scanning
  const [voucherMessage, setVoucherMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  // Effect for QR Code Scanner
  useEffect(() => {
    if (mode === 'voucher') {
        const startScanner = async () => {
            setCameraError(null);
            setVoucherMessage(null);
            
            const qrCodeRegionId = "qr-reader";
            if (!document.getElementById(qrCodeRegionId)) return;
            
            if (scannerRef.current?.isScanning) {
                await scannerRef.current.stop().catch(err => console.error("Failed to stop previous scanner", err));
            }
            
            try {
                const cameras = await Html5Qrcode.getCameras();
                if (!cameras || cameras.length === 0) {
                    setCameraError("No camera found. Please ensure your device has a camera and you've granted permission.");
                    return;
                }

                const scanner = new Html5Qrcode(qrCodeRegionId, false);
                scannerRef.current = scanner;

                const onScanSuccessCallback = async (decodedText: string) => {
                    scanner.pause();
                    await handleVoucherScan(decodedText);
                    setTimeout(() => {
                        if (scanner.getState() === 2) { 
                            scanner.resume();
                        }
                    }, 3000); 
                };

                const onScanFailure = (error: Html5QrcodeError) => {};
                
                await scanner.start(
                    { facingMode: "environment" },
                    { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
                    onScanSuccessCallback,
                    onScanFailure
                );

            } catch (err: any) {
                console.error("Camera initialization error:", err);
                setCameraError(`Camera access error. Please ensure you've granted permission to the browser to use the camera. (${err.name})`);
            }
        };

        startScanner();

        return () => {
            if (scannerRef.current?.isScanning) {
                scannerRef.current.stop().catch(err => console.error("Failed to stop scanner", err));
            }
        };
    }
  }, [mode]);

  const handleVoucherScan = async (voucherId: string) => {
    const { success, message, amount } = await redeemVoucherOnServer({ voucherId, userId: user.uid });
    if(success) {
      setVoucherMessage({ type: 'success', text: `${amount} Coines added to your wallet!` });
      if ('vibrate' in navigator) navigator.vibrate(200);
    } else {
      setVoucherMessage({ type: 'error', text: message });
    }
  };

  const handleStartChallenge = async () => {
      setAiState('loading');
      const newChallenge = await getAIChallengeFromServer({ userId: user.uid });
      setChallenge(newChallenge);
      setAiState('challenged');
      resetItemForm();
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmitChallenge = async () => {
    if (!imageFile || !challenge) return;
    
    setAiState('loading');
    // In a real app, we'd upload to Firebase Storage and get a URL
    // Here, we'll pass the file directly to the mock function
    const result = await validateAIChallengeOnServer({ userId: user.uid, imageFile });
    
    setValidationResult(result);
    setAiState('result');
  };
  
  const resetItemForm = () => {
      setImageFile(null);
      setImagePreview(null);
      setValidationResult(null);
      if(fileInputRef.current) fileInputRef.current.value = "";
  };

  const resetChallenge = () => {
      resetItemForm();
      setAiState('idle');
      setChallenge(null);
  }
  
  const renderItemScanner = () => {
    switch(aiState) {
        case 'idle':
            return (
                <div className="text-center">
                    <p className="mb-6 text-lg text-gray-300">Prove real recycling action with a short AI challenge to prevent fraud.</p>
                    <button onClick={handleStartChallenge} className="w-full max-w-sm mx-auto bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-colors hover:bg-cyan-600">
                        <Wand2 className="mr-2" /> Start AI Challenge
                    </button>
                </div>
            );
        case 'challenged':
        case 'loading':
        case 'result':
            if (!challenge && aiState !== 'loading') return null; 
            return (
                <div className="space-y-6">
                   {challenge && (
                     <div>
                        <label className="text-lg font-semibold mb-2 block text-center">Your Challenge:</label>
                        <p className="text-center text-2xl font-bold text-cyan-400 p-4 bg-gray-800 rounded-lg">
                            Take a photo of <span className="text-white">{challenge.baseObject}</span> next to <span className="text-white">{challenge.validationObject}</span>
                        </p>
                    </div>
                   )}

                    <input type="file" accept="image/*" capture="environment" onChange={handleImageChange} className="hidden" ref={fileInputRef} />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={aiState !== 'challenged'}
                        className="w-full h-48 bg-gray-700 border-2 border-dashed border-gray-500 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:bg-gray-600 hover:border-cyan-400 transition-colors disabled:opacity-50"
                    >
                        {imagePreview ? (
                            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                        ) : (
                            <>
                                <Upload size={48} />
                                <span className="mt-2 font-medium">Upload or Take Photo</span>
                            </>
                        )}
                    </button>

                    {aiState === 'challenged' && (
                        <button
                            onClick={handleSubmitChallenge}
                            disabled={!imageFile}
                            className="w-full bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-colors disabled:bg-gray-500 hover:bg-cyan-600"
                        >
                            Submit for Validation
                        </button>
                    )}

                    {aiState === 'loading' && (
                         <div className="w-full text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center bg-gray-600">
                            <Loader className="animate-spin mr-2" /> {challenge ? 'Validating...' : 'Preparing challenge...'}
                         </div>
                    )}

                    {aiState === 'result' && validationResult && (
                        <div className={`p-4 rounded-lg text-center ${validationResult.success ? 'bg-green-900/50' : 'bg-red-900/50'}`}>
                            {validationResult.success ? (
                                <>
                                    <Award className="mx-auto w-12 h-12 text-yellow-400 mb-2" />
                                    <h3 className="text-xl font-bold">Success!</h3>
                                    <p>You earned <span className="font-bold text-cyan-400">{validationResult.coinsAwarded}</span> Coines.</p>
                                    <p className="text-sm text-gray-300 mt-1">"{validationResult.reason}"</p>
                                    <div className="flex gap-4 mt-4">
                                        <button onClick={onScanSuccess} className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded">Back to Wallet</button>
                                        <button onClick={handleStartChallenge} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">New Challenge</button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <XCircle className="mx-auto w-12 h-12 text-red-400 mb-2" />
                                    <h3 className="text-xl font-bold">Challenge Failed</h3>
                                    <p className="text-gray-300 mt-1">"{validationResult.reason}"</p>
                                    <button onClick={resetChallenge} className="mt-4 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">Try Again</button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            );
    }
  };

  const renderVoucherScanner = () => (
    <div className="flex flex-col items-center space-y-4">
        <p className="text-center text-gray-300">Place the QR code from partner in the center of the frame</p>
        <div id="qr-reader" className="w-full max-w-sm aspect-square rounded-lg overflow-hidden bg-gray-800"></div>
        
        {cameraError && (
            <div className="p-4 bg-yellow-900/50 text-yellow-200 rounded-lg text-center">
                <CameraOff className="mx-auto w-10 h-10 mb-2"/>
                <p className="font-bold">Camera Error</p>
                <p className="text-sm">{cameraError}</p>
            </div>
        )}

        {voucherMessage && (
            <div className={`p-4 rounded-lg text-center w-full font-bold text-lg ${voucherMessage.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                {voucherMessage.text}
            </div>
        )}
    </div>
  );
  
  return (
    <div className="p-6 pt-12">
        <h1 className="text-3xl font-bold text-center mb-6 text-white">Earn Coines</h1>
        
        <div className="flex justify-center bg-gray-800 p-1 rounded-full mb-8 max-w-sm mx-auto">
            <button onClick={() => setMode('item')} className={`w-1/2 py-2 px-4 rounded-full font-semibold transition ${mode === 'item' ? 'bg-cyan-500 text-white' : 'text-gray-300'}`}>
                AI Challenge
            </button>
            <button onClick={() => setMode('voucher')} className={`w-1/2 py-2 px-4 rounded-full font-semibold transition ${mode === 'voucher' ? 'bg-cyan-500 text-white' : 'text-gray-300'}`}>
                Scan Voucher
            </button>
        </div>

        {mode === 'item' ? renderItemScanner() : renderVoucherScanner()}
    </div>
  );
};

export default ScanScreen;