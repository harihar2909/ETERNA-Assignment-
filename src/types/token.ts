export type TabKey = "New Pairs" | "Final Stretch" | "Migrated";
export type SortKey = "price" | "volume" | "mcap" | "change24h";
export type SortDirection = "asc" | "desc";

export interface Token {
  id: string;
  symbol: string;
  name: string;
  price: number;
  lastPrice: number;
  change24h: number;
  volume: number;
  mcap: number;
  status: TabKey;
}

export interface TableState {
  activeTab: TabKey;
  tokens: Token[];
  sortBy: SortKey;
  sortDirection: SortDirection;
  isLoading: boolean;
  error: string | null;
}

export const initialState: TableState = {
  activeTab: "New Pairs",
  tokens: [],
  sortBy: "volume",
  sortDirection: "desc",
  isLoading: true,
  error: null,
};

export type Action =
  | { type: "SET_TOKENS"; payload: Token[] }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SET_TAB"; payload: TabKey }
  | { type: "SET_SORT"; payload: { sortBy: SortKey; sortDirection: SortDirection } }
  | { type: "UPDATE_PRICE"; payload: { id: string; newPrice: number } };
