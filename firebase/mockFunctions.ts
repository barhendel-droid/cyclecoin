// This file mocks Firebase Cloud Functions.
// All the core, secure logic described in the specification lives here.

import { getDocument, updateDocument, addDocument, createNewUserDocument } from './mockFirestore';
import { validateAIChallenge as callGemini } from '../services/geminiService';
import { RedemptionItem, Transaction } from '../types';

// --- MOCK DATA ---
const BASE_OBJECTS = ['בקבוק', 'פחית', 'צנצנת', 'קופסת קרטון', 'עיתון'];
const VALIDATION_OBJECTS = ['מפתח', 'כפית', 'עט', 'מטבע', 'משקפיים'];
const storeItems: { [id: string]: RedemptionItem } = {
    // Playtika Games
    'slot1': { id: 'slot1', name: '50,000 Coins', cost: 100 },
    'slot2': { id: 'slot2', name: '150,000 Coins', cost: 250 },
    'slot3': { id: 'slot3', name: '500,000 Coins', cost: 700 },
    'bingo1': { id: 'bingo1', name: '100 Credits', cost: 90 },
    'bingo2': { id: 'bingo2', name: '300 Credits', cost: 220 },
    'bingo3': { id: 'bingo3', name: '1,000 Credits', cost: 650 },
    'wsop1': { id: 'wsop1', name: '100,000 Chips', cost: 120 },
    'wsop2': { id: 'wsop2', name: '350,000 Chips', cost: 300 },
    'wsop3': { id: 'wsop3', name: '1,000,000 Chips', cost: 750 },
    'caes1': { id: 'caes1', name: '75,000 Coins', cost: 110 },
    'caes2': { id: 'caes2', name: '200,000 Coins', cost: 270 },
    'caes3': { id: 'caes3', name: '600,000 Coins', cost: 700 },
    'hof1': { id: 'hof1', name: '100,000 Coins', cost: 130 },
    'hof2': { id: 'hof2', name: '300,000 Coins', cost: 320 },
    'hof3': { id: 'hof3', name: '800,000 Coins', cost: 800 },
    'sol1': { id: 'sol1', name: '50,000 Coins', cost: 95 },
    'sol2': { id: 'sol2', name: '150,000 Coins', cost: 240 },
    'sol3': { id: 'sol3', name: '400,000 Coins', cost: 580 },
    'bf1': { id: 'bf1', name: '500 Gold', cost: 110 },
    'bf2': { id: 'bf2', name: '1,500 Gold', cost: 280 },
    'bf3': { id: 'bf3', name: '4,000 Gold', cost: 650 },
    'bk1': { id: 'bk1', name: '100 Gems', cost: 100 },
    'bk2': { id: 'bk2', name: '300 Gems', cost: 260 },
    'bk3': { id: 'bk3', name: '800 Gems', cost: 600 },
    
    // Fortnite
    'fn1': { id: 'fn1', name: '1,000 V-Bucks', cost: 150 },
    'fn2': { id: 'fn2', name: '2,800 V-Bucks', cost: 400 },
    'fn3': { id: 'fn3', name: 'Battle Pass', cost: 300 },
    // GTA Online
    'gta1': { id: 'gta1', name: '$500,000 Cash Card', cost: 200 },
    'gta2': { id: 'gta2', name: '$1,250,000 Cash Card', cost: 450 },
    'gta3': { id: 'gta3', name: '$3,500,000 Megalodon Card', cost: 1000 },
    // Roblox
    'rbx1': { id: 'rbx1', name: '400 Robux', cost: 100 },
    'rbx2': { id: 'rbx2', name: '800 Robux', cost: 180 },
    'rbx3': { id: 'rbx3', name: '1,700 Robux', cost: 350 },
    // Minecraft
    'mc1': { id: 'mc1', name: '1,020 Minecoins', cost: 150 },
    'mc2': { id: 'mc2', name: '3,500 Minecoins', cost: 450 },
    // Call of Duty
    'cod1': { id: 'cod1', name: '1,100 COD Points', cost: 180 },
    'cod2': { id: 'cod2', name: '2,400 COD Points', cost: 350 },
    'cod3': { id: 'cod3', name: 'Battle Pass', cost: 300 },
    // Valorant
    'val1': { id: 'val1', name: '1,000 VP', cost: 150 },
    'val2': { id: 'val2', name: '2,050 VP', cost: 300 },
    'val3': { id: 'val3', name: '5,350 VP', cost: 700 },
    // PUBG Mobile
    'pubg1': { id: 'pubg1', name: '600 UC', cost: 120 },
    'pubg2': { id: 'pubg2', name: '1,500 UC', cost: 280 },
    'pubg3': { id: 'pubg3', name: 'Royal Pass', cost: 250 },
    // Clash Royale
    'cr1': { id: 'cr1', name: '500 Gems', cost: 100 },
    'cr2': { id: 'cr2', name: '1,200 Gems', cost: 220 },
    'cr3': { id: 'cr3', name: 'Pass Royale', cost: 180 },
};

