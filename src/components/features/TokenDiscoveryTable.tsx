/**
 * src/components/features/TokenDiscoveryTable.tsx
 *
 * Main feature component, implementing an Axiom-like token list UI
 * with tabs, sorting, tooltip, popover and modal interactions.
 */
"use client";

import React, { useCallback, memo, useState } from "react";
import { useTableState, useTokenData } from "@/hooks/useTableState";
import {
  Token,
  TokenSymbol,
  TabKey,
  SortKey,
  SortDirection,
} from "@/types/token";
import { PriceCell } from "@/components/ui/PriceCell";

// --- Local UI Components for feature ---

// Simple icon circle with color based on symbol
const Icon: React.FC<{ symbol: TokenSymbol }> = memo(({ symbol }) => {
  const bgColor =
    {
      SOL: "bg-purple-600",
      ETH: "bg-gray-400",
      AUM: "bg-blue-600",
      BONK: "bg-yellow-500",
      WIF: "bg-green-500",
      RNDR: "bg-orange-500",
      ICP: "bg-cyan-500",
      AVAX: "bg-red-600",
    }[symbol] || "bg-gray-600";

  return (
    <div className={`w-6 h-6 rounded-full ${bgColor} flex items-center justify-center text-xs font-bold text-white uppercase flex-shrink-0`}>
      {symbol.charAt(0)}
    </div>
  );
});
Icon.displayName = "Icon";

// Utility for formatting short numbers (M/B/K)
const formatShortNumber = (value: number): string => {
  if (value >= 1e9) return (value / 1e9).toFixed(2) + "B";
  if (value >= 1e6) return (value / 1e6).toFixed(2) + "M";
  if (value >= 1e3) return (value / 1e3).toFixed(2) + "K";
  return value.toFixed(0);
};

// Generic tooltip wrapper using pure Tailwind
const Tooltip: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => {
  return (
    <div className="relative inline-flex group">
      {children}
      <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150">
        <div className="px-2 py-1 rounded bg-black/80 text-[10px] text-gray-100 whitespace-nowrap shadow-lg border border-gray-700">
          {label}
        </div>
      </div>
    </div>
  );
};

