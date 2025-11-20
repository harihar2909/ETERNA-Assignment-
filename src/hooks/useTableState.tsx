"use client";

import React, {
  useReducer,
  useContext,
  useMemo,
  createContext,
} from "react";
import { TableState, Action, initialState, Token } from "@/types/token";

// ---------------- REDUCER ----------------
function tableReducer(state: TableState, action: Action): TableState {
  switch (action.type) {
    case "SET_TOKENS": {
      const tokensWithLastPrice: Token[] = action.payload.map((t) => ({
        ...t,
        lastPrice: t.price,
      }));

      return {
        ...state,
        tokens: tokensWithLastPrice,
        isLoading: false,
        error: null,
      };
    }

    case "SET_LOADING":
      return { ...state, isLoading: action.payload };

    case "SET_ERROR":
      return { ...state, error: action.payload, isLoading: false };

    case "SET_TAB":
      return {
        ...state,
        activeTab: action.payload,
        sortBy: "volume",
        sortDirection: "desc",
      };

    case "SET_SORT":
      return {
        ...state,
        sortBy: action.payload.sortBy,
        sortDirection: action.payload.sortDirection,
      };

    case "UPDATE_PRICE":
      return {
        ...state,
        tokens: state.tokens.map((token) => {
          if (token.id === action.payload.id) {
            const currentPrice = token.price;

            const newPrice =
              currentPrice * (1 + (Math.random() * 0.01) - 0.005);

            const change =
              currentPrice === 0
                ? 0
                : (newPrice - currentPrice) / currentPrice;

            return {
              ...token,
              price: Math.max(0, newPrice),
              change24h: token.change24h + change * 10,
              lastPrice: currentPrice,
            };
          }
          return token;
        }),
      };

    default:
      return state;
  }
}

// ---------------- CONTEXT ----------------
interface TableContextType {
  state: TableState;
  dispatch: React.Dispatch<Action>;
}

const TableContext = createContext<TableContextType | undefined>(undefined);

// ---------------- PROVIDER ----------------
interface TableStateProviderProps {
  children: React.ReactNode;
}

export function TableStateProvider({ children }: TableStateProviderProps) {
  const [state, dispatch] = useReducer(tableReducer, initialState);

  return (
    <TableContext.Provider value={{ state, dispatch }}>
      {children}
    </TableContext.Provider>
  );
}

// ---------------- HOOKS ----------------
export const useTableState = () => {
  const ctx = useContext(TableContext);
  if (!ctx) {
    throw new Error("useTableState must be used inside TableStateProvider");
  }
  return ctx;
};

export const useTokenData = () => {
  const { state } = useTableState();
  const { tokens, activeTab, sortBy, sortDirection } = state;

  const filteredTokens = useMemo(
    () => tokens.filter((t) => t.status === activeTab),
    [tokens, activeTab]
  );

  const sortedTokens = useMemo(() => {
    const dir = sortDirection === "asc" ? 1 : -1;

    return [...filteredTokens].sort((a, b) => {
      const A = a[sortBy as keyof Token] as number;
      const B = b[sortBy as keyof Token] as number;

      if (A < B) return -1 * dir;
      if (A > B) return 1 * dir;
      return 0;
    });
  }, [filteredTokens, sortBy, sortDirection]);

  return { ...state, sortedTokens };
};