// --- HELPER ---
const modifyUserBalance = async (userId: string, amount: number, type: Transaction['type'], description: string) => {
    const userDoc = await getDocument<{ coinBalance: number }>(`users/${userId}`);
    if (!userDoc) throw new Error("User not found");

    const newBalance = userDoc.coinBalance + amount;
    
    // Server-side balance check for spending
    if (newBalance < 0) {
        throw new Error("Insufficient funds");
    }

    await updateDocument(`users/${userId}`, { coinBalance: newBalance });
    await addDocument('transactions', {
        id: `tx_${Date.now()}`,
        userId,
        amount,
        type,
        description,
        timestamp: Date.now()
    });
};

// --- 1. Voucher Generation (Partner Portal) ---
export const generateVoucher = async ({ amount, storeId }: { amount: number, storeId: string }) => {
    console.log(`SERVER: Generating voucher for ${amount} coins from store ${storeId}`);
    const voucherId = `v_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    await addDocument('vouchers', {
        id: voucherId,
        points: amount,
        isUsed: false,
        storeId,
    });
    return { voucherId };
};

// --- 2. Voucher Redemption (User App) ---
export const redeemVoucher = async ({ voucherId, userId }: { voucherId: string, userId: string }) => {
    console.log(`SERVER: User ${userId} is trying to redeem voucher ${voucherId}`);
    
    const voucher = await getDocument<{ id: string, points: number, isUsed: boolean }>(`vouchers/${voucherId}`);

    if (!voucher || voucher.isUsed) {
        console.log(`SERVER: Voucher ${voucherId} not found or already used.`);
        return { success: false, message: 'השובר אינו תקין או שכבר נעשה בו שימוש.', amount: 0 };
    }

    try {
        console.log(`SERVER: Redeeming voucher ${voucherId} for ${voucher.points} points.`);
        await updateDocument(`vouchers/${voucherId}`, { isUsed: true });
        await modifyUserBalance(userId, voucher.points, 'store_voucher', `שובר מחנות בסך ${voucher.points}`);

        return { success: true, message: 'השובר מומש בהצלחה!', amount: voucher.points };
    } catch (error: any) {
        console.error("SERVER: Error during voucher redemption:", error);
        return { success: false, message: error.message || 'שגיאה במימוש השובר.', amount: 0 };
    }
};

// --- 3. AI Challenge ---
export const getAIChallenge = async ({ userId }: { userId: string }) => {
    console.log(`SERVER: User ${userId} requested an AI challenge.`);
    const baseObject = BASE_OBJECTS[Math.floor(Math.random() * BASE_OBJECTS.length)];
    const validationObject = VALIDATION_OBJECTS[Math.floor(Math.random() * VALIDATION_OBJECTS.length)];

    const challenge = { baseObject, validationObject };
    await updateDocument(`users/${userId}`, { activeChallenge: challenge });
    return challenge;
};

export const validateAIChallenge = async ({ userId, imageFile }: { userId: string, imageFile: File }) => {
    console.log(`SERVER: Validating AI challenge for user ${userId}`);
    const userDoc = await getDocument<{ activeChallenge: { baseObject: string, validationObject: string } | null }>(`users/${userId}`);

    if (!userDoc || !userDoc.activeChallenge) {
        return { success: false, coinsAwarded: 0, reason: "לא נמצא אתגר פעיל. נסה להתחיל מחדש." };
    }

    const { baseObject, validationObject } = userDoc.activeChallenge;
    const result = await callGemini(imageFile, baseObject, validationObject);

    if (result.isValid) {
        await modifyUserBalance(userId, result.coinsAwarded, 'ai_challenge', `אתגר AI: ${baseObject} ו${validationObject}`);
        await updateDocument(`users/${userId}`, { activeChallenge: null });
        return { success: true, ...result };
    } else {
        return { success: false, ...result };
    }
};

// --- 4. Item Redemption ---
export const redeemItem = async ({ userId, itemId, cost, itemName }: { userId: string, itemId: string, cost: number, itemName: string }) => {
    console.log(`SERVER: User ${userId} wants to redeem item ${itemId} for ${cost}`);
    
    // Server-side check of the price from its own source of truth
    const serverItem = storeItems[itemId];
    if (!serverItem) {
        return { success: false, message: "הפריט לא נמצא." };
    }
    if (serverItem.cost !== cost) {
        // This is a sign of client-side tampering, but we handle it gracefully
        console.warn(`SERVER: Price mismatch for item ${itemId}. Client sent ${cost}, server has ${serverItem.cost}`);
        return { success: false, message: "אירעה שגיאה במחיר הפריט." };
    }

    try {
        await modifyUserBalance(userId, -serverItem.cost, 'redeem', `מימוש: ${itemName}`);
        const fakeCode = `DEMO-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        return { success: true, code: fakeCode };
    } catch(error: any) {
        if(error.message === "Insufficient funds") {
            return { success: false, message: "אין לך מספיק מטבעות." };
        }
        return { success: false, message: "אירעה שגיאה במימוש." };
    }
};

// --- Helper for new user sign up ---
export const handleNewUser = (user: {uid: string, email: string}) => {
    console.log(`SERVER: Creating new user document for ${user.email}`);
    createNewUserDocument(user);
};