// UI Component for 24h Change Badge
const PriceChangeBadge: React.FC<{ change: number }> = memo(({ change }) => {
  const isPositive = change >= 0;
  const color = isPositive
    ? "text-green-400 bg-green-900/50"
    : "text-red-400 bg-red-900/50";
  const sign = isPositive ? "+" : "";
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${color}`}
    >
      {sign}
      {change.toFixed(2)}%
    </span>
  );
});
PriceChangeBadge.displayName = "PriceChangeBadge";

// --- Loading / Shimmer UI ---

const SkeletonRow: React.FC = memo(() => (
  <div className="grid grid-cols-6 items-center border-b border-gray-800/50 py-3 px-4 animate-pulse">
    <div className="col-span-2 flex items-center space-x-3">
      <div className="w-6 h-6 rounded-full bg-gray-700/50" />
      <div className="h-4 bg-gray-700/50 w-20 rounded" />
    </div>
    <div className="h-4 bg-gray-700/50 w-16 rounded justify-self-end" />
    <div className="h-4 bg-gray-700/50 w-12 rounded justify-self-end" />
    <div className="h-4 bg-gray-700/50 w-16 rounded justify-self-end" />
    <div className="h-4 bg-gray-700/50 w-16 rounded justify-self-end" />
  </div>
));
SkeletonRow.displayName = "SkeletonRow";

const ShimmerCard: React.FC = memo(() => (
  <div className="p-4 sm:p-6">
    {Array.from({ length: 8 }).map((_, i) => (
      <SkeletonRow key={i} />
    ))}
  </div>
));
ShimmerCard.displayName = "ShimmerCard";

// --- Table Head Cell (sorting) ---

const TableHeadCell: React.FC<{ label: string; sortKey: SortKey }> = memo(
  ({ label, sortKey }) => {
    const { state, dispatch } = useTableState();
    const isActive = state.sortBy === sortKey;
    const isAsc = state.sortDirection === "asc";

    const handleSort = useCallback(() => {
      const newDirection: SortDirection =
        isActive && isAsc ? "desc" : "asc";
      dispatch({
        type: "SET_SORT",
        payload: { sortBy: sortKey, sortDirection: newDirection },
      });
    }, [dispatch, isActive, isAsc, sortKey]);

    return (
      <th
        scope="col"
        className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-300 transition-colors"
        onClick={handleSort}
      >
        <div className="flex items-center justify-end space-x-1">
          <span>{label}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-3 w-3 transition-transform duration-200 ${
              isActive ? "opacity-100" : "opacity-20"
            } ${isActive && isAsc ? "rotate-180" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </th>
    );
  }
);
TableHeadCell.displayName = "TableHeadCell";

// --- Token Row with tooltip + popover trigger + Trade button click ---

interface TokenRowProps {
  token: Token;
  isPopoverOpen: boolean;
  onTogglePopover: (token: Token) => void;
  onTradeClick: (token: Token) => void;
}

const TokenRow: React.FC<TokenRowProps> = memo(
  ({ token, isPopoverOpen, onTogglePopover, onTradeClick }) => {
    const handleDetailsClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      onTogglePopover(token);
    };

    const handleTrade = (e: React.MouseEvent) => {
      e.stopPropagation();
      onTradeClick(token);
    };

    const isPositive = token.change24h >= 0;

    return (
      <tr className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors cursor-pointer group">
        {/* Token Name and Icon (First Column) */}
        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-300 w-[35%]">
          <div className="relative flex items-center space-x-3">
            <Icon symbol={token.symbol} />
            <div className="flex flex-col">
              <div className="text-sm font-semibold flex items-center gap-2">
                {token.symbol}
              </div>
              <div className="text-xs text-gray-500 truncate max-w-[140px]">
                {token.name}
              </div>
              <button
                type="button"
                onClick={handleDetailsClick}
                className="mt-1 inline-flex items-center self-start rounded-full border border-gray-700/60 px-2 py-[2px] text-[10px] text-gray-400 hover:border-blue-500 hover:text-blue-300 transition-colors"
              >
                View details
              </button>
            </div>

            {/* Popover with extra token info */}
            {isPopoverOpen && (
              <div className="absolute left-12 top-full mt-2 z-20 w-64 rounded-2xl bg-gray-950 border border-gray-800 shadow-2xl p-3 text-xs text-gray-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold">{token.symbol}</span>
                  <span className="text-[10px] uppercase text-blue-400/80">
                    {token.status}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 mb-2">
                  {token.name} • Live on-chain feed with high-speed execution.
                </p>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Price</span>
                    <span className="font-mono">
                      ${token.price.toFixed(4)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">24h Change</span>
                    <span
                      className={
                        isPositive ? "text-green-400" : "text-red-400"
                      }
                    >
                      {isPositive ? "+" : ""}
                      {token.change24h.toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>MCap</span>
                    <span>${formatShortNumber(token.mcap)}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Vol (24h)</span>
                    <span>${formatShortNumber(token.volume)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </td>

        {/* Price (Real-time update cell) with tooltip */}
        <td className="px-2 py-3 whitespace-nowrap text-sm text-right">
          <Tooltip
            label={`Live price. Previous: $${token.lastPrice.toFixed(4)}`}
          >
            <PriceCell price={token.price} lastPrice={token.lastPrice} />
          </Tooltip>
        </td>

        {/* 24H Change with tooltip */}
        <td className="px-2 py-3 whitespace-nowrap text-sm text-right">
          <Tooltip label="Percentage change over the last 24 hours">
            <PriceChangeBadge change={token.change24h} />
          </Tooltip>
        </td>

        {/* Market Cap */}
        <td className="px-2 py-3 whitespace-nowrap text-sm text-right text-gray-400">
          {formatShortNumber(token.mcap)}
        </td>

        {/* Volume */}
        <td className="px-2 py-3 whitespace-nowrap text-sm text-right text-gray-400">
          {formatShortNumber(token.volume)}
        </td>

        {/* Action Button -> opens modal */}
        <td className="px-4 py-3 whitespace-nowrap text-right">
          <button
            onClick={handleTrade}
            className="px-3 py-1 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-all shadow-lg shadow-blue-500/30 active:scale-[0.98] transform"
            aria-label={`Trade ${token.symbol}`}
          >
            Trade
          </button>
        </td>
      </tr>
    );
  }
);
TokenRow.displayName = "TokenRow";

// --- Main Discovery Table ---

export const TokenDiscoveryTable: React.FC = () => {
  const { sortedTokens, activeTab, isLoading, error } = useTokenData();
  const { dispatch } = useTableState();

  // NEW: local state for popover + modal
  const [popoverTokenId, setPopoverTokenId] = useState<string | null>(null);
  const [modalToken, setModalToken] = useState<Token | null>(null);

  const handleTabClick = useCallback(
    (tab: TabKey) => {
      setPopoverTokenId(null);
      setModalToken(null);
      dispatch({ type: "SET_TAB", payload: tab });
    },
    [dispatch]
  );

  const handleTogglePopover = useCallback((token: Token) => {
    setPopoverTokenId((current) => (current === token.id ? null : token.id));
  }, []);

  const handleTradeClick = useCallback((token: Token) => {
    setModalToken(token);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalToken(null);
  }, []);

  const tabs: TabKey[] = ["New Pairs", "Final Stretch", "Migrated"];

  // Error Boundary Display
  if (error) {
    return (
      <div className="p-8 text-center text-red-400 bg-gray-900 border border-red-700 rounded-xl max-w-7xl mx-auto my-10">
        <p className="font-bold">Data Error:</p>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 font-inter">
        <h1 className="text-3xl font-extrabold text-gray-100 mb-6 hidden md:block">
          Axiom Token Pulse
        </h1>
        <div className="bg-gray-900 border border-gray-800 rounded-xl shadow-2xl overflow-hidden">
          {/* Tab Navigation Area */}
          <div className="p-3 border-b border-gray-800/50 flex flex-wrap gap-2 sm:gap-4">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabClick(tab)}
                className={`
                  px-4 py-2 text-sm font-medium rounded-full transition-all duration-200
                  ${
                    activeTab === tab
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                      : "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
                  }
                `}
                aria-pressed={activeTab === tab}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Table/Content Area */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-800/50">
              <thead className="bg-gray-900/50 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[35%]"
                  >
                    Token
                  </th>
                  <TableHeadCell label="Price" sortKey="price" />
                  <TableHeadCell label="24H Change" sortKey="change24h" />
                  <TableHeadCell label="Market Cap" sortKey="mcap" />
                  <TableHeadCell label="Volume (24H)" sortKey="volume" />
                  <th
                    scope="col"
                    className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Trade
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50 bg-gray-900">
                {isLoading ? (
                  // Shimmer/Skeleton Loading state
                  <tr>
                    <td colSpan={6} className="p-0">
                      <ShimmerCard />
                    </td>
                  </tr>
                ) : sortedTokens.length > 0 ? (
                  // Main Data Rows
                  sortedTokens.map((token) => (
                    <TokenRow
                      key={token.id}
                      token={token}
                      isPopoverOpen={popoverTokenId === token.id}
                      onTogglePopover={handleTogglePopover}
                      onTradeClick={handleTradeClick}
                    />
                  ))
                ) : (
                  // Empty State
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-10 text-gray-500"
                    >
                      No tokens currently listed in the &quot;{activeTab}&quot;
                      discovery feed.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal for Trade (proper overlay instead of alert) */}
      {modalToken && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl bg-gray-950 border border-gray-800 shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-blue-400/80">
                  Trade preview
                </p>
                <h2 className="mt-1 text-lg font-semibold text-white">
                  {modalToken.symbol} / USD
                </h2>
                <p className="text-xs text-gray-400">{modalToken.name}</p>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-full p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                aria-label="Close trade modal"
              >
                ✕
              </button>
            </div>

            <div className="rounded-xl bg-gray-900/70 border border-gray-800 px-4 py-3 text-sm text-gray-200 space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-400">Current price</span>
                <span className="font-mono">
                  ${modalToken.price.toFixed(4)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">24h change</span>
                <span
                  className={
                    modalToken.change24h >= 0
                      ? "text-green-400"
                      : "text-red-400"
                  }
                >
                  {modalToken.change24h >= 0 ? "+" : ""}
                  {modalToken.change24h.toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>Market cap</span>
                <span>${formatShortNumber(modalToken.mcap)}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>Volume (24h)</span>
                <span>${formatShortNumber(modalToken.volume)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseModal}
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold py-2.5 mt-1 shadow-lg shadow-blue-500/30 transition-transform active:scale-[0.98]"
            >
              Confirm trade (mock)
            </button>
          </div>
        </div>
      )}
    </>
  );
};
