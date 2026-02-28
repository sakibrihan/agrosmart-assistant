import React from 'react';
import { motion } from 'motion/react';
import { Home, Sprout, CloudSun, TrendingUp, BookOpen, Settings, LogOut, History, AlertTriangle, User } from 'lucide-react';
import { translations, Language } from '../translations';

interface SidebarProps {
  isOpen: boolean;
  activePage: string;
  onNavigate: (page: string) => void;
  lang: Language;
}

export default function Sidebar({ isOpen, activePage, onNavigate, lang }: SidebarProps) {
  const t = translations[lang];

  const menuItems = [
    { id: 'dashboard', label: t.back_home, icon: Home },
    { id: 'crop-recommendation', label: t.plan_crops, icon: Sprout },
    { id: 'advisory', label: t.daily_advisory, icon: CloudSun },
    { id: 'weather-forecast', label: t.weather_forecast, icon: CloudSun },
    { id: 'expert-judgment', label: t.expert_judgment, icon: User },
    { id: 'market', label: t.market_prices, icon: TrendingUp },
    { id: 'history', label: t.history, icon: History },
    { id: 'schemes', label: t.schemes, icon: BookOpen },
    { id: 'disease', label: t.disease_detection, icon: AlertTriangle },
    { id: 'settings', label: t.settings, icon: Settings },
  ];

  return (
    <motion.div 
      initial={{ x: -280 }}
      animate={{ x: isOpen ? 0 : -280 }}
      className="fixed left-0 top-0 h-full w-64 bg-white/95 backdrop-blur-xl shadow-2xl z-50 flex flex-col border-r border-gray-200"
    >
      <div className="p-6 border-b border-gray-100">
        <h2 className="text-2xl font-bold text-emerald-600 flex items-center">
          <Sprout className="mr-2" /> {t.app_name}
        </h2>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center p-3 rounded-xl transition-all ${
              activePage === item.id 
                ? 'bg-emerald-100 text-emerald-700 font-bold' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <item.icon size={20} className="mr-3" />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <button className="w-full flex items-center p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors">
          <LogOut size={20} className="mr-3" />
          Logout
        </button>
      </div>
    </motion.div>
  );
}
