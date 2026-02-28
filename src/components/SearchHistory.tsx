import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, History, Calendar, MapPin, Sprout } from 'lucide-react';
import { translations, Language } from '../translations';

interface SearchHistoryProps {
  onBack: () => void;
  lang: Language;
}

interface HistoryItem {
  date: string;
  formData: {
    soilType: string;
    season: string;
    location: string;
    landSize: string;
  };
  recommendations: any[];
}

export default function SearchHistory({ onBack, lang }: SearchHistoryProps) {
  const t = translations[lang];
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('cropSearchHistory');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory).reverse()); // Show newest first
    }
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <button 
        onClick={onBack}
        className="flex items-center text-white mb-6 hover:underline bg-black/20 px-4 py-2 rounded-full backdrop-blur-sm w-fit"
      >
        <ArrowLeft size={20} className="mr-2" /> {t.back_home}
      </button>

      <div className="space-y-6">
        <h2 className="text-3xl font-bold text-white drop-shadow-md flex items-center">
          <History className="mr-3" /> {t.history}
        </h2>

        {history.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-sm p-8 rounded-3xl text-center shadow-xl">
            <p className="text-gray-500 text-lg">{t.no_history}</p>
          </div>
        ) : (
          history.map((item, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden border-l-8 border-emerald-500"
            >
              <div className="bg-gray-50 p-4 border-b border-gray-200 flex justify-between items-center flex-wrap gap-2">
                <div className="flex items-center text-gray-600 text-sm">
                  <Calendar size={16} className="mr-1" />
                  {new Date(item.date).toLocaleDateString()}
                </div>
                <div className="flex items-center text-gray-600 text-sm">
                  <MapPin size={16} className="mr-1" />
                  {item.formData.location}
                </div>
                <div className="flex items-center text-gray-600 text-sm">
                  <Sprout size={16} className="mr-1" />
                  {item.formData.season} • {item.formData.soilType}
                </div>
              </div>

              <div className="p-6">
                <h4 className="font-bold text-gray-800 mb-3">{t.rec_crops}:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {item.recommendations.map((crop: any, i: number) => (
                    <div key={i} className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                      <div className="font-bold text-emerald-800">{crop.name}</div>
                      <div className="text-xs text-emerald-600 mt-1">{crop.profit}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
