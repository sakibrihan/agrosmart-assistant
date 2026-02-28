import React, { useState } from 'react';
import { Menu, Globe } from 'lucide-react';
import Dashboard from './components/Dashboard';
import CropRecommendation from './components/CropRecommendation';
import AdvisoryPanel from './components/AdvisoryPanel';
import Sidebar from './components/Sidebar';
import SearchHistory from './components/SearchHistory';
import MarketPrices from './components/MarketPrices';
import SmartAssistant from './components/SmartAssistant';
import GovtSchemes from './components/GovtSchemes';
import DiseaseDetection from './components/DiseaseDetection';
import WeatherForecast from './components/WeatherForecast';
import ExpertJudgment from './components/ExpertJudgment';
import Login from './components/Login';
import { Language } from './translations';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [lang, setLang] = useState<Language>('en');

  // Background image URL - using a high quality Unsplash image of a farm
  const bgImage = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2832&auto=format&fit=crop";

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div 
      className="min-h-screen bg-cover bg-center bg-no-repeat bg-fixed transition-all duration-500"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <Sidebar 
        isOpen={isSidebarOpen} 
        activePage={currentPage} 
        onNavigate={(page) => {
          setCurrentPage(page);
          setIsSidebarOpen(false);
        }}
        lang={lang}
      />

      {/* Dark overlay for readability */}
      <div className={`min-h-screen bg-black/40 backdrop-blur-[2px] overflow-y-auto transition-all duration-300 ${isSidebarOpen ? 'ml-64' : ''}`}>
        <nav className="p-4 flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center">
            <button 
              onClick={toggleSidebar}
              className="p-2 bg-white/20 hover:bg-white/30 rounded-lg text-white mr-4 transition-colors"
            >
              <Menu size={24} />
            </button>
            <div className="text-white font-bold text-2xl flex items-center cursor-pointer" onClick={() => setCurrentPage('dashboard')}>
              <span className="bg-emerald-500 text-white p-2 rounded-lg mr-2">AS</span>
              AgroSmart
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Globe className="text-white" size={20} />
            <select 
              value={lang}
              onChange={(e) => setLang(e.target.value as Language)}
              className="bg-black/30 text-white border border-white/30 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="te">తెలుగు (Telugu)</option>
            </select>
          </div>
        </nav>

        <main className="py-8">
          {currentPage === 'dashboard' && <Dashboard onNavigate={setCurrentPage} lang={lang} />}
          {currentPage === 'crop-recommendation' && <CropRecommendation onBack={() => setCurrentPage('dashboard')} lang={lang} mode="online" />}
          {currentPage === 'crop-recommendation-offline' && <CropRecommendation onBack={() => setCurrentPage('dashboard')} lang={lang} mode="offline" />}
          {currentPage === 'advisory' && <AdvisoryPanel onBack={() => setCurrentPage('dashboard')} lang={lang} />}
          {currentPage === 'history' && <SearchHistory onBack={() => setCurrentPage('dashboard')} lang={lang} />}
          {currentPage === 'market' && <MarketPrices onBack={() => setCurrentPage('dashboard')} lang={lang} />}
          {currentPage === 'schemes' && <GovtSchemes onBack={() => setCurrentPage('dashboard')} lang={lang} />}
          {currentPage === 'disease' && <DiseaseDetection onBack={() => setCurrentPage('dashboard')} lang={lang} />}
          {currentPage === 'weather-forecast' && <WeatherForecast onBack={() => setCurrentPage('dashboard')} lang={lang} />}
          {currentPage === 'expert-judgment' && <ExpertJudgment onBack={() => setCurrentPage('dashboard')} lang={lang} />}
          
          {/* Placeholder for new sidebar pages */}
          {['settings'].includes(currentPage) && (
            <div className="text-center text-white p-12">
              <h2 className="text-3xl font-bold mb-4">Coming Soon</h2>
              <p>This feature is under development.</p>
              <button 
                onClick={() => setCurrentPage('dashboard')}
                className="mt-6 bg-emerald-600 px-6 py-2 rounded-full"
              >
                Go Home
              </button>
            </div>
          )}
        </main>

        <footer className="text-center text-white/60 py-8 text-sm">
          © 2026 AgroSmart Assistant. Built for Farmers.
        </footer>
      </div>

      <SmartAssistant />
    </div>
  );
}
