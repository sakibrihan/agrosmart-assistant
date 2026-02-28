import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ExternalLink, BookOpen, ShieldCheck, Tractor, Droplets, Sprout } from 'lucide-react';
import { translations, Language } from '../translations';

interface GovtSchemesProps {
  onBack: () => void;
  lang: Language;
}

export default function GovtSchemes({ onBack, lang }: GovtSchemesProps) {
  const t = translations[lang];

  const schemes = [
    {
      id: 1,
      title: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
      desc: "Crop insurance scheme providing financial support to farmers suffering crop loss/damage due to unforeseen events.",
      icon: ShieldCheck,
      color: "bg-blue-100 text-blue-600",
      link: "https://pmfby.gov.in/"
    },
    {
      id: 2,
      title: "PM-Kisan Samman Nidhi",
      desc: "Income support of ₹6,000 per year to all landholding farmer families across the country.",
      icon: Sprout,
      color: "bg-green-100 text-green-600",
      link: "https://pmkisan.gov.in/"
    },
    {
      id: 3,
      title: "Pradhan Mantri Krishi Sinchai Yojana (PMKSY)",
      desc: "Focuses on extending the coverage of irrigation 'Har Khet ko Pani' and improving water use efficiency.",
      icon: Droplets,
      color: "bg-cyan-100 text-cyan-600",
      link: "https://pmksy.gov.in/"
    },
    {
      id: 4,
      title: "Sub-Mission on Agricultural Mechanization (SMAM)",
      desc: "Financial assistance for purchasing farm machinery and equipment to modernize agriculture.",
      icon: Tractor,
      color: "bg-orange-100 text-orange-600",
      link: "https://agrimachinery.nic.in/"
    },
    {
      id: 5,
      title: "Soil Health Card Scheme",
      desc: "Provides information to farmers on nutrient status of their soil along with recommendations on appropriate dosage of nutrients.",
      icon: BookOpen,
      color: "bg-amber-100 text-amber-600",
      link: "https://soilhealth.dac.gov.in/"
    },
    {
      id: 6,
      title: "Kisan Credit Card (KCC)",
      desc: "Provides adequate and timely credit support from the banking system under a single window.",
      icon: Wallet,
      color: "bg-emerald-100 text-emerald-600",
      link: "https://www.myscheme.gov.in/schemes/kcc"
    }
  ];

  // Import Wallet icon locally since it wasn't in the initial import
  function Wallet(props: any) {
    return (
      <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
        <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
        <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
      </svg>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <button 
        onClick={onBack}
        className="flex items-center text-white mb-6 hover:underline bg-black/20 px-4 py-2 rounded-full backdrop-blur-sm w-fit"
      >
        <ArrowLeft size={20} className="mr-2" /> {t.back_home}
      </button>

      <div className="space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white drop-shadow-md mb-2">{t.schemes}</h2>
          <p className="text-white/90 text-lg">Explore beneficial government programs for farmers.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {schemes.map((scheme, index) => (
            <motion.div
              key={scheme.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all flex flex-col h-full border border-white/50"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-2xl ${scheme.color}`}>
                  <scheme.icon size={28} />
                </div>
                <a 
                  href={scheme.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-emerald-600 transition-colors"
                >
                  <ExternalLink size={20} />
                </a>
              </div>
              
              <h3 className="text-xl font-bold text-gray-800 mb-3 leading-tight">{scheme.title}</h3>
              <p className="text-gray-600 text-sm mb-6 flex-grow">{scheme.desc}</p>
              
              <a 
                href={scheme.link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-gray-50 hover:bg-emerald-50 text-emerald-700 font-semibold py-3 rounded-xl transition-colors text-center border border-gray-200 hover:border-emerald-200"
              >
                Learn More
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
