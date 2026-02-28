import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { translations, Language } from '../translations';

interface MarketPricesProps {
  onBack: () => void;
  lang: Language;
}

export default function MarketPrices({ onBack, lang }: MarketPricesProps) {
  const t = translations[lang];

  // Mock data for market prices (in a real app, fetch from API)
  const prices = [
    { crop: 'Wheat', price: 2125, trend: 'up' },
    { crop: 'Rice (Paddy)', price: 2040, trend: 'stable' },
    { crop: 'Cotton', price: 6380, trend: 'down' },
    { crop: 'Maize', price: 1962, trend: 'up' },
    { crop: 'Soybean', price: 4600, trend: 'down' },
    { crop: 'Mustard', price: 5450, trend: 'up' },
    { crop: 'Chickpea (Chana)', price: 5335, trend: 'stable' },
    { crop: 'Onion', price: 1200, trend: 'up' },
    { crop: 'Potato', price: 850, trend: 'down' },
    { crop: 'Tomato', price: 1500, trend: 'up' },
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="text-green-500" size={20} />;
      case 'down': return <TrendingDown className="text-red-500" size={20} />;
      default: return <Minus className="text-gray-400" size={20} />;
    }
  };

  const getTrendText = (trend: string) => {
    switch (trend) {
      case 'up': return t.up;
      case 'down': return t.down;
      default: return t.stable;
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <button 
        onClick={onBack}
        className="flex items-center text-white mb-6 hover:underline bg-black/20 px-4 py-2 rounded-full backdrop-blur-sm w-fit"
      >
        <ArrowLeft size={20} className="mr-2" /> {t.back_home}
      </button>

      <div className="space-y-6">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white drop-shadow-md">{t.market_price_title}</h2>
          <p className="text-white/90 text-lg">{t.market_price_desc}</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-100 border-b border-gray-200">
                <tr>
                  <th className="p-4 font-bold text-gray-700">{t.crop}</th>
                  <th className="p-4 font-bold text-gray-700">{t.price}</th>
                  <th className="p-4 font-bold text-gray-700">{t.trend}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {prices.map((item, index) => (
                  <motion.tr 
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="p-4 font-medium text-gray-800">{item.crop}</td>
                    <td className="p-4 font-bold text-emerald-600">₹{item.price}</td>
                    <td className="p-4 flex items-center space-x-2">
                      {getTrendIcon(item.trend)}
                      <span className={`text-sm font-medium ${
                        item.trend === 'up' ? 'text-green-600' : 
                        item.trend === 'down' ? 'text-red-600' : 'text-gray-500'
                      }`}>
                        {getTrendText(item.trend)}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
        
        <p className="text-center text-white/60 text-sm mt-4">
          * Prices are indicative and may vary by mandi location. Updated daily.
        </p>
      </div>
    </div>
  );
}
