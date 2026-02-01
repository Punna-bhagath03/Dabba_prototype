import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Position, Trade, Instrument } from '@/types/trading';
import { useAuth } from './auth-context';

interface TradingContextType {
  positions: Position[];
  trades: Trade[];
  instruments: Instrument[];
  placeTrade: (symbol: string, quantity: number, side: 'buy' | 'sell') => boolean;
  closePosition: (positionId: string) => void;
  updatePrices: () => void;
  getEquity: () => number;
  getTradingPower: () => number;
  getTotalPnL: () => number;
  isAccountFrozen: () => boolean;
}

const TradingContext = createContext<TradingContextType | undefined>(undefined);

// Mock instruments with initial prices
const INITIAL_INSTRUMENTS: Instrument[] = [
  { symbol: 'NIFTY', name: 'Nifty 50', currentPrice: 19500, change: 0, changePercent: 0 },
  { symbol: 'BANKNIFTY', name: 'Bank Nifty', currentPrice: 42500, change: 0, changePercent: 0 },
  { symbol: 'RELIANCE', name: 'Reliance', currentPrice: 2450, change: 0, changePercent: 0 },
  { symbol: 'TCS', name: 'TCS', currentPrice: 3850, change: 0, changePercent: 0 },
  { symbol: 'INFY', name: 'Infosys', currentPrice: 1520, change: 0, changePercent: 0 },
];

export function TradingProvider({ children }: { children: ReactNode }) {
  const { user, updateUserStatus } = useAuth();
  const [positions, setPositions] = useState<Position[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [instruments, setInstruments] = useState<Instrument[]>(INITIAL_INSTRUMENTS);

  // Simulate price updates
  const updatePrices = useCallback(() => {
    setInstruments((prev) =>
      prev.map((inst) => {
        const changePercent = (Math.random() - 0.5) * 0.5; // -0.25% to +0.25%
        const change = (inst.currentPrice * changePercent) / 100;
        const newPrice = Math.max(1, inst.currentPrice + change);

        return {
          ...inst,
          currentPrice: Number(newPrice.toFixed(2)),
          change: Number(change.toFixed(2)),
          changePercent: Number(changePercent.toFixed(2)),
        };
      })
    );
  }, []);

  // Update prices every 2 seconds
  useEffect(() => {
    const interval = setInterval(updatePrices, 2000);
    return () => clearInterval(interval);
  }, [updatePrices]);

  // Update position PnL when prices change
  useEffect(() => {
    setPositions((prev) =>
      prev.map((pos) => {
        const instrument = instruments.find((inst) => inst.symbol === pos.symbol);
        if (!instrument) return pos;

        const priceDiff = pos.side === 'buy' 
          ? instrument.currentPrice - pos.entryPrice
          : pos.entryPrice - instrument.currentPrice;
        
        const unrealizedPnL = priceDiff * pos.quantity;

        return {
          ...pos,
          currentPrice: instrument.currentPrice,
          unrealizedPnL: Number(unrealizedPnL.toFixed(2)),
        };
      })
    );
  }, [instruments]);

  // Auto-freeze account when equity <= 0
  useEffect(() => {
    if (!user) return;
    
    const totalPnL = positions.reduce((sum, pos) => sum + pos.unrealizedPnL, 0);
    const equity = user.deposit + totalPnL;
    
    if (equity <= 0 && user.status === 'active') {
      updateUserStatus('frozen');
    }
  }, [positions, user, updateUserStatus]);

  const getEquity = (): number => {
    if (!user) return 0;
    const totalPnL = positions.reduce((sum, pos) => sum + pos.unrealizedPnL, 0);
    return user.deposit + totalPnL;
  };

  const getTradingPower = (): number => {
    if (!user) return 0;
    return user.deposit * user.leverage;
  };

  const getTotalPnL = (): number => {
    return positions.reduce((sum, pos) => sum + pos.unrealizedPnL, 0);
  };

  const isAccountFrozen = (): boolean => {
    return getEquity() <= 0 || user?.status === 'frozen';
  };

  const placeTrade = (symbol: string, quantity: number, side: 'buy' | 'sell'): boolean => {
    if (!user || isAccountFrozen()) {
      return false;
    }

    const instrument = instruments.find((inst) => inst.symbol === symbol);
    if (!instrument) return false;

    const entryPrice = instrument.currentPrice;
    const exposure = entryPrice * quantity;

    // Check if we have enough trading power
    const currentExposure = positions.reduce((sum, pos) => sum + pos.exposure, 0);
    if (currentExposure + exposure > getTradingPower()) {
      return false;
    }

    // Check if position already exists for this symbol and side
    const existingPosition = positions.find(
      (pos) => pos.symbol === symbol && pos.side === side
    );

    let newPositions: Position[];
    let newTrade: Trade;

    if (existingPosition) {
      // Update existing position (average entry price)
      const totalQuantity = existingPosition.quantity + quantity;
      const totalValue = existingPosition.entryPrice * existingPosition.quantity + entryPrice * quantity;
      const avgEntryPrice = totalValue / totalQuantity;

      newPositions = positions.map((pos) =>
        pos.id === existingPosition.id
          ? {
              ...pos,
              quantity: totalQuantity,
              entryPrice: Number(avgEntryPrice.toFixed(2)),
              exposure: entryPrice * totalQuantity,
              currentPrice: entryPrice,
              unrealizedPnL: 0,
            }
          : pos
      );

      newTrade = {
        id: Date.now().toString(),
        symbol,
        quantity,
        price: entryPrice,
        side,
        timestamp: Date.now(),
      };
    } else {
      // Create new position
      const newPosition: Position = {
        id: Date.now().toString(),
        symbol,
        quantity,
        entryPrice,
        currentPrice: entryPrice,
        side,
        unrealizedPnL: 0,
        exposure: Number(exposure.toFixed(2)),
      };

      newPositions = [...positions, newPosition];

      newTrade = {
        id: Date.now().toString(),
        symbol,
        quantity,
        price: entryPrice,
        side,
        timestamp: Date.now(),
      };
    }

    setPositions(newPositions);
    setTrades((prev) => [newTrade, ...prev]);

    return true;
  };

  const closePosition = (positionId: string) => {
    if (isAccountFrozen()) {
      return;
    }

    const position = positions.find((pos) => pos.id === positionId);
    if (!position) return;

    const instrument = instruments.find((inst) => inst.symbol === position.symbol);
    if (!instrument) return;

    const closePrice = instrument.currentPrice;
    const realizedPnL = position.unrealizedPnL;

    // Record closing trade
    const closeTrade: Trade = {
      id: Date.now().toString(),
      symbol: position.symbol,
      quantity: position.quantity,
      price: closePrice,
      side: position.side === 'buy' ? 'sell' : 'buy',
      timestamp: Date.now(),
    };

    setTrades((prev) => [closeTrade, ...prev]);
    setPositions((prev) => prev.filter((pos) => pos.id !== positionId));
  };

  // Reset positions when user logs out
  useEffect(() => {
    if (!user) {
      setPositions([]);
      setTrades([]);
    }
  }, [user]);

  return (
    <TradingContext.Provider
      value={{
        positions,
        trades,
        instruments,
        placeTrade,
        closePosition,
        updatePrices,
        getEquity,
        getTradingPower,
        getTotalPnL,
        isAccountFrozen,
      }}>
      {children}
    </TradingContext.Provider>
  );
}

export function useTrading() {
  const context = useContext(TradingContext);
  if (context === undefined) {
    throw new Error('useTrading must be used within a TradingProvider');
  }
  return context;
}

