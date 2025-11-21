"use client";

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Globe, 
  Shield, 
  Users, 
  Zap, 
  Clock, 
  BarChart2, 
  Settings, 
  Filter, 
  MessageCircle, 
  Menu,
  Bell,
  Wallet,
  ChevronDown
} from 'lucide-react';

// --- Types ---
type TokenStatus = 'New Pairs' | 'Final Stretch' | 'Migrated';

interface Token {
  id: string;
  symbol: string;
  name: string;
  status: TokenStatus;
  price: number;
  mcap: number;
  volume: number;
  timeAgo: string;
  holders: number;
  transactions: number;
  change24h: number;
  topHolders: number; // e.g. "T10 15%"
  imageColor: string; // Placeholder for token image color
  isHot?: boolean;
  devAction?: 'buy' | 'sell' | 'none';
}

// --- Mock Data matching the Screenshot ---
const INITIAL_DATA: Token[] = [
  // NEW PAIRS
  {
    id: '1',
    symbol: 'blood',
    name: 'blood',
    status: 'New Pairs',
    price: 0.0004,
    mcap: 4530,
    volume: 2000,
    timeAgo: '15s',
    holders: 7,
    transactions: 17,
    change24h: 12.5,
    topHolders: 10,
    imageColor: 'bg-red-500',
  },
  {
    id: '2',
    symbol: 'BTC Bottom',
    name: 'Bitcoin pls go to moon',
    status: 'New Pairs',
    price: 0.0021,
    mcap: 9960,
    volume: 9000,
    timeAgo: '36s',
    holders: 22,
    transactions: 34,
    change24h: -5.4,
    topHolders: 5,
    imageColor: 'bg-orange-500',
  },
  {
    id: '3',
    symbol: 'Lmao2',
    name: 'Lmao2',
    status: 'New Pairs',
    price: 0.0008,
    mcap: 3680,
    volume: 3000,
    timeAgo: '38s',
    holders: 2,
    transactions: 23,
    change24h: 0,
    topHolders: 20,
    imageColor: 'bg-yellow-400',
  },
    {
    id: '4',
    symbol: 'BTCBOTTOM',
    name: 'BITCOIN pls go to moon',
    status: 'New Pairs',
    price: 0.0018,
    mcap: 3820,
    volume: 4000,
    timeAgo: '39s',
    holders: 19,
    transactions: 40,
    change24h: 2.1,
    topHolders: 8,
    imageColor: 'bg-orange-600',
  },

  // FINAL STRETCH
  {
    id: '5',
    symbol: 'MTXMAX',
    name: 'Multi-Tx Max',
    status: 'Final Stretch',
    price: 0.24,
    mcap: 2629000,
    volume: 1000000,
    timeAgo: '21h',
    holders: 230,
    transactions: 108,
    change24h: 64.2,
    topHolders: 5,
    imageColor: 'bg-green-500',
    isHot: true,
  },
  {
    id: '6',
    symbol: 'Sal2',
    name: 'Second Punch',
    status: 'Final Stretch',
    price: 0.045,
    mcap: 1130000,
    volume: 24000,
    timeAgo: '1m',
    holders: 73,
    transactions: 62,
    change24h: 20.5,
    topHolders: 9,
    imageColor: 'bg-blue-500',
  },
  {
    id: '7',
    symbol: 'MetaMask',
    name: 'MetaMask',
    status: 'Final Stretch',
    price: 0.12,
    mcap: 1050000,
    volume: 23000,
    timeAgo: '8m',
    holders: 382,
    transactions: 501,
    change24h: -10.2,
    topHolders: 15,
    imageColor: 'bg-orange-400',
  },
   {
    id: '8',
    symbol: 'REDBULL',
    name: 'RedBull Official Token',
    status: 'Final Stretch',
    price: 0.08,
    mcap: 862000,
    volume: 21000,
    timeAgo: '1m',
    holders: 32,
    transactions: 46,
    change24h: 3.2,
    topHolders: 12,
    imageColor: 'bg-pink-500',
  },


  // MIGRATED
  {
    id: '9',
    symbol: 'AVICI',
    name: 'Avici',
    status: 'Migrated',
    price: 1.24,
    mcap: 46300,
    volume: 11000,
    timeAgo: '22s',
    holders: 82,
    transactions: 31,
    change24h: 27.5,
    topHolders: 1,
    imageColor: 'bg-zinc-800',
  },
  {
    id: '10',
    symbol: 'Abrakheim',
    name: 'Cult of Abrakheim',
    status: 'Migrated',
    price: 0.85,
    mcap: 172000,
    volume: 7000,
    timeAgo: '52s',
    holders: 35,
    transactions: 289,
    change24h: 93.2,
    topHolders: 2,
    imageColor: 'bg-yellow-900',
  },
  {
    id: '11',
    symbol: 'NVIDIA',
    name: 'NVIDIA',
    status: 'Migrated',
    price: 4.20,
    mcap: 66000,
    volume: 14000,
    timeAgo: '1m',
    holders: 99,
    transactions: 125,
    change24h: 75.4,
    topHolders: 4,
    imageColor: 'bg-green-600',
  },
   {
    id: '12',
    symbol: 'BTCBOTTOM',
    name: 'BITCOIN pls go to moon',
    status: 'Migrated',
    price: 1.12,
    mcap: 17100,
    volume: 4000,
    timeAgo: '1m',
    holders: 147,
    transactions: 89,
    change24h: 1.5,
    topHolders: 6,
    imageColor: 'bg-orange-500',
  },
];

