import React from 'react';
import { motion } from 'motion/react';
import { Sprout, CloudSun, ArrowRight, Database } from 'lucide-react';
import { translations, Language } from '../translations';

interface DashboardProps {
  onNavigate: (page: string) => void;
  lang: Language;
}

export default function Dashboard({ onNavigate, lang }: DashboardProps) {
  const t = translations[lang];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <header className="mb-12 text-center">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-6xl font-bold text-white drop-shadow-lg mb-4"
        >
          {t.welcome}
        </motion.h1>
        <p className="text-xl text-white/90 drop-shadow-md">
          {t.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onNavigate('crop-recommendation')}
          className="bg-white/95 backdrop-blur-sm p-8 rounded-3xl shadow-xl flex flex-col items-center text-center group border-b-8 border-emerald-500 hover:bg-emerald-50 transition-colors relative overflow-hidden"
        >
          <div className="absolute top-4 right-4 bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
            ONLINE
          </div>
          <div className="bg-emerald-100 p-6 rounded-full mb-6 group-hover:bg-emerald-200 transition-colors">
            <Sprout size={48} className="text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">AI Crop Planner</h2>
          <p className="text-gray-600 mb-6">Advanced AI analysis using real-time data and Gemini models.</p>
          <div className="flex items-center text-emerald-600 font-semibold">
            Start AI Planning <ArrowRight className="ml-2" size={20} />
          </div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onNavigate('crop-recommendation-offline')}
          className="bg-white/95 backdrop-blur-sm p-8 rounded-3xl shadow-xl flex flex-col items-center text-center group border-b-8 border-orange-500 hover:bg-orange-50 transition-colors relative overflow-hidden"
        >
          <div className="absolute top-4 right-4 bg-orange-100 text-orange-800 text-xs font-bold px-3 py-1 rounded-full flex items-center">
            <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
            OFFLINE
          </div>
          <div className="bg-orange-100 p-6 rounded-full mb-6 group-hover:bg-orange-200 transition-colors">
            <Database size={48} className="text-orange-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Offline Crop Planner</h2>
          <p className="text-gray-600 mb-6">Instant predictions using stored historical data. No internet needed.</p>
          <div className="flex items-center text-orange-600 font-semibold">
            Use Offline Mode <ArrowRight className="ml-2" size={20} />
          </div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onNavigate('expert-judgment')}
          className="bg-white/95 backdrop-blur-sm p-8 rounded-3xl shadow-xl flex flex-col items-center text-center group border-b-8 border-indigo-500 hover:bg-indigo-50 transition-colors relative overflow-hidden md:col-span-2"
        >
          <div className="bg-indigo-100 p-6 rounded-full mb-6 group-hover:bg-indigo-200 transition-colors">
            <Database size={48} className="text-indigo-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{t.expert_judgment}</h2>
          <p className="text-gray-600 mb-6">{t.expert_desc}</p>
          <div className="flex items-center text-indigo-600 font-semibold">
            {t.get_experts} <ArrowRight className="ml-2" size={20} />
          </div>
        </motion.button>
      </div>

      <div className="mt-8 flex justify-center space-x-4">
        <button 
          onClick={() => onNavigate('weather-forecast')}
          className="bg-blue-500/80 hover:bg-blue-600/80 backdrop-blur-sm text-white px-6 py-3 rounded-full font-semibold transition-all flex items-center shadow-lg"
        >
          <CloudSun className="mr-2" size={20} />
          {t.weather_forecast}
        </button>
        <button 
          onClick={() => onNavigate('advisory')}
          className="bg-sky-500/80 hover:bg-sky-600/80 backdrop-blur-sm text-white px-6 py-3 rounded-full font-semibold transition-all flex items-center shadow-lg"
        >
          <CloudSun className="mr-2" size={20} />
          {t.daily_advisory}
        </button>
        <button 
          onClick={() => onNavigate('history')}
          className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-6 py-3 rounded-full font-semibold transition-all flex items-center border border-white/30"
        >
          {t.view_history}
        </button>
      </div>
    </div>
  );
}
