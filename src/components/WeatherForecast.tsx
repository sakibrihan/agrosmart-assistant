import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Cloud, CloudRain, Sun, Wind, Thermometer, Droplets, Loader2, Eye, Gauge, SunMedium, CloudSun, Search, MapPin } from 'lucide-react';
import { translations, Language } from '../translations';

interface WeatherForecastProps {
  onBack: () => void;
  lang: Language;
}

export default function WeatherForecast({ onBack, lang }: WeatherForecastProps) {
  const t = translations[lang];
  const [loading, setLoading] = useState(true);
  const [currentWeather, setCurrentWeather] = useState<any>(null);
  const [forecast, setForecast] = useState<any[]>([]);
  const [location, setLocation] = useState('New Delhi');
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    fetchWeatherData();
  }, []);

  const fetchWeatherData = async (searchLoc?: string) => {
    const targetLoc = searchLoc || location;
    setLoading(true);
    try {
      const [weatherRes, forecastRes] = await Promise.all([
        fetch(`/api/advisory?location=${encodeURIComponent(targetLoc)}`),
        fetch(`/api/advisory/forecast?location=${encodeURIComponent(targetLoc)}`)
      ]);
      
      const weatherData = await weatherRes.json();
      const forecastData = await forecastRes.json();
      
      setCurrentWeather(weatherData.weather);
      setForecast(forecastData);
      setLocation(targetLoc);
    } catch (error) {
      console.error("Error fetching weather data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      fetchWeatherData(searchInput.trim());
    }
  };

  const getWeatherIcon = (condition: string, size = 48) => {
    switch (condition) {
      case 'Sunny': return <Sun size={size} className="text-yellow-500" />;
      case 'Rainy': return <CloudRain size={size} className="text-blue-500" />;
      case 'Cloudy': return <Cloud size={size} className="text-gray-500" />;
      case 'Windy': return <Wind size={size} className="text-sky-500" />;
      default: return <Sun size={size} className="text-yellow-500" />;
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <button 
          onClick={onBack}
          className="flex items-center text-white hover:underline bg-black/20 px-4 py-2 rounded-full backdrop-blur-sm w-fit"
        >
          <ArrowLeft size={20} className="mr-2" /> {t.back_home}
        </button>

        <form onSubmit={handleSearch} className="relative flex-grow max-w-md">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t.search_location || "Search Location..."}
            className="w-full bg-white/10 border border-white/20 text-white placeholder-white/50 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500 backdrop-blur-sm transition-all"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" size={18} />
          <button 
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex flex-col justify-center items-center h-96 space-y-4">
          <Loader2 className="text-white animate-spin" size={64} />
          <p className="text-white text-xl font-medium">Fetching accurate weather data for {searchInput || location}...</p>
        </div>
      ) : currentWeather ? (
        <div className="space-y-8">
          {/* Real-time Weather Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-sky-500 to-blue-600 p-8 text-white flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="text-center md:text-left">
                <h2 className="text-4xl font-bold mb-2">{t.real_time_weather}</h2>
                <div className="flex items-center justify-center md:justify-start text-xl opacity-90">
                  <MapPin size={20} className="mr-2" /> {currentWeather.location}
                </div>
                <div className="mt-4 text-6xl font-black">{currentWeather.temperature}°C</div>
                <p className="text-lg mt-1 opacity-80">{t.feels_like} {currentWeather.feelsLike}°C</p>
              </div>
              
              <div className="flex flex-col items-center">
                {getWeatherIcon(currentWeather.condition, 120)}
                <p className="text-2xl font-bold mt-2">{currentWeather.condition}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
                <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm flex flex-col items-center">
                  <Droplets size={24} className="mb-1" />
                  <span className="text-sm opacity-80">{t.humidity}</span>
                  <span className="font-bold">{currentWeather.humidity}%</span>
                </div>
                <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm flex flex-col items-center">
                  <Wind size={24} className="mb-1" />
                  <span className="text-sm opacity-80">{t.wind}</span>
                  <span className="font-bold">{currentWeather.windSpeed} km/h</span>
                </div>
                <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm flex flex-col items-center">
                  <SunMedium size={24} className="mb-1" />
                  <span className="text-sm opacity-80">{t.uv_index}</span>
                  <span className="font-bold">{currentWeather.uvIndex}</span>
                </div>
                <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm flex flex-col items-center">
                  <Eye size={24} className="mb-1" />
                  <span className="text-sm opacity-80">{t.visibility}</span>
                  <span className="font-bold">{currentWeather.visibility} km</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* 7-Day Forecast */}
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-white drop-shadow-md flex items-center">
              <CloudSun className="mr-2" /> {t.forecast_7_days}
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
              {forecast.map((day, index) => (
                <motion.div 
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white/90 backdrop-blur-sm p-4 rounded-2xl shadow-lg border border-white/20 flex flex-col items-center text-center hover:bg-white transition-colors cursor-default"
                >
                  <span className="text-gray-500 font-bold text-sm uppercase">{index === 0 ? 'Today' : day.day}</span>
                  <span className="text-gray-400 text-xs mb-3">{day.date}</span>
                  
                  <div className="mb-3">
                    {getWeatherIcon(day.condition, 40)}
                  </div>
                  
                  <div className="flex flex-col mb-3">
                    <span className="text-xl font-bold text-gray-800">{day.maxTemp}°</span>
                    <span className="text-sm text-gray-400">{day.minTemp}°</span>
                  </div>
                  
                  <div className="w-full pt-3 border-t border-gray-100 flex flex-col gap-1">
                    <div className="flex justify-between items-center text-[10px] text-gray-500">
                      <span className="flex items-center"><Droplets size={10} className="mr-1 text-blue-400" /> Rain</span>
                      <span className="font-bold">{day.rainChance}%</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-gray-500">
                      <span className="flex items-center"><Cloud size={10} className="mr-1 text-gray-400" /> Humid</span>
                      <span className="font-bold">{day.humidity}%</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Additional Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/90 p-6 rounded-3xl shadow-xl flex items-center space-x-4"
            >
              <div className="bg-blue-100 p-4 rounded-2xl text-blue-600">
                <Gauge size={32} />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">{t.pressure}</p>
                <p className="text-2xl font-black text-gray-800">{currentWeather.pressure} hPa</p>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/90 p-6 rounded-3xl shadow-xl flex items-center space-x-4"
            >
              <div className="bg-orange-100 p-4 rounded-2xl text-orange-600">
                <Sun size={32} />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">Sunrise</p>
                <p className="text-2xl font-black text-gray-800">06:42 AM</p>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/90 p-6 rounded-3xl shadow-xl flex items-center space-x-4"
            >
              <div className="bg-indigo-100 p-4 rounded-2xl text-indigo-600">
                <CloudRain size={32} />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">Sunset</p>
                <p className="text-2xl font-black text-gray-800">06:18 PM</p>
              </div>
            </motion.div>
          </div>
        </div>
      ) : (
        <div className="text-white text-center p-12 bg-black/20 rounded-3xl backdrop-blur-sm">
          <p className="text-xl">Unable to load weather forecast. Please try again later.</p>
        </div>
      )}
    </div>
  );
}
