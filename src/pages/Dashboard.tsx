import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import TradeList from '../components/TradeList';
import { Settings, ChevronDown } from 'lucide-react';
import Chart from '../components/Chart';
import { subscribeToForexPrices, type TickData, SUPPORTED_PAIRS } from '../lib/tiingoAPI';
import { AnimatePresence } from 'framer-motion';

export default function Dashboard() {
  const navigate = useNavigate();
  const [currentPair, setCurrentPair] = useState('eurusd');
  const [tickerData, setTickerData] = useState<TickData | null>(null);
  const [isPairDropdownOpen, setIsPairDropdownOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToForexPrices((tick) => {
      if (tick.ticker === currentPair) {
        setTickerData(tick);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [currentPair]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const pairInfo = SUPPORTED_PAIRS[currentPair];
  const displayPair = pairInfo ? `${pairInfo.base}-${pairInfo.quote}` : 'EUR-USD';
  const displayPrice = tickerData ? tickerData.midPrice.toFixed(5) : '1.05000';
  const displayMark = tickerData ? tickerData.midPrice.toFixed(5) : '1.05000';
  const displayIndex = tickerData ? (tickerData.midPrice - 0.00005).toFixed(5) : '1.04995';
  const display24hHigh = tickerData ? (tickerData.midPrice + 0.0025).toFixed(5) : '1.05250';
  const display24hLow = tickerData ? (tickerData.midPrice - 0.0025).toFixed(5) : '1.04750';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-gray-900">
      <Sidebar />
      
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <Header />
        
        <main className="p-8">
          <div className="max-w-7xl mx-auto">
            
            {/* Page Title & Crypto Header */}
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="mb-6"
            >
              <h1 className="text-3xl font-bold text-slate-800 tracking-tight mb-6">Trade</h1>
              
              <div className="flex items-center justify-between bg-white px-6 py-4 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-4 border-r border-slate-200 pr-8 min-w-[200px]">
                  <div className="flex flex-col justify-center">
                    <div className="flex items-baseline gap-3">
                      <div className="text-[20px] font-medium text-[#4ade80] tabular-nums leading-none">{displayPrice}</div>
                      <div className="text-[14px] font-semibold text-slate-700 leading-none">{displayPair}</div>
                    </div>
                    <div className="text-[13px] text-slate-400 font-medium mt-1.5">Forex</div>
                  </div>
                </div>

                <div className="flex justify-around px-8 flex-1">
                  <div className="flex flex-col items-center">
                    <div className="text-[12px] text-slate-400 font-medium mb-1">Mark</div>
                    <div className="font-semibold text-slate-700 text-[14px] tabular-nums">{displayMark}</div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="text-[12px] text-slate-400 font-medium mb-1">Index</div>
                    <div className="font-semibold text-slate-700 text-[14px] tabular-nums">{displayIndex}</div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="text-[12px] text-slate-400 font-medium mb-1">Funding / Countdown</div>
                    <div className="font-semibold text-slate-700 text-[14px] tabular-nums">0.0044% / 00:38:34</div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="text-[12px] text-slate-400 font-medium mb-1">24H Change</div>
                    <div className="font-semibold text-rose-400 text-[14px] tabular-nums">-11.60 -0.44%</div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="text-[12px] text-slate-400 font-medium mb-1">24H High / Low</div>
                    <div className="font-semibold text-slate-700 text-[14px] tabular-nums">{display24hHigh} / {display24hLow}</div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="text-[12px] text-slate-400 font-medium mb-1">24H Volume</div>
                    <div className="font-semibold text-slate-700 text-[14px] tabular-nums">335K / 804M</div>
                  </div>
                </div>

                <div className="pl-4 flex gap-4 items-center">
                  <div className="relative">
                    <button 
                      type="button"
                      onClick={() => setIsPairDropdownOpen(!isPairDropdownOpen)}
                      className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 text-[13px] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 px-3 py-1.5 font-medium hover:bg-slate-50 transition-colors"
                    >
                      {displayPair}
                      <ChevronDown size={16} className="text-slate-400" />
                    </button>
                    
                    <AnimatePresence>
                      {isPairDropdownOpen && (
                        <motion.div 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-2 overflow-hidden"
                        >
                          {Object.entries(SUPPORTED_PAIRS).map(([key, pair]) => (
                            <button
                              key={key}
                              onClick={() => {
                                setCurrentPair(key);
                                setIsPairDropdownOpen(false);
                              }}
                              className={`w-full text-left px-4 py-2 text-[13px] font-semibold transition-colors flex items-center justify-between ${
                                currentPair === key 
                                  ? 'bg-indigo-50 text-indigo-600' 
                                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                              }`}
                            >
                              {pair.base}/{pair.quote}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <button className="text-slate-400 hover:text-slate-600 transition-colors">
                    <Settings size={22} strokeWidth={2} />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Main Content Area */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
              className="space-y-6"
            >
              <Chart currentPair={currentPair} tickerData={tickerData} />
              <TradeList />
            </motion.div>

            {/* Logout Debug Button (Temporary for flow testing) */}
            <div className="mt-12 pt-8 border-t border-gray-200 text-center">
              <button 
                onClick={handleLogout}
                className="text-sm text-gray-400 hover:text-red-500 transition-colors"
              >
                Logout / Switch Account
              </button>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}