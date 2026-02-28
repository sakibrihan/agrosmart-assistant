import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Check, Loader2, Sprout, Droplets, Wallet, Clock, User, Phone, ChevronDown, ChevronUp } from 'lucide-react';
import { translations, Language } from '../translations';

interface ExpertJudgmentProps {
  onBack: () => void;
  lang: Language;
}

export default function ExpertJudgment({ onBack, lang }: ExpertJudgmentProps) {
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

  const experts = [
    { name: 'Sailesh', mobile: '9391803402' },
    { name: 'Sainath', mobile: '6304500513' }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'location' && value.length > 3) {
      fetchTemperature(value);
    }
  };

  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const fetchTemperature = async (location: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(async () => {
      try {
        const response = await fetch(`/api/advisory?location=${location}`);
        const data = await response.json();
        if (data?.weather?.temperature) {
          setFormData(prev => ({ ...prev, temperature: data.weather.temperature.toString() }));
        }
      } catch (error) {
        console.error("Failed to fetch temperature", error);
      }
    }, 1000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate a small delay for "analysis"
    setTimeout(() => {
      setLoading(false);
      setStep(2);
    }, 1500);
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
          <div className="p-6 text-white bg-indigo-600">
            <h2 className="text-3xl font-bold flex items-center">
              <User className="mr-3" /> {t.expert_judgment}
            </h2>
            <p className="opacity-90 mt-2">{t.expert_desc}</p>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">{t.soil_type}</label>
                <select 
                  name="soilType" 
                  required
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50"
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
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50"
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
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50"
                  onChange={handleInputChange}
                />
              </div>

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
                    <div className="absolute right-3 top-3 text-indigo-600 animate-pulse">
                      <Check size={20} />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">{t.land_size}</label>
                <input 
                  type="number" 
                  name="landSize"
                  required
                  placeholder="e.g., 5"
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50"
                  onChange={handleInputChange}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">{t.water_source}</label>
                <select 
                  name="waterSource" 
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50"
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
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50"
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
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50"
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setShowSoilInfo(!showSoilInfo)}
                className="flex items-center text-indigo-600 font-semibold hover:text-indigo-700 transition-colors"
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
                          placeholder="e.g., 140"
                          className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50"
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
                          className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50"
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl text-xl shadow-lg transition-all transform hover:scale-[1.01] disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
            >
              {loading ? <Loader2 className="animate-spin mr-2" /> : t.get_experts}
            </button>
          </form>
        </motion.div>
      ) : (
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-white drop-shadow-md">{t.expert_results}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {experts.map((expert, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-3xl p-8 shadow-xl border-t-8 border-indigo-500 flex flex-col items-center text-center"
              >
                <div className="bg-indigo-100 p-6 rounded-full mb-6">
                  <User size={48} className="text-indigo-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">{expert.name}</h3>
                <p className="text-gray-500 mb-6">Experienced in growing crops with your specified requirements.</p>
                
                <div className="w-full space-y-4">
                  <div className="flex items-center justify-center p-4 bg-indigo-50 rounded-2xl text-indigo-700 font-bold text-xl">
                    <Phone size={24} className="mr-3" />
                    {expert.mobile}
                  </div>
                  <a 
                    href={`tel:${expert.mobile}`}
                    className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors"
                  >
                    {t.contact_farmer}
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
          <button 
            onClick={() => setStep(1)}
            className="w-full bg-white text-indigo-600 font-bold py-4 rounded-xl shadow-lg hover:bg-gray-50 transition-colors"
          >
            {t.check_another}
          </button>
        </div>
      )}
    </div>
  );
}
