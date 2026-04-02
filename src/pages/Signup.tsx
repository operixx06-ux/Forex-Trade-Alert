import React, { useState } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import logoImg from '../assets/Operixx Logos.png';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSocialClick = (provider: string) => {
    setAlertMsg(`${provider} sign-in is coming soon!`);
    setTimeout(() => setAlertMsg(''), 3000);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name) {
      setAlertMsg('Please fill in all fields');
      setTimeout(() => setAlertMsg(''), 3000);
      return;
    }

    setIsLoading(true);
    
    try {
      // 1. Sign up the user
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          }
        }
      });

      if (error) throw error;

      if (data.user) {
        setAlertMsg('Account created successfully! Redirecting...');
        setTimeout(() => navigate('/dashboard'), 1500);
      }
    } catch (error: any) {
      setAlertMsg(error.message || 'An error occurred during sign up');
      setTimeout(() => setAlertMsg(''), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white font-sans text-gray-900">
      
      {/* LEFT COLUMN - AUTH FORM */}
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex-1 flex flex-col justify-center px-8 sm:px-16 md:px-24 lg:px-32 xl:px-40 relative"
      >
        
        {/* Toast Alert */}
        <AnimatePresence>
          {alertMsg && (
            <motion.div 
              initial={{ opacity: 0, y: -20, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: -20, x: '-50%' }}
              className="absolute top-8 left-1/2 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg flex items-center shadow-sm z-50"
            >
              <AlertCircle className="w-5 h-5 mr-2 text-blue-500" />
              <span className="font-medium">{alertMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Logo Placeholder */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="absolute top-8 left-8 sm:left-16 md:left-24 lg:left-32 xl:left-40"
        >
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="OX Trade Logo" className="w-8 h-8 rounded-lg shadow-sm object-cover" />
            <span className="text-xl font-bold text-slate-800 tracking-tight">OX Trade</span>
          </div>
        </motion.div>

        <div className="w-full max-w-md mx-auto">
          <h1 className="text-3xl font-bold mb-2">Get Started Now</h1>
          <p className="text-gray-500 mb-8">Enter your credentials to access your account</p>

          {/* Social Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="flex gap-4 mb-6"
          >
            <motion.button 
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSocialClick('Google')}
              className="flex-1 flex items-center justify-center py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              <span className="text-sm font-medium">Log in with Google</span>
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSocialClick('Apple')}
              className="flex-1 flex items-center justify-center py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16.365 7.172c.866-1.048 1.45-2.392 1.292-3.738-1.157.047-2.553.77-3.45 1.818-.8.924-1.492 2.308-1.303 3.616 1.295.1 2.593-.647 3.461-1.696zm-1.578 4.542c-.033 2.537 2.227 3.398 2.33 3.444-.019.06-.358 1.226-1.186 2.434-.716 1.043-1.464 2.08-2.624 2.102-1.14.02-1.516-.672-2.822-.672-1.306 0-1.725.65-2.803.693-1.12.043-1.986-1.114-2.706-2.146-1.46-2.092-2.583-5.918-1.096-8.487.737-1.272 2.036-2.083 3.44-2.104 1.102-.02 2.13.737 2.802.737.673 0 1.848-.89 3.16-.76 1.344.053 2.553.543 3.313 1.55-.99.598-1.776 1.636-1.81 3.209z" />
              </svg>
              <span className="text-sm font-medium">Log in with Apple</span>
            </motion.button>
          </motion.div>

          {/* Divider */}
          <div className="relative flex items-center mb-6">
            <div className="flex-grow border-t border-gray-200"></div>
            <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">or</span>
            <div className="flex-grow border-t border-gray-200"></div>
          </div>

          {/* Form */}
          <motion.form 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="space-y-4" 
            onSubmit={handleSignup}
          >
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-900">Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rafiqur Rahman"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-900">Email address</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rafiqur51@company.com"
                className="w-full px-4 py-2.5 rounded-xl border border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400 shadow-sm"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-medium text-gray-900">Password</label>
              </div>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="min 8 chars"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center mt-6 mb-6">
              <input 
                type="checkbox" 
                id="terms" 
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
                I agree to the <button type="button" className="font-semibold text-gray-900 hover:underline">Terms & Privacy</button>
              </label>
            </div>

            <motion.button 
              whileHover={!isLoading ? { scale: 1.01 } : {}}
              whileTap={!isLoading ? { scale: 0.99 } : {}}
              type="submit"
              disabled={isLoading}
              className={`w-full text-white font-medium py-3 rounded-xl transition-colors shadow-sm flex items-center justify-center ${
                isLoading ? 'bg-blue-400 cursor-not-allowed' : 'bg-[#4A65FF] hover:bg-blue-700'
              }`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </motion.button>
          </motion.form>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="mt-8 text-sm text-gray-600 font-medium text-center"
          >
            Have an account ? <Link to="/login" className="text-blue-600 hover:underline">Sign in</Link>
          </motion.p>
        </div>

        <div className="absolute bottom-8 left-8 sm:left-16 md:left-24 lg:left-32 xl:left-40 text-xs text-gray-400 font-medium">
          2022 Acme, All right Reserved
        </div>
      </motion.div>

      {/* RIGHT COLUMN - MARKETING BANNER */}
      <motion.div 
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="hidden lg:flex flex-1 bg-[#3B5BFC] text-white p-12 flex-col justify-between relative overflow-hidden my-4 mr-4 rounded-[2rem]"
      >
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white opacity-5 rounded-full translate-y-1/3 -translate-x-1/4"></div>

        <div className="z-10 mt-8">
          <h2 className="text-4xl font-semibold mb-4 leading-tight">The simplest way to manage<br/>your workforce</h2>
          <p className="text-blue-100 text-lg">Enter your credentials to access your account</p>
        </div>

        {/* Mockup Dashboard Illustration */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="z-10 w-full max-w-lg mx-auto bg-[#F8FAFC] rounded-2xl shadow-2xl p-4 transform translate-y-8"
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-4 text-gray-800">
            <div className="font-bold text-lg">Dashboard</div>
            <div className="flex items-center space-x-2">
              <div className="flex -space-x-2">
                <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white"></div>
                <div className="w-6 h-6 rounded-full bg-orange-400 border-2 border-white"></div>
                <div className="w-6 h-6 rounded-full bg-green-500 border-2 border-white"></div>
              </div>
              <button className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-xs font-semibold">+ Add members</button>
            </div>
          </div>
          
          {/* Stats row */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
              <div className="text-xs text-gray-500 font-medium mb-1">Productive Time / Day</div>
              <div className="text-xl font-bold text-gray-800">12.4 hr</div>
              <div className="text-xs text-green-500 font-medium mt-1">↑ +23% last week</div>
            </div>
            <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden">
              <div className="text-xs text-gray-500 font-medium mb-1">Focused Time</div>
              <div className="text-xl font-bold text-gray-800">8.5 hr</div>
              <div className="text-xs text-red-500 font-medium mt-1">↓ -18% last week</div>
              
              {/* Overlay mini-modal mockup */}
              <div className="absolute right-0 top-0 bottom-0 w-3/4 bg-white shadow-[-4px_0_15px_rgba(0,0,0,0.05)] border-l border-gray-100 p-3 z-20">
                 <div className="flex justify-between items-center mb-2">
                   <div className="text-xs font-bold text-gray-800">Add Member</div>
                   <div className="w-4 h-4 rounded-full bg-gray-100 flex items-center justify-center text-[10px] text-gray-500">×</div>
                 </div>
                 <div className="flex space-x-2 mb-3">
                   <div className="flex-1 bg-gray-50 border border-gray-200 rounded-md p-1.5 text-[10px] text-gray-400 flex justify-between items-center">
                     <span>rafiqur51@gmail.com</span>
                     <span className="text-gray-600 font-medium">Viewer ⌄</span>
                   </div>
                   <button className="bg-[#4A65FF] text-white text-[10px] px-2 rounded-md font-medium">Send invite</button>
                 </div>
                 <div className="text-[10px] text-gray-500 mb-2">Members</div>
                 <div className="space-y-2">
                   <div className="flex items-center justify-between">
                     <div className="flex items-center space-x-2">
                       <div className="w-5 h-5 rounded-full bg-blue-100"></div>
                       <div>
                         <div className="text-[10px] font-semibold text-gray-800">Leslie Alexander <span className="bg-blue-100 text-blue-600 px-1 rounded text-[8px]">You</span></div>
                         <div className="text-[8px] text-gray-400">sanders@example.com</div>
                       </div>
                     </div>
                     <div className="text-[10px] text-gray-500">Owner ⌄</div>
                   </div>
                   <div className="flex items-center justify-between">
                     <div className="flex items-center space-x-2">
                       <div className="w-5 h-5 rounded-full bg-purple-100"></div>
                       <div>
                         <div className="text-[10px] font-semibold text-gray-800">Courtney Henry</div>
                         <div className="text-[8px] text-gray-400">dobbin@example.com</div>
                       </div>
                     </div>
                     <div className="text-[10px] text-gray-500">Editor ⌄</div>
                   </div>
                 </div>
              </div>
            </div>
          </div>

          {/* List row */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3">
            <div className="text-xs font-bold text-gray-800 mb-2">Team's Utilization</div>
            <div className="space-y-2">
              {[
                { name: 'Marketing', init: 'M', color: 'bg-blue-500', over: '40.00%', under: '20.00%', badge: 'HIGH', bColor: 'text-red-500 bg-red-50' },
                { name: 'Customer Success', init: 'C', color: 'bg-orange-400', over: '25.00%', under: '30.00%', badge: 'MEDIUM', bColor: 'text-green-500 bg-green-50' },
                { name: 'Dev Team', init: 'D', color: 'bg-red-400', over: '02.00%', under: '60.00%', badge: 'LOW', bColor: 'text-blue-500 bg-blue-50' },
                { name: 'Sales Team', init: 'S', color: 'bg-blue-600', over: '12.00%', under: '12.00%', badge: 'HIGH', bColor: 'text-red-500 bg-red-50' },
              ].map((team, i) => (
                <div key={i} className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center space-x-2 w-24">
                    <div className={`w-4 h-4 rounded-full ${team.color} text-white flex items-center justify-center text-[8px]`}>{team.init}</div>
                    <span className="text-gray-700 font-medium">{team.name}</span>
                  </div>
                  <div className={`px-1.5 py-0.5 rounded ${team.bColor} font-bold`}>{team.badge}</div>
                  <div className="text-gray-500 w-12 text-right">{team.over}</div>
                  <div className="text-gray-500 w-12 text-right">{team.under}</div>
                  <div className="w-16 h-1 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: team.over }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Footer Logos */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="z-10 flex justify-between items-center text-white/70 mt-12 px-8"
        >
          <div className="font-semibold text-lg flex items-center"><span className="text-2xl mr-1">💬</span> WeChat</div>
          <div className="font-bold text-xl">Booking.com</div>
          <div className="font-semibold text-xl tracking-tight">Google</div>
          <div className="font-bold text-lg flex items-center"><span className="w-5 h-5 rounded-full bg-green-500 mr-1 inline-block"></span> Spotify</div>
          <div className="font-bold text-xl tracking-tighter">stripe</div>
        </motion.div>
      </motion.div>
    </div>
  );
}
