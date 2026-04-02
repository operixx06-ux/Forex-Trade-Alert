import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit, Trash, Filter, ChevronDown, Check, Plus, X } from 'lucide-react';

export default function TradeList() {
  const [filterOpen, setFilterOpen] = useState(false);
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  
  // Custom select states for the alert modal
  const [pairDropdownOpen, setPairDropdownOpen] = useState(false);
  const [conditionDropdownOpen, setConditionDropdownOpen] = useState(false);
  const [selectedPair, setSelectedPair] = useState('ETH-USDT');
  const [selectedCondition, setSelectedCondition] = useState('above');
  const [targetPrice, setTargetPrice] = useState('');
  const [telegramNotify, setTelegramNotify] = useState(true);
  
  const [selectedFilters, setSelectedFilters] = useState<string[]>(['All']);
  const filterOptions = ['All', 'Completed', 'Open', 'Pending', 'Canceled'];

  const toggleFilter = (option: string) => {
    if (option === 'All') {
      setSelectedFilters(['All']);
    } else {
      let newFilters = selectedFilters.filter(f => f !== 'All');
      if (newFilters.includes(option)) {
        newFilters = newFilters.filter(f => f !== option);
      } else {
        newFilters.push(option);
      }
      
      if (newFilters.length === 0) {
        setSelectedFilters(['All']);
      } else {
        setSelectedFilters(newFilters);
      }
    }
  };

  const [trades, setTrades] = useState<any[]>([]);

  const [editingId, setEditingId] = useState<number | null>(null);

  const handleSaveAlert = () => {
    if (!targetPrice) return;
    
    if (editingId) {
      // Update existing alert
      setTrades(trades.map(trade => {
        if (trade.id === editingId) {
          return {
            ...trade,
            pair: selectedPair,
            type: selectedCondition === 'above' ? 'Above' : selectedCondition === 'below' ? 'Below' : 'Reaches Exactly',
            typeColor: selectedCondition === 'above' ? 'text-emerald-500' : selectedCondition === 'below' ? 'text-rose-500' : 'text-blue-500',
            tpPrice: targetPrice,
            tpPercent: '+7.5%',
          };
        }
        return trade;
      }));
    } else {
      // Create new alert
      const newAlert = {
        id: Date.now(),
        pair: selectedPair,
        status: 'Open',
        statusColor: 'bg-indigo-50 text-indigo-500',
        type: selectedCondition === 'above' ? 'Above' : selectedCondition === 'below' ? 'Below' : 'Reaches Exactly',
        typeColor: selectedCondition === 'above' ? 'text-emerald-500' : selectedCondition === 'below' ? 'text-rose-500' : 'text-blue-500',
        size: '14.39',
        entryPrice: '2,540',
        marginIsolated: '1,750.60',
        marginUsage: '31.77%',
        slPrice: '2,600',
        slPercent: '-2.1%',
        tpPrice: targetPrice,
        tpPercent: '+7.5%',
        pnl: '-315.2 USDT (-18.7%)',
        pnlColor: 'text-rose-500',
        isAlert: true
      };
      setTrades([newAlert, ...trades]);
    }

    setAlertModalOpen(false);
    setTargetPrice('');
    setEditingId(null);
    
    // Automatically switch to 'Open' or 'All' filter to see the new alert
    if (!selectedFilters.includes('All') && !selectedFilters.includes('Open')) {
      setSelectedFilters(['Open']);
    }
  };

  const handleDeleteAlert = (id: number) => {
    setTrades(trades.filter(trade => trade.id !== id));
  };

  const handleEditAlert = (trade: any) => {
    setEditingId(trade.id);
    setSelectedPair(trade.pair);
    
    // Determine condition from type
    if (trade.type === 'Above') setSelectedCondition('above');
    else if (trade.type === 'Below') setSelectedCondition('below');
    else setSelectedCondition('exactly');
    
    setTargetPrice(trade.tpPrice);
    // Determine telegram notify from tpPercent
    setTelegramNotify(trade.tpPercent);
    
    setAlertModalOpen(true);
  };

  const filteredTrades = selectedFilters.includes('All') 
    ? trades 
    : trades.filter(trade => selectedFilters.includes(trade.status));

  return (
    <div className="mt-6">
      <div className="flex items-center mb-4 gap-3 relative justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <button 
            onClick={() => setFilterOpen(!filterOpen)}
            className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 text-[13px] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 px-4 py-2 font-bold shadow-sm hover:bg-slate-50 transition-colors"
          >
              <Filter size={16} className="text-slate-400" />
              Filter
              <ChevronDown size={14} className="text-slate-400 ml-1" />
            </button>
            
            {filterOpen && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg z-20 py-2">
                {filterOptions.map(option => {
                  const isSelected = selectedFilters.includes(option);
                  return (
                    <button
                      key={option}
                      onClick={() => toggleFilter(option)}
                      className={`w-full text-left px-4 py-2 text-[13px] font-semibold transition-colors flex items-center justify-between ${
                        isSelected 
                          ? 'bg-indigo-50 text-indigo-600' 
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                      }`}
                    >
                      {option}
                      {isSelected && <Check size={14} strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          
          {(!selectedFilters.includes('All') && selectedFilters.length > 0) && (
            <div className="flex flex-wrap gap-2">
              {selectedFilters.map(filter => (
                <div key={filter} className="bg-slate-100 text-slate-600 text-[12px] font-bold px-3 py-1.5 rounded-md flex items-center gap-2">
                  {filter}
                  <button 
                    onClick={() => toggleFilter(filter)}
                    className="hover:text-rose-500 transition-colors"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button 
          onClick={() => {
            setEditingId(null);
            setSelectedPair('ETH-USDT');
            setSelectedCondition('above');
            setTargetPrice('');
            setTelegramNotify(true);
            setAlertModalOpen(true);
          }}
          className="flex items-center gap-2 bg-indigo-500 text-white text-[13px] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 px-4 py-2 font-bold shadow-sm hover:bg-indigo-600 transition-colors"
        >
          <Plus size={16} />
          Set Alert
        </button>
      </div>

      <div className="space-y-4">
        {filteredTrades.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-8 text-slate-500 font-medium bg-white rounded-2xl border border-slate-100 shadow-sm"
          >
            No trades match the selected filters.
          </motion.div>
        ) : (
          <AnimatePresence>
            {filteredTrades.map((trade, index) => (
              <motion.div 
                key={trade.id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center justify-between"
              >
                <div className="flex-1 flex items-center justify-between">
                  {/* Header info */}
                <div className="w-1/4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 bg-indigo-50 rounded-full flex items-center justify-center">
                      <span className="text-indigo-600 font-black text-[10px]">{trade.pair[0]}</span>
                    </div>
                    <span className="font-bold text-slate-800 text-[15px] tracking-tight">{trade.pair}</span>
                    <span className={`${trade.statusColor} text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-widest`}>
                      {trade.status}
                    </span>
                    {trade.showAdl && (
                      <span className="text-slate-400 text-[10px] font-bold ml-1 tracking-wider">ADL</span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-[11px] text-slate-400 font-semibold tracking-wide mb-1 uppercase">Type</div>
                      <div className={`text-[13px] font-bold ${trade.typeColor}`}>{trade.type}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400 font-semibold tracking-wide mb-1 uppercase">Size (ETH)</div>
                      <div className="text-[13px] font-bold text-slate-800">{trade.size}</div>
                    </div>
                  </div>
                </div>

                {/* Entry / Margin */}
                <div className="w-1/4">
                  <div className="grid grid-cols-2 gap-4 mt-9">
                    <div>
                      <div className="text-[11px] text-slate-400 font-semibold tracking-wide mb-1 uppercase">Entry Price</div>
                      <div className="text-[13px] font-bold text-slate-800">{trade.entryPrice}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400 font-semibold tracking-wide mb-1 uppercase">Margin (Isolated)</div>
                      <div className="text-[13px] font-bold text-slate-800">{trade.marginIsolated}</div>
                    </div>
                  </div>
                </div>

                {/* Usage */}
                <div className="w-1/6">
                  <div className="mt-9">
                    <div className="text-[11px] text-slate-400 font-semibold tracking-wide mb-1 uppercase">Margin (Usage)</div>
                    <div className="text-[13px] font-bold text-slate-800">{trade.marginUsage}</div>
                  </div>
                </div>

                {/* Progress / PNL */}
                <div className="w-1/3 pl-8">
                  <div className="flex justify-between text-[11px] font-bold mb-1.5">
                    {trade.isAlert ? (
                      <>
                        <span className="text-rose-500 text-left">({trade.slPercent})<br/><span className="text-slate-800 text-[13px]">{trade.slPrice}</span></span>
                        <span className="text-slate-800 text-[13px] mt-3">{trade.entryPrice}</span>
                        <span className="text-emerald-500 text-right">({trade.tpPercent})<br/><span className="text-slate-800 text-[13px]">{trade.tpPrice}</span></span>
                      </>
                    ) : (
                      <>
                        <span className="text-rose-500 text-left">({trade.slPercent})<br/><span className="text-slate-800 text-[13px]">{trade.slPrice}</span></span>
                        <span className="text-slate-800 text-[13px] mt-3">{trade.entryPrice}</span>
                        <span className="text-emerald-500 text-right">({trade.tpPercent})<br/><span className="text-slate-800 text-[13px]">{trade.tpPrice}</span></span>
                      </>
                    )}
                  </div>
                  
                  {/* Progress bar mock */}
                  <div className="h-1 w-full bg-slate-100 rounded-full flex mt-2.5 mb-2.5">
                    {trade.isAlert ? (
                      <>
                        <div className="w-1/3 bg-emerald-500 rounded-l-full"></div>
                        <div className="w-1/3 bg-slate-200"></div>
                        <div className="w-1/3 bg-rose-400 rounded-r-full"></div>
                      </>
                    ) : (
                      <>
                        <div className="w-1/3 bg-emerald-500 rounded-l-full"></div>
                        <div className="w-1/3 bg-slate-200"></div>
                        <div className="w-1/3 bg-rose-400 rounded-r-full"></div>
                      </>
                    )}
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wide">
                    {trade.isAlert ? (
                      <>
                        <span>SL 1/2</span>
                        <span className="text-slate-500">PNL <span className={`${trade.pnlColor} font-black`}>{trade.pnl}</span></span>
                        <span>TP 1/2</span>
                      </>
                    ) : (
                      <>
                        <span>SL 1/2</span>
                        <span className="text-slate-500">PNL <span className={`${trade.pnlColor} font-black`}>{trade.pnl}</span></span>
                        <span>TP 1/2</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="ml-6 flex flex-col gap-2 border-l border-slate-100 pl-6 text-slate-400">
                <button 
                  onClick={() => handleEditAlert(trade)}
                  className="hover:text-indigo-500 transition-colors bg-slate-50 hover:bg-indigo-50 p-2 rounded-lg"
                >
                  <Edit size={14} strokeWidth={2.5} />
                </button>
                <button 
                  onClick={() => handleDeleteAlert(trade.id)}
                  className="hover:text-indigo-500 transition-colors bg-slate-50 hover:bg-indigo-50 p-2 rounded-lg"
                >
                  <Trash size={14} strokeWidth={2.5} />
                </button>
              </div>
            </motion.div>
          ))
          }
          </AnimatePresence>
        )}
      </div>

      {/* Alert Modal */}
      <AnimatePresence>
      {alertModalOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div 
            className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm transition-opacity"
            onClick={() => setAlertModalOpen(false)}
          ></div>
          
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md relative z-10 overflow-hidden border border-slate-100"
          >
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">
                {editingId ? 'Edit Price Alert' : 'Set Price Alert'}
              </h3>
              <button 
                onClick={() => setAlertModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wide mb-2">Currency Pair</label>
                <div className="relative">
                  <button 
                    type="button"
                    onClick={() => {
                      setPairDropdownOpen(!pairDropdownOpen);
                      setConditionDropdownOpen(false);
                    }}
                    className="w-full flex items-center justify-between bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 px-4 py-2.5 font-medium transition-colors cursor-pointer"
                  >
                    {selectedPair}
                    <ChevronDown className="text-slate-400" size={16} />
                  </button>
                  
                  <AnimatePresence>
                  {pairDropdownOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-1 overflow-hidden"
                    >
                      {['ETH-USDT', 'BTC-USDT', 'SOL-USDT'].map(pair => (
                        <button
                          key={pair}
                          onClick={() => {
                            setSelectedPair(pair);
                            setPairDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors ${
                            selectedPair === pair 
                              ? 'bg-indigo-50 text-indigo-600' 
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {pair}
                        </button>
                      ))}
                    </motion.div>
                  )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wide mb-2">Condition</label>
                  <div className="relative">
                    <button 
                      type="button"
                      onClick={() => {
                        setConditionDropdownOpen(!conditionDropdownOpen);
                        setPairDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between border text-sm rounded-xl focus:outline-none focus:ring-2 px-4 py-2.5 font-bold transition-colors cursor-pointer ${
                        selectedCondition === 'above' 
                          ? 'bg-emerald-50 border-emerald-100 text-emerald-600 focus:ring-emerald-500/20' 
                          : selectedCondition === 'below'
                          ? 'bg-rose-50 border-rose-100 text-rose-600 focus:ring-rose-500/20'
                          : 'bg-blue-50 border-blue-100 text-blue-600 focus:ring-blue-500/20'
                      }`}
                    >
                      {selectedCondition === 'above' ? 'Above' : selectedCondition === 'below' ? 'Below' : 'Exact'}
                      <ChevronDown className={selectedCondition === 'above' ? 'text-emerald-500/70' : selectedCondition === 'below' ? 'text-rose-500/70' : 'text-blue-500/70'} size={16} />
                    </button>

                    <AnimatePresence>
                    {conditionDropdownOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-1 overflow-hidden"
                      >
                        {[
                          { value: 'above', label: 'Above', colorClass: 'text-emerald-500 hover:bg-emerald-50' },
                          { value: 'below', label: 'Below', colorClass: 'text-rose-500 hover:bg-rose-50' },
                          { value: 'exactly', label: 'Exact', colorClass: 'text-blue-500 hover:bg-blue-50' }
                        ].map(cond => (
                          <button
                            key={cond.value}
                            onClick={() => {
                              setSelectedCondition(cond.value);
                              setConditionDropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2.5 text-sm font-bold transition-colors ${
                              selectedCondition === cond.value 
                                ? cond.value === 'above' ? 'bg-emerald-50 text-emerald-600' : cond.value === 'below' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                                : cond.colorClass
                            }`}
                          >
                            {cond.label}
                          </button>
                        ))}
                      </motion.div>
                    )}
                    </AnimatePresence>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wide mb-2">Target Price</label>
                  <input 
                    type="number" 
                    placeholder="0.00"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 block px-4 py-2.5 font-medium transition-colors placeholder-slate-400"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-3 p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={telegramNotify}
                    onChange={(e) => setTelegramNotify(e.target.checked)}
                    className="w-4 h-4 rounded border-indigo-300 text-indigo-500 focus:ring-indigo-500 focus:outline-none" 
                  />
                  <div>
                    <div className="text-sm font-bold text-slate-800">Telegram Notification</div>
                    <div className="text-[11px] text-slate-500 font-medium">Receive an instant message when triggered</div>
                  </div>
                </label>
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50">
              <button 
                onClick={() => setAlertModalOpen(false)}
                className="px-5 py-2 text-[13px] font-bold text-slate-500 hover:text-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button 
                  onClick={handleSaveAlert}
                  disabled={!targetPrice}
                  className="px-5 py-2 bg-indigo-500 text-white text-[13px] font-bold rounded-lg hover:bg-indigo-600 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                {editingId ? 'Update Alert' : 'Save Alert'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}