// --- Formatting Helpers ---
const formatMoney = (num: number) => {
  if (num >= 1000000) return `$${(num / 1000000).toFixed(2)}M`;
  if (num >= 1000) return `$${(num / 1000).toFixed(2)}K`;
  return `$${num.toFixed(2)}`;
};

const formatVol = (num: number) => {
  if (num >= 1000) return `V $${(num / 1000).toFixed(0)}K`;
  return `V $${num}`;
};

// --- Components ---

const TokenCard = ({ token }: { token: Token }) => {
  // Random flash effect for price updates simulation
  const [flash, setFlash] = useState(false);
  
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        setFlash(true);
        setTimeout(() => setFlash(false), 300);
      }
    }, 2000 + Math.random() * 3000);
    return () => clearInterval(interval);
  }, []);

  const isPositive = token.change24h >= 0;
  const colorClass = isPositive ? 'text-green-400' : 'text-red-500';

  return (
    <div className="group relative bg-[#0b0e14] hover:bg-[#131820] border border-[#1e232e] hover:border-blue-900/50 rounded-lg p-3 transition-all duration-200 mb-2">
      {/* Top Row: Image + Name + MarketCap */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex gap-3">
          <div className={`w-10 h-10 rounded md:w-12 md:h-12 flex-shrink-0 ${token.imageColor} flex items-center justify-center text-black font-bold text-xs overflow-hidden`}>
             {/* Placeholder for Image */}
             {token.symbol.substring(0,2)}
          </div>
          <div className="flex flex-col justify-between h-10 md:h-12">
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-100 text-sm leading-none">{token.symbol}</span>
              <span className="text-[10px] text-gray-500 truncate w-16 md:w-24">{token.name}</span>
              <span className="text-[10px] text-gray-600 bg-[#1a1f2e] px-1 rounded cursor-pointer hover:text-white">❏</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-gray-400">
              <span className={`text-green-400 font-mono`}>{token.timeAgo}</span>
              <div className="flex items-center gap-1">
                 <Users size={10} /> {token.holders}
              </div>
              <div className="flex items-center gap-1">
                 <Globe size={10} />
                 <Search size={10} />
                 <span className="text-gray-600">|</span>
                 <span className="text-gray-400">{token.topHolders} ☖</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <div className="text-xs font-bold text-blue-400">MC {formatMoney(token.mcap)}</div>
          <div className="text-[10px] text-gray-400">{formatVol(token.volume)}</div>
        </div>
      </div>

      {/* Middle Row: Stats & Badges */}
      <div className="flex items-center justify-between mt-2 text-[10px]">
        <div className="flex gap-3">
           <div className={`font-mono ${flash ? 'bg-white/10 rounded' : ''} transition-colors`}>
             F <span className="text-blue-300">0.05</span>
           </div>
           <div className="text-gray-500">TX {token.transactions}</div>
        </div>
        <div className={`flex items-center gap-1 ${colorClass}`}>
          {isPositive ? '↑' : '↓'} {Math.abs(token.change24h)}%
        </div>
      </div>
      
      {/* Bottom Row: Action Buttons */}
      <div className="mt-3 flex items-center justify-between gap-2">
         <div className="flex gap-1 text-[10px] text-gray-500">
            <div className="flex items-center gap-1">
              <Shield size={10} className="text-green-500" />
              <span>100%</span>
            </div>
            <div className="flex items-center gap-1">
              <Zap size={10} className="text-yellow-500" />
              <span>0%</span>
            </div>
         </div>

         <button className="bg-[#2f7fff] hover:bg-[#2560e6] text-white text-[10px] font-bold py-1 px-3 rounded flex items-center gap-1 transition-colors">
           <Zap size={10} fill="currentColor" /> 0 SOL
         </button>
      </div>
    </div>
  );
};

