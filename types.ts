export interface Transaction {
  id: string;
  description: string;
  amount: number;
  timestamp: number;
  type: 'store_voucher' | 'ai_challenge' | 'redeem';
  userId: string;
}

export interface Game {
  id: string;
  name: string;
  logo: string;
  items: RedemptionItem[];
}

export interface RedemptionItem {
  id: string;
  name: string;
  cost: number;
}
