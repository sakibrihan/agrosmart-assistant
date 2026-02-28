import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Check, Loader2, Sprout, Droplets, Wallet, Clock, TrendingUp, ChevronDown, ChevronUp } from 'lucide-react';
import { translations, Language } from '../translations';

import { getCropRecommendations } from '../services/geminiService';

interface CropRecommendationProps {
  onBack: () => void;
  lang: Language;
  mode?: 'online' | 'offline';
}

export default function CropRecommendation({ onBack, lang, mode = 'online' }: CropRecommendationProps) {
  const t = translations[lang];
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showSoilInfo, setShowSoilInfo] = useState(false);
  const [formData, setFormData] = useState({
    soilType: '',
    season: '',
    location: '',
    landSize: '',
    waterSource: '',
    budget: '',
    previousCrop: '',
    nitrogen: '',
    ph: '',
    temperature: ''
  });
  const [recommendations, setRecommendations] = useState<any[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Auto-fetch temperature when location changes (debounced)
    if (name === 'location' && value.length > 3 && mode === 'online') {
      fetchTemperature(value);
    }
  };

  // Debounce ref
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const fetchTemperature = async (location: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(async () => {
      try {
        // In a real app, use a weather API. Here we mock it or use our advisory endpoint
        const response = await fetch(`/api/advisory?location=${location}`);
        const data = await response.json();
        if (data?.weather?.temperature) {
          setFormData(prev => ({ ...prev, temperature: data.weather.temperature.toString() }));
        }
      } catch (error) {
        console.error("Failed to fetch temperature", error);
      }
    }, 1000); // 1s debounce
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let data;
      if (mode === 'online') {
        data = await getCropRecommendations(formData);
      } else {
        // Still use backend for offline mode (local DB)
        const response = await fetch('/api/crops/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData, mode })
        });
        data = await response.json();
      }

      if (Array.isArray(data)) {
        setRecommendations(data);
        
        // Save to local storage history
        const newHistoryItem = {
          date: new Date().toISOString(),
          formData,
          recommendations: data
        };
        
        const existingHistory = localStorage.getItem('cropSearchHistory');
        const history = existingHistory ? JSON.parse(existingHistory) : [];
        history.push(newHistoryItem);
        if (history.length > 10) history.shift();
        localStorage.setItem('cropSearchHistory', JSON.stringify(history));

        setStep(2);
      } else {
        console.error("Invalid response format:", data);
        alert("Failed to get recommendations. Please try again.");
      }
    } catch (error) {
      console.error("Failed to get recommendations", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      <button 
        onClick={onBack}
        className="flex items-center text-white mb-6 hover:underline bg-black/20 px-4 py-2 rounded-full backdrop-blur-sm w-fit"
      >
        <ArrowLeft size={20} className="mr-2" /> {t.back_home}
      </button>

      {step === 1 ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden"
        >
          <div className={`p-6 text-white ${mode === 'online' ? 'bg-emerald-600' : 'bg-orange-600'}`}>
            <h2 className="text-3xl font-bold flex items-center">
              <Sprout className="mr-3" /> {mode === 'online' ? 'AI Crop Planner' : 'Offline Crop Planner'}
            </h2>
            <p className="opacity-90 mt-2">{t.plan_desc}</p>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Basic Details */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">{t.soil_type}</label>
                <select 
                  name="soilType" 
                  required
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 bg-gray-50"
                  onChange={handleInputChange}
                >
                  <option value="">Select {t.soil_type}</option>
                  <option value="Clay">Clay Soil</option>
                  <option value="Sandy">Sandy Soil</option>
                  <option value="Loamy">Loamy Soil</option>
                  <option value="Black">Black Soil</option>
                  <option value="Red">Red Soil</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">{t.season}</label>
                <select 
                  name="season" 
                  required
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 bg-gray-50"
                  onChange={handleInputChange}
                >
                  <option value="">Select {t.season}</option>
                  <option value="Kharif">Kharif (Monsoon)</option>
                  <option value="Rabi">Rabi (Winter)</option>
                  <option value="Zaid">Zaid (Summer)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">{t.location}</label>
                <input 
                  type="text" 
                  name="location"
                  required
                  placeholder="e.g., Punjab"
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 bg-gray-50"
                  onChange={handleInputChange}
                />
              </div>

              {/* Auto-filled Temperature (Online Only) */}
              {mode === 'online' && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">{t.temperature}</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      name="temperature"
                      value={formData.temperature}
                      readOnly
                      placeholder="Auto-detecting..."
                      className="w-full p-3 rounded-xl border-2 border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed focus:ring-0"
                    />
                    {formData.temperature && (
                      <div className="absolute right-3 top-3 text-emerald-600 animate-pulse">
                        <Check size={20} />
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">{t.land_size}</label>
                <input 
                  type="number" 
                  name="landSize"
                  required
                  placeholder="e.g., 5"
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 bg-gray-50"
                  onChange={handleInputChange}
                />
              </div>

              {/* Advanced Details (Online Only) */}
              {mode === 'online' && (
                <>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">{t.water_source}</label>
                    <select 
                      name="waterSource" 
                      className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 bg-gray-50"
                      onChange={handleInputChange}
                    >
                      <option value="">Select Source</option>
                      <option value="Rainfed">{t.rainfed}</option>
                      <option value="Irrigated">{t.irrigated}</option>
                      <option value="Tube Well">{t.tube_well}</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">{t.budget}</label>
                    <select 
                      name="budget" 
                      className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 bg-gray-50"
                      onChange={handleInputChange}
                    >
                      <option value="">Select Budget</option>
                      <option value="Low">{t.low}</option>
                      <option value="Medium">{t.medium}</option>
                      <option value="High">{t.high}</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">{t.prev_crop}</label>
                    <input 
                      type="text" 
                      name="previousCrop"
                      placeholder="e.g., Wheat"
                      className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 bg-gray-50"
                      onChange={handleInputChange}
                    />
                  </div>
                </>
              )}
            </div>

            {/* Optional Soil Info (Online Only) */}
            {mode === 'online' && (
              <div className="border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowSoilInfo(!showSoilInfo)}
                  className="flex items-center text-emerald-600 font-semibold hover:text-emerald-700 transition-colors"
                >
                  {showSoilInfo ? <ChevronUp size={20} className="mr-2" /> : <ChevronDown size={20} className="mr-2" />}
                  {t.soil_info}
                </button>

                <AnimatePresence>
                  {showSoilInfo && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">{t.nitrogen}</label>
                          <input 
                            type="number" 
                            name="nitrogen"
                            placeholder="e.g., 140 (kg/ha)"
                            className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 bg-gray-50"
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">{t.ph}</label>
                          <input 
                            type="number" 
                            step="0.1"
                            name="ph"
                            placeholder="e.g., 6.5"
                            className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 bg-gray-50"
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className={`w-full text-white font-bold py-4 rounded-xl text-xl shadow-lg transition-all transform hover:scale-[1.01] disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center ${mode === 'online' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-orange-600 hover:bg-orange-700'}`}
            >
              {loading ? <Loader2 className="animate-spin mr-2" /> : t.get_rec}
            </button>
          </form>
        </motion.div>
      ) : (
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-white drop-shadow-md">{t.rec_crops}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((crop, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-3xl p-6 shadow-xl border-t-8 border-emerald-500 flex flex-col h-full"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-2xl font-bold text-gray-800">{crop.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    crop.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                    crop.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {crop.difficulty}
                  </span>
                </div>
                
                <div className="space-y-4 text-gray-600 mb-6 flex-grow">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <span className="flex items-center text-sm"><Sprout size={16} className="mr-2 text-emerald-500"/> {t.yield}</span>
                    <span className="font-semibold text-gray-900">{crop.yield}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <span className="flex items-center text-sm"><Wallet size={16} className="mr-2 text-emerald-500"/> {t.profit}</span>
                    <span className="font-semibold text-emerald-600">{crop.profit}</span>
                  </div>
                  
                  {/* New Output Features */}
                  {crop.waterReq && (
                    <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                      <span className="flex items-center text-sm"><Droplets size={16} className="mr-2 text-blue-500"/> {t.water_req}</span>
                      <span className="font-semibold text-gray-900">{crop.waterReq}</span>
                    </div>
                  )}
                  {crop.cost && (
                    <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                      <span className="flex items-center text-sm"><Wallet size={16} className="mr-2 text-red-500"/> {t.cost}</span>
                      <span className="font-semibold text-gray-900">{crop.cost}</span>
                    </div>
                  )}
                  {crop.duration && (
                    <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                      <span className="flex items-center text-sm"><Clock size={16} className="mr-2 text-orange-500"/> {t.duration}</span>
                      <span className="font-semibold text-gray-900">{crop.duration}</span>
                    </div>
                  )}
                </div>

                <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-xl italic mt-auto">
                  "{crop.reason}"
                </p>
              </motion.div>
            ))}
          </div>
          <button 
            onClick={() => setStep(1)}
            className="w-full bg-white text-emerald-600 font-bold py-4 rounded-xl shadow-lg hover:bg-gray-50 transition-colors"
          >
            {t.check_another}
          </button>
        </div>
      )}
    </div>
  );
}
