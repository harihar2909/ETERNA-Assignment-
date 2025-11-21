"use client";

import React, { useCallback, useState } from "react";
import { useTableState, useTokenData } from "@/hooks/useTableState";
import { useAxiomData } from "@/hooks/useAxiomData";
import { PriceCell } from "@/components/ui/PriceCell";
import { Token } from "@/types/token";

 // hook to populate mock data & start live updates

const tabs: Array<{ key: Token["status"]; label: string }> = [
  { key: "New Pairs", label: "New Pairs" },
  { key: "Final Stretch", label: "Final Stretch" },
  { key: "Migrated", label: "Migrated" },
];

const formatShort = (n: number) => {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(2) + "K";
  return n.toString();
};

export default function TokenDiscoveryTable() {
  useAxiomData();
  const { state, dispatch } = useTableState();
  const { sortedTokens, activeTab, isLoading, error } = useTokenData();

  const [popover, setPopover] = useState<string | null>(null);
  const [modalToken, setModalToken] = useState<Token | null>(null);

  const handleTab = useCallback((k: Token["status"]) => {
    setPopover(null);
    setModalToken(null);
    dispatch({ type: "SET_TAB", payload: k });
  }, [dispatch]);

  const openPopover = (id: string) => setPopover((p) => (p === id ? null : id));
  const openModal = (t: Token) => setModalToken(t);
  const closeModal = () => setModalToken(null);

  return (
    <div className="container-pulse mt-8">
      <h1 className="text-3xl font-extrabold mb-6">Axiom Token Pulse</h1>
      <div className="card-pulse p-4">
        {/* Tabs */}
        <div className="flex gap-4 items-center mb-4">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => handleTab(t.key)}
              className={`px-4 py-2 rounded-full text-sm ${activeTab === t.key ? "bg-blue-600 shadow-blue-glow text-white" : "text-gray-400 hover:text-gray-200 hover:bg-gray-800"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* header row */}
        <div className="grid grid-cols-[1fr_160px_120px_160px_120px_120px] items-center text-xs text-gray-400 uppercase px-4 py-3 border-b border-gray-800/30">
          <div className="pl-2">Token</div>
          <div className="text-right">Price</div>
          <div className="text-right">24H Change</div>
          <div className="text-right">Market Cap</div>
          <div className="text-right">Volume (24H)</div>
          <div className="text-right">Trade</div>
        </div>

        {/* content */}
        <div>
          {isLoading ? (
            <div className="p-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="token-row flex items-center gap-4 px-4">
                  <div style={{ width: 48, height: 48 }} className="rounded-full bg-gray-800/40 animate-pulse" />
                  <div className="flex-1">
                    <div className="w-40 h-4 bg-gray-800/40 rounded animate-pulse mb-2" />
                    <div className="w-24 h-3 bg-gray-800/40 rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="p-6 text-red-400">Data error: {error}</div>
          ) : sortedTokens.length === 0 ? (
            <div className="p-6 text-gray-400">No tokens in this tab</div>
          ) : (
            sortedTokens.map((token) => (
              <div key={token.id} className="token-row grid grid-cols-[1fr_160px_120px_160px_120px_120px] items-center px-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold text-white">{token.symbol.charAt(0)}</div>
                  <div>
                    <div className="font-semibold text-sm">{token.symbol}</div>
                    <div className="text-[12px] text-gray-400">{token.name}</div>
                    <button onClick={() => openPopover(token.id)} className="mt-2 small-chip bg-transparent text-gray-400">View details</button>
                    {popover === token.id && (
                      <div className="mt-2 bg-card-2 border border-gray-800 p-3 rounded-lg text-xs text-gray-200 w-64 shadow-2xl z-20">
                        <div className="flex justify-between items-center mb-2">
                          <div className="font-semibold">{token.symbol}</div>
                          <div className="text-xs text-blue-400 small-chip">NEW PAIRS</div>
                        </div>
                        <div className="text-[12px] text-gray-400 mb-2">{token.name} • Live on-chain feed.</div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="text-gray-400">Price</div><div className="font-mono">${token.price.toFixed(4)}</div>
                          <div className="text-gray-400">24h Change</div><div className={token.change24h >= 0 ? "text-green-400" : "text-red-400"}>{token.change24h >= 0 ? "+" : ""}{token.change24h.toFixed(2)}%</div>
                          <div className="text-gray-400">MCap</div><div>${formatShort(token.mcap)}</div>
                          <div className="text-gray-400">Vol (24h)</div><div>${formatShort(token.volume)}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-right"><PriceCell price={token.price} lastPrice={token.lastPrice} /></div>
                <div className="text-right">
                  <div className={`inline-flex px-3 py-1 rounded-md text-sm ${token.change24h >= 0 ? "bg-green-900/30 text-green-400" : "bg-red-900/30 text-red-400"}`}>
                    {token.change24h >= 0 ? "+" : ""}{token.change24h.toFixed(2)}%
                  </div>
                </div>
                <div className="text-right text-gray-300">${formatShort(token.mcap)}</div>
                <div className="text-right text-gray-300">{formatShort(token.volume)}</div>
                <div className="text-right">
                  <button onClick={() => openModal(token)} className="bg-blue-600 px-3 py-1 rounded-md text-sm shadow-blue-glow">Trade</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      {modalToken && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-card p-6 rounded-xl w-full max-w-md border border-gray-800">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-xs text-blue-400 uppercase">Trade preview</div>
                <h3 className="text-lg font-semibold">{modalToken.symbol} / USD</h3>
                <div className="text-sm text-gray-400">{modalToken.name}</div>
              </div>
              <button onClick={() => setModalToken(null)} className="text-gray-400">✕</button>
            </div>

            <div className="mt-4 text-sm text-gray-300 space-y-2">
              <div className="flex justify-between"><span className="text-gray-400">Current price</span><span className="font-mono">${modalToken.price.toFixed(4)}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">24h change</span><span className={modalToken.change24h >= 0 ? "text-green-400" : "text-red-400"}>{modalToken.change24h >= 0 ? "+" : ""}{modalToken.change24h.toFixed(2)}%</span></div>
            </div>

            <div className="mt-6">
              <button onClick={() => setModalToken(null)} className="w-full bg-blue-600 py-2 rounded-lg">Confirm trade (mock)</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
