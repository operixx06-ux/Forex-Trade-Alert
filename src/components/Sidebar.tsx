import React from 'react';
import { motion } from 'framer-motion';
import logoImg from '../assets/Operixx Logos.png';
import { 
  LayoutDashboard, 
  BarChart2, 
  Wallet, 
  CreditCard, 
  ShieldCheck, 
  Briefcase, 
  Droplets, 
  RefreshCw,
  Menu,
  Table,
  LineChart,
  FormInput,
  DollarSign,
  Settings,
  Layers,
  FileText,
  HelpCircle,
  ArrowLeft
} from 'lucide-react';

export default function Sidebar() {
  const menuItems = [
    { icon: <LayoutDashboard size={18} />, label: 'Markets', active: false },
    { icon: <BarChart2 size={18} />, label: 'Trading', active: true },
    { icon: <Wallet size={18} />, label: 'Wallet', active: false },
    { icon: <CreditCard size={18} />, label: 'Loans', active: false },
    { icon: <ShieldCheck size={18} />, label: 'Vaults', active: false },
    { icon: <Briefcase size={18} />, label: 'Portfolio', active: false },
    { icon: <Droplets size={18} />, label: 'Liquidity pools', active: false },
    { icon: <RefreshCw size={18} />, label: 'Swap', active: false },
  ];

  const uiElements = [
    { icon: <Menu size={18} />, label: 'Menu Styles' },
    { icon: <Table size={18} />, label: 'Tables' },
    { icon: <LineChart size={18} />, label: 'Charts' },
    { icon: <FormInput size={18} />, label: 'Forms' },
    { icon: <DollarSign size={18} />, label: 'Pricing' },
    { icon: <Settings size={18} />, label: 'Settings' },
    { icon: <Layers size={18} />, label: 'Modals/Pop-Ups' },
  ];

  const docsElements = [
    { icon: <FileText size={18} />, label: 'Documentation' },
    { icon: <HelpCircle size={18} />, label: 'Support' },
  ];

  return (
    <div className="w-64 bg-white h-screen border-r border-gray-100 flex flex-col overflow-y-auto hidden md:flex sticky top-0">
      {/* Logo */}
      <div className="p-6 flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <img src={logoImg} alt="OX Trade Logo" className="w-8 h-8 rounded-lg shadow-sm object-cover" />
          <span className="text-xl font-bold text-slate-800 tracking-tight">OX Trade</span>
        </div>
        <button className="text-slate-400 hover:text-slate-600 transition-colors">
          <ArrowLeft size={18} strokeWidth={2.5} />
        </button>
      </div>

      <div className="flex-1 px-4 pb-6">
        {/* Pages Section */}
        <div className="mb-8">
          <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 px-3">PAGES</h3>
          <ul className="space-y-1">
            {menuItems.map((item, index) => (
              <motion.li 
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <a 
                  href="#" 
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
                    item.active 
                      ? 'bg-indigo-500 text-white shadow-md shadow-indigo-200/50' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`${item.active ? 'text-white' : 'text-slate-400'}`}>
                      {React.cloneElement(item.icon, { size: 18, strokeWidth: item.active ? 2.5 : 2 })}
                    </span>
                    {item.label}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={item.active ? 'text-indigo-200' : 'text-slate-300'}>›</span>
                  </div>
                </a>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* UI Elements Section */}
        <div className="mb-8">
          <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 px-3">UI ELEMENTS</h3>
          <ul className="space-y-1">
            {uiElements.map((item, index) => (
              <motion.li 
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: (menuItems.length + index) * 0.05 }}
              >
                <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-all duration-200">
                  <span className="text-slate-400">
                    {React.cloneElement(item.icon, { size: 18, strokeWidth: 2 })}
                  </span>
                  {item.label}
                </a>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Documentation Section */}
        <div>
          <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 px-3">DOCUMENTATION & SUPPORT</h3>
          <ul className="space-y-1">
            {docsElements.map((item, index) => (
              <motion.li 
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: (menuItems.length + uiElements.length + index) * 0.05 }}
              >
                <a href="#" className="flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-all duration-200">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400">
                      {React.cloneElement(item.icon, { size: 18, strokeWidth: 2 })}
                    </span>
                    {item.label}
                  </div>
                  <span className="text-slate-300">›</span>
                </a>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}