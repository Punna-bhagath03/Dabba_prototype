export interface User {
  id: string;
  username: string;
  password: string;
  deposit: number;
  leverage: number;
  status: 'active' | 'frozen';
}

export interface Instrument {
  symbol: string;
  name: string;
  currentPrice: number;
  change: number;
  changePercent: number;
}

export interface Position {
  id: string;
  symbol: string;
  quantity: number;
  entryPrice: number;
  currentPrice: number;
  side: 'buy' | 'sell';
  unrealizedPnL: number;
  exposure: number;
}

export interface Trade {
  id: string;
  symbol: string;
  quantity: number;
  price: number;
  side: 'buy' | 'sell';
  timestamp: number;
}

export interface TradingState {
  user: User | null;
  positions: Position[];
  trades: Trade[];
  instruments: Instrument[];
}

