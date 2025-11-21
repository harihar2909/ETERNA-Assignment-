"use client";

import { useEffect } from "react";
import { useTableState } from "@/hooks/useTableState";
import { Token } from "@/types/token";

const mockTokens: Token[] = [
  { id: "eth", symbol: "ETH", name: "Ethereum", price: 3499.3, lastPrice: 3499.3, change24h: -1.21, volume: 1500000000, mcap: 420000000000, status: "New Pairs" },
  { id: "icp", symbol: "ICP", name: "Internet Computer", price: 3498.88, lastPrice: 3498.88, change24h: -0.52, volume: 90000000, mcap: 350000000, status: "New Pairs" },
  { id: "sol", symbol: "SOL", name: "Solana", price: 150.76, lastPrice: 150.76, change24h: 3.6, volume: 82000000, mcap: 67000000000, status: "New Pairs" },
  { id: "aum", symbol: "AUM", name: "AxiomUSD", price: 1.01, lastPrice: 1.01, change24h: 0.1, volume: 450000, mcap: 100000000, status: "Final Stretch" },
  { id: "bonk", symbol: "BONK", name: "Bonk", price: 0.000025, lastPrice: 0.000025, change24h: 12.83, volume: 30000000, mcap: 1800000000, status: "Final Stretch" },
  { id: "wif", symbol: "WIF", name: "Dogwifhat", price: 2.15, lastPrice: 2.15, change24h: 6.02, volume: 4500000, mcap: 2150000000, status: "Migrated" },
];

export const useAxiomData = () => {
  const { state, dispatch } = useTableState();

  const isVisualTest =
    typeof window !== "undefined" && window.location.search.includes("visualTest=1");

  useEffect(() => {
    dispatch({ type: "SET_LOADING", payload: true });
    const t = setTimeout(() => {
      dispatch({ type: "SET_TOKENS", payload: mockTokens });
    }, 1200);
    return () => clearTimeout(t);
  }, [dispatch]);

  useEffect(() => {
    if (isVisualTest) return;
    if (!state.isLoading && !state.error && state.tokens.length > 0) {
      const intv = setInterval(() => {
        const ids = state.tokens.map((t) => t.id);
        const id = ids[Math.floor(Math.random() * ids.length)];
        dispatch({ type: "UPDATE_PRICE", payload: { id, newPrice: 0 } });
      }, 350);
      return () => clearInterval(intv);
    }
  }, [state.isLoading, state.error, state.tokens.length, dispatch, isVisualTest]);
};
