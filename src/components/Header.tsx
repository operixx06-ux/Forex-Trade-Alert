import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Bell, Mail, ToggleLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Header() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    fetchUser();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  return (
    <motion.header 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white/80 backdrop-blur-md border-b border-slate-100 px-8 py-3.5 flex items-center justify-between sticky top-0 z-10"
    >
      
      {/* Search Bar */}
      <div className="flex-1 max-w-md relative group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
        </div>
        <input 
          type="text" 
          placeholder="Search..." 
          className="block w-full pl-11 pr-4 py-2 bg-slate-50/50 border border-slate-100 rounded-full text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-medium"
        />
      </div>

      {/* Right Side Icons & Profile */}
      <div className="flex items-center gap-6">
        
        {/* Notifications */}
        <div className="flex items-center gap-5 text-slate-400">
          <button className="hover:text-slate-700 transition-colors relative">
            <Bell size={20} strokeWidth={2.2} />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
          </button>
          <button className="hover:text-slate-700 transition-colors">
            <Mail size={20} strokeWidth={2.2} />
          </button>
        </div>

        {/* Profile */}
        <div className="flex items-center gap-3.5 border-l border-slate-200 pl-6 cursor-pointer group">
          <img 
            src={user?.user_metadata?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.user_metadata?.full_name || user?.email || 'User')}&background=F97316&color=fff&rounded=true&bold=true`}
            alt={user?.user_metadata?.full_name || 'User Profile'} 
            className="w-9 h-9 rounded-full ring-2 ring-transparent group-hover:ring-indigo-100 transition-all"
          />
          <div className="hidden sm:block">
            <p className="text-[13px] font-bold text-slate-800 leading-tight group-hover:text-indigo-600 transition-colors">
              {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Loading...'}
            </p>
            <p className="text-[11px] font-medium text-slate-400">
              {user ? 'User' : 'Please log in'}
            </p>
          </div>
        </div>

        {/* Toggles */}
        <div className="flex items-center gap-4 pl-5 border-l border-slate-200">
           <button className="text-slate-300 hover:text-indigo-500 transition-colors">
             <ToggleLeft size={28} strokeWidth={1.5} />
           </button>
           <img 
             src="https://flagcdn.com/w40/gb.png" 
             alt="UK Flag" 
             className="w-6 h-4.5 rounded-[3px] shadow-sm object-cover"
           />
        </div>

      </div>
    </motion.header>
  );
}