const Column = ({ title, icon, tokens }: { title: string, icon: React.ReactNode, tokens: Token[] }) => {
  return (
    <div className="flex flex-col h-full min-w-[320px]">
      {/* Column Header */}
      <div className="flex items-center justify-between px-2 py-3 border-b border-[#1e232e] bg-[#09090b]">
         <div className="flex items-center gap-2">
            {icon}
            <span className="text-sm font-bold text-gray-200">{title}</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-[10px] text-gray-500 bg-[#131820] px-2 py-1 rounded border border-[#1e232e]">
               <Zap size={10} className="text-blue-500"/>
               <span>0</span>
            </div>
            <div className="flex gap-1">
                <div className="w-6 h-4 bg-[#131820] rounded border border-[#1e232e] text-[8px] flex items-center justify-center text-gray-500 cursor-pointer hover:text-white">P1</div>
                <div className="w-6 h-4 bg-[#131820] rounded border border-[#1e232e] text-[8px] flex items-center justify-center text-gray-500 cursor-pointer hover:text-white">P2</div>
                <div className="w-6 h-4 bg-[#131820] rounded border border-[#1e232e] text-[8px] flex items-center justify-center text-gray-500 cursor-pointer hover:text-white">P3</div>
            </div>
            <Filter size={14} className="text-gray-500 hover:text-white cursor-pointer" />
         </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
        {tokens.map(t => (
          <TokenCard key={t.id} token={t} />
        ))}
        {tokens.length === 0 && (
           <div className="text-center text-gray-600 text-xs py-10">No tokens found</div>
        )}
      </div>
    </div>
  );
};

export default function Page() {
  const [activeTab, setActiveTab] = useState('Pulse');
  const [tokens, setTokens] = useState(INITIAL_DATA);

  // Simulating live price updates
  useEffect(() => {
    const interval = setInterval(() => {
      setTokens(prev => prev.map(t => ({
        ...t,
        price: t.price * (1 + (Math.random() * 0.02 - 0.01)),
        change24h: t.change24h + (Math.random() * 0.5 - 0.25)
      })));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const newPairs = tokens.filter(t => t.status === 'New Pairs');
  const finalStretch = tokens.filter(t => t.status === 'Final Stretch');
  const migrated = tokens.filter(t => t.status === 'Migrated');

  return (
    <div className="flex flex-col h-screen w-full bg-[#070a0e] text-gray-300 font-sans selection:bg-blue-500/30">
      
      {/* Navbar */}
      <header className="h-14 border-b border-[#1e232e] flex items-center justify-between px-4 bg-[#070a0e] z-50">
         <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
               <div className="w-6 h-6 bg-white clip-triangle"></div> {/* Logo placeholder */}
               <span className="font-bold text-white text-lg tracking-tight">AXIOM <span className="text-gray-500 text-sm font-normal">Pro</span></span>
            </div>
            
            <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-gray-400">
              {['Discover', 'Pulse', 'Trackers', 'Perpetuals', 'Yield', 'Vision', 'Portfolio'].map(item => (
                 <button 
                   key={item} 
                   onClick={() => setActiveTab(item)}
                   className={`${activeTab === item ? 'text-blue-400' : 'hover:text-white'} transition-colors`}
                 >
                   {item}
                 </button>
              ))}
            </nav>
         </div>

         <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
               <input 
                 type="text" 
                 placeholder="Search by token or CA..." 
                 className="bg-[#0f131a] border border-[#1e232e] rounded-full py-1.5 pl-9 pr-4 text-xs w-64 focus:outline-none focus:border-blue-500 text-white"
               />
               <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-600 border border-gray-800 rounded px-1">/</div>
            </div>
            
            <div className="flex items-center gap-2">
              <button className="bg-[#131820] hover:bg-[#1a202b] border border-[#1e232e] rounded-full px-3 py-1.5 text-xs font-medium flex items-center gap-2">
                 <img src="https://cryptologos.cc/logos/solana-sol-logo.png?v=029" className="w-4 h-4" alt="SOL" />
                 SOL
                 <ChevronDown size={12} />
              </button>
              
              <button className="bg-[#2f7fff] hover:bg-[#2560e6] text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-[0_0_15px_rgba(47,127,255,0.3)]">
                 Deposit
              </button>
              
              <div className="h-6 w-[1px] bg-[#1e232e] mx-1"></div>
              
              <button className="p-2 hover:bg-[#131820] rounded-lg text-gray-400 hover:text-white">
                <Settings size={16} />
              </button>
              <button className="p-2 hover:bg-[#131820] rounded-lg text-gray-400 hover:text-white">
                <Bell size={16} />
              </button>
              <button className="p-2 hover:bg-[#131820] rounded-lg text-gray-400 hover:text-white">
                <Wallet size={16} />
              </button>
            </div>
         </div>
      </header>

      {/* Sub-Header / Controls */}
      <div className="h-12 border-b border-[#1e232e] flex items-center justify-between px-4 bg-[#090b10]">
         <div className="flex items-center gap-4">
            <h1 className="text-white font-bold text-lg">Pulse</h1>
            <div className="flex gap-1 bg-[#131820] p-1 rounded-lg border border-[#1e232e]">
               <button className="px-3 py-0.5 bg-[#1e232e] rounded text-blue-400 text-xs font-bold shadow-sm">≡</button>
               <button className="px-3 py-0.5 text-gray-500 hover:text-white text-xs">☷</button>
            </div>
         </div>

         <div className="flex items-center gap-4 text-xs">
            <button className="flex items-center gap-2 text-gray-400 hover:text-white border border-[#1e232e] px-3 py-1.5 rounded-lg bg-[#131820]">
              <Settings size={12} /> Display <ChevronDown size={10} />
            </button>
            <div className="flex gap-2">
               <BarChart2 size={16} className="text-gray-500 cursor-pointer hover:text-white" />
               <MessageCircle size={16} className="text-gray-500 cursor-pointer hover:text-white" />
            </div>
            <div className="flex items-center gap-2 bg-[#131820] px-2 py-1 rounded border border-[#1e232e]">
               <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
               <span className="text-gray-300">10</span>
               <span className="text-gray-600">|</span>
               <span className="text-gray-300">0</span>
            </div>
         </div>
      </div>

      {/* Main Grid Content */}
      <main className="flex-1 overflow-hidden p-4 grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#070a0e]">
        
        {/* Column 1: New Pairs */}
        <div className="bg-[#090b10] rounded-xl border border-[#1e232e] flex flex-col overflow-hidden">
           <Column 
             title="New Pairs" 
             icon={<div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>}
             tokens={newPairs}
           />
        </div>

        {/* Column 2: Final Stretch */}
        <div className="bg-[#090b10] rounded-xl border border-[#1e232e] flex flex-col overflow-hidden">
           <Column 
             title="Final Stretch" 
             icon={<div className="w-2 h-2 bg-purple-500 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.8)]"></div>}
             tokens={finalStretch}
           />
        </div>

        {/* Column 3: Migrated */}
        <div className="bg-[#090b10] rounded-xl border border-[#1e232e] flex flex-col overflow-hidden">
           <Column 
             title="Migrated" 
             icon={<div className="w-2 h-2 bg-yellow-500 rounded-full shadow-[0_0_8px_rgba(234,179,8,0.8)]"></div>}
             tokens={migrated}
           />
        </div>

      </main>

      {/* Bottom Status Bar */}
      <footer className="h-8 border-t border-[#1e232e] bg-[#070a0e] flex items-center justify-between px-4 text-[10px] text-gray-500">
         <div className="flex items-center gap-4">
             <button className="flex items-center gap-1 px-2 py-0.5 bg-blue-900/20 text-blue-400 border border-blue-900/30 rounded">
                PRESET 1
             </button>
             <div className="flex gap-4">
                <div className="flex items-center gap-1 hover:text-white cursor-pointer"><Wallet size={10}/> Wallet</div>
                <div className="flex items-center gap-1 hover:text-white cursor-pointer"><MessageCircle size={10}/> Twitter</div>
                <div className="flex items-center gap-1 hover:text-white cursor-pointer"><Globe size={10}/> Discover</div>
             </div>
         </div>

         <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
               <span className="text-orange-400">🔥 $85.7K</span>
               <span className="text-blue-400">$2800</span>
               <span className="text-green-400">$131.45</span>
            </div>
            <div className="h-3 w-[1px] bg-[#1e232e]"></div>
            <div className="flex items-center gap-2 text-green-500 bg-green-900/10 px-2 py-0.5 rounded border border-green-900/20">
               <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
               Connection is stable
            </div>
            <span>GLOBAL v</span>
         </div>
      </footer>
    </div>
  );
}
