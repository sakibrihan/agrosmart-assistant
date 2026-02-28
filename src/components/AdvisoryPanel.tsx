import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Cloud, CloudRain, Sun, Wind, Thermometer, Droplets, Loader2 } from 'lucide-react';
import { translations, Language } from '../translations';

import { getFarmingTips } from '../services/geminiService';

interface AdvisoryPanelProps {
  onBack: () => void;
  lang: Language;
}

export default function AdvisoryPanel({ onBack, lang }: AdvisoryPanelProps) {
  const t = translations[lang];
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [location, setLocation] = useState('New Delhi'); // Default, could be dynamic

  useEffect(() => {
    fetchAdvisory();
  }, []);

  const fetchAdvisory = async () => {
    setLoading(true);
    try {
      // Still fetch weather from backend (mocked)
      const response = await fetch(`/api/advisory?location=${location}`);
      const result = await response.json();
      
      // Get AI tips from frontend geminiService
      const aiTips = await getFarmingTips(result.weather);
      
      setData({
        ...result,
        tips: aiTips
      });
    } catch (error) {
      console.error("Error fetching advisory", error);
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case 'Sunny': return <Sun size={64} className="text-yellow-500" />;
      case 'Rainy': return <CloudRain size={64} className="text-blue-500" />;
      case 'Cloudy': return <Cloud size={64} className="text-gray-500" />;
      case 'Windy': return <Wind size={64} className="text-sky-500" />;
      default: return <Sun size={64} className="text-yellow-500" />;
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

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="text-white animate-spin" size={48} />
        </div>
      ) : data ? (
        <div className="space-y-8">
          {/* Weather Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl overflow-hidden"
          >
            <div className="bg-sky-500 p-6 text-white flex justify-between items-center">
              <div>
                <h2 className="text-3xl font-bold">{t.weather_today}</h2>
                <p className="opacity-90 text-lg">{data.weather.location}</p>
              </div>
              <div className="bg-white/20 p-2 rounded-full">
                {getWeatherIcon(data.weather.condition)}
              </div>
            </div>
            
            <div className="p-8 grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-gray-50 rounded-2xl">
                <div className="text-gray-400 mb-2 flex justify-center"><Thermometer /></div>
                <div className="text-2xl font-bold text-gray-800">{data.weather.temperature}°C</div>
                <div className="text-sm text-gray-500">{t.temp}</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-2xl">
                <div className="text-gray-400 mb-2 flex justify-center"><Droplets /></div>
                <div className="text-2xl font-bold text-gray-800">{data.weather.humidity}%</div>
                <div className="text-sm text-gray-500">{t.humidity}</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-2xl">
                <div className="text-gray-400 mb-2 flex justify-center"><Wind /></div>
                <div className="text-2xl font-bold text-gray-800">{data.weather.windSpeed} km/h</div>
                <div className="text-sm text-gray-500">{t.wind}</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-2xl">
                <div className="text-gray-400 mb-2 flex justify-center"><Cloud /></div>
                <div className="text-2xl font-bold text-gray-800">{data.weather.condition}</div>
                <div className="text-sm text-gray-500">{t.condition}</div>
              </div>
            </div>
          </motion.div>

          {/* Advisory Tips */}
          <div className="grid gap-4">
            <h3 className="text-2xl font-bold text-white drop-shadow-md">{t.smart_tips}</h3>
            {data.tips.map((tip: string, index: number) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-lg border-l-8 border-yellow-400 flex items-start"
              >
                <div className="bg-yellow-100 p-2 rounded-full mr-4 mt-1">
                  <Sun className="text-yellow-600" size={20} />
                </div>
                <p className="text-lg text-gray-800 font-medium">{tip}</p>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-white text-center">Failed to load data.</div>
      )}
    </div>
  );
}
