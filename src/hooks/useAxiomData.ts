"use client";

import React, { useEffect } from "react";
import { useTableState } from "@/hooks/useTableState";
import { Token, TabKey } from "@/types/token";

const mockTokens: Token[] = [
  { id: "1", symbol: "SOL", name: "Solana", price: 150.23, change24h: 3.56, volume: 82000000, mcap: 67000000000, status: "New Pairs", lastPrice: 150.23 },
  { id: "2", symbol: "ETH", name: "Ethereum", price: 3500.78, change24h: -1.21, volume: 1500000000, mcap: 420000000000, status: "New Pairs", lastPrice: 3500.78 },
  { id: "3", symbol: "AUM", name: "AxiomUSD", price: 1.0, change24h: 0, volume: 450000, mcap: 100000000, status: "Final Stretch", lastPrice: 1.0 },
  { id: "4", symbol: "BONK", name: "Bonk", price: 0.000025, change24h: 12.89, volume: 30000000, mcap: 1800000000, status: "Final Stretch", lastPrice: 0.000025 },
  { id: "5", symbol: "WIF", name: "Dogwifhat", price: 2.15, change24h: 6.02, volume: 4500000, mcap: 2150000000, status: "Migrated", lastPrice: 2.15 },
  { id: "6", symbol: "RNDR", name: "Render", price: 7.55, change24h: 1.15, volume: 12000000, mcap: 500000000, status: "Migrated", lastPrice: 7.55 },
  { id: "7", symbol: "ICP", name: "Internet Computer", price: 3490.1, change24h: -0.55, volume: 90000000, mcap: 350000000, status: "New Pairs", lastPrice: 3490.1 },
  { id: "8", symbol: "AVAX", name: "Avalanche", price: 28.99, change24h: 0.01, volume: 150000, mcap: 5000000, status: "Final Stretch", lastPrice: 28.99 },
];

export const useAxiomData = () => {
  const { state, dispatch } = useTableState();

  // Initial fetch
  useEffect(() => {
    dispatch({ type: "SET_LOADING", payload: true });

    const t = setTimeout(() => {
      dispatch({ type: "SET_TOKENS", payload: mockTokens });
    }, 1500);

    return () => clearTimeout(t);
  }, [dispatch]);

  // Live price updates
  useEffect(() => {
    if (
      !state.isLoading &&
      !state.error &&
      state.tokens.length > 0
    ) {
      const intv = setInterval(() => {
        const ids = state.tokens.map((t) => t.id);
        const id = ids[Math.floor(Math.random() * ids.length)];

        dispatch({
          type: "UPDATE_PRICE",
          payload: { id, newPrice: 0 },
        });
      }, 300);

      return () => clearInterval(intv);
    }
  }, [state.isLoading, state.error, state.tokens.length, dispatch]);
};
