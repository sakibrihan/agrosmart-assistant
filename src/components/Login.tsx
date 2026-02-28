import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, Lock, ArrowRight, Sprout, Loader2 } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    phone: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePhone = (phone: string) => {
    // Basic validation for 10+ digits, optionally starting with +
    return /^\+?[\d\s-]{10,}$/.test(phone);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const isValid = method === 'email' ? validateEmail(formData.email) : validatePhone(formData.phone);

    // Simulate a small delay for better UX
    setTimeout(() => {
      setLoading(false);
      if (isValid) {
        onLogin();
      } else {
        alert(`Please enter a valid ${method === 'email' ? 'email address' : 'mobile number'}.`);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=2940&auto=format&fit=crop')" }}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/95 backdrop-blur-xl p-8 rounded-3xl shadow-2xl w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
            <Sprout size={32} className="text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">Welcome Back</h1>
          <p className="text-gray-500 mt-2">Login to AgroSmart to continue</p>
        </div>

        {/* Toggle Method */}
        <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
          <button
            onClick={() => setMethod('email')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              method === 'email' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Email
          </button>
          <button
            onClick={() => setMethod('phone')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              method === 'phone' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Mobile
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            key={method}
          >
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {method === 'email' ? 'Email Address' : 'Mobile Number'}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {method === 'email' ? <Mail size={20} className="text-gray-400" /> : <Phone size={20} className="text-gray-400" />}
              </div>
              <input
                type={method === 'email' ? 'email' : 'tel'}
                name={method}
                required
                placeholder={method === 'email' ? 'you@example.com' : '+91 98765 43210'}
                className="w-full pl-10 p-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                onChange={handleInputChange}
              />
            </div>
          </motion.div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] flex justify-center items-center mt-6"
          >
            {loading ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>
                Login <ArrowRight size={20} className="ml-2" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          By continuing, you agree to AgroSmart's <a href="#" className="text-emerald-600 hover:underline">Terms</a> & <a href="#" className="text-emerald-600 hover:underline">Privacy Policy</a>
        </p>
      </motion.div>
    </div>
  );
}
