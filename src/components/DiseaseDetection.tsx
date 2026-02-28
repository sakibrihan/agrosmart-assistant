import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Upload, Camera, Loader2, AlertTriangle, CheckCircle, Shield, AlertCircle, Clock, Trash2, X, Sparkles } from 'lucide-react';
import { translations, Language } from '../translations';

import { detectPlantDisease } from '../services/geminiService';

interface DiseaseDetectionProps {
  onBack: () => void;
  lang: Language;
}

interface DetectionResult {
  id: string;
  date: string;
  image: string;
  healthy: boolean;
  diseaseName: string;
  confidence: number;
  pesticides: string[];
  precautions: string[];
}

export default function DiseaseDetection({ onBack, lang }: DiseaseDetectionProps) {
  const t = translations[lang];
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [history, setHistory] = useState<DetectionResult[]>([]);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('diseaseHistory');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please check permissions.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Resize for faster processing
      const maxWidth = 1024;
      const scale = Math.min(1, maxWidth / video.videoWidth);
      canvas.width = video.videoWidth * scale;
      canvas.height = video.videoHeight * scale;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        setImage(dataUrl);
        stopCamera();
      }
    }
  };

  const saveToHistory = (newResult: DetectionResult) => {
    const updatedHistory = [newResult, ...history].slice(0, 10); // Keep last 10
    setHistory(updatedHistory);
    localStorage.setItem('diseaseHistory', JSON.stringify(updatedHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('diseaseHistory');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxWidth = 1024;
          const scale = Math.min(1, maxWidth / img.width);
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            setImage(canvas.toDataURL('image/jpeg', 0.7));
            setResult(null);
          }
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;

    setLoading(true);
    try {
      const data = await detectPlantDisease(image);
      
      const newResult: DetectionResult = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString(),
        image,
        ...data
      };

      setResult(newResult);
      saveToHistory(newResult);
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Failed to analyze image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadFromHistory = (item: DetectionResult) => {
    setImage(item.image);
    setResult(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto">
      <button 
        onClick={onBack}
        className="flex items-center text-white mb-6 hover:underline bg-black/20 px-4 py-2 rounded-full backdrop-blur-sm w-fit"
      >
        <ArrowLeft size={20} className="mr-2" /> {t.back_home}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Upload Section */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden flex flex-col h-full"
        >
          <div className="bg-rose-600 p-6 text-white">
            <h2 className="text-2xl font-bold flex items-center">
              <AlertTriangle className="mr-3" /> {t.disease_detection}
            </h2>
            <p className="opacity-90 mt-2 text-sm">Upload or take a clear photo of the infected leaf.</p>
          </div>

          <div className="p-6 flex-grow flex flex-col items-center justify-center space-y-6">
            <div 
              className={`w-full aspect-square md:aspect-video rounded-2xl border-4 border-dashed flex flex-col items-center justify-center transition-all overflow-hidden relative ${
                image || isCameraActive ? 'border-emerald-500 bg-black' : 'border-gray-300'
              }`}
            >
              {isCameraActive ? (
                <div className="relative w-full h-full">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-4">
                    <button 
                      onClick={capturePhoto}
                      className="bg-emerald-600 text-white p-4 rounded-full shadow-lg hover:bg-emerald-700"
                    >
                      <Camera size={24} />
                    </button>
                    <button 
                      onClick={stopCamera}
                      className="bg-red-600 text-white p-4 rounded-full shadow-lg hover:bg-red-700"
                    >
                      <X size={24} />
                    </button>
                  </div>
                </div>
              ) : image ? (
                <div className="relative w-full h-full group">
                  <img src={image} alt="Uploaded leaf" className="w-full h-full object-contain" />
                  <button 
                    onClick={() => setImage(null)}
                    className="absolute top-4 right-4 bg-red-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-4">
                  <div className="flex space-x-4">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex flex-col items-center p-6 bg-rose-50 rounded-2xl border-2 border-rose-100 hover:border-rose-300 transition-all text-rose-600"
                    >
                      <Upload size={32} className="mb-2" />
                      <span className="text-sm font-bold">Upload File</span>
                    </button>
                    <button 
                      onClick={startCamera}
                      className="flex flex-col items-center p-6 bg-emerald-50 rounded-2xl border-2 border-emerald-100 hover:border-emerald-300 transition-all text-emerald-600"
                    >
                      <Camera size={32} className="mb-2" />
                      <span className="text-sm font-bold">Take Photo</span>
                    </button>
                  </div>
                  <p className="text-gray-400 text-sm">Select an option to begin</p>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
              />
              <canvas ref={canvasRef} className="hidden" />
            </div>

            <button 
              onClick={handleAnalyze}
              disabled={!image || loading || isCameraActive}
              className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-4 rounded-xl text-xl shadow-lg transition-all transform hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin mr-2" /> {t.analyzing}
                </>
              ) : (
                <>
                  <Sparkles className="mr-2" /> {t.analyze_disease}
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Result Section */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="h-full"
        >
          {result ? (
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden h-full flex flex-col">
              <div className={`p-6 text-white ${result.healthy ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                <h2 className="text-2xl font-bold flex items-center">
                  {result.healthy ? <CheckCircle className="mr-3" /> : <AlertCircle className="mr-3" />}
                  {t.disease_result}
                </h2>
              </div>
              
              <div className="p-6 space-y-6 flex-grow overflow-y-auto max-h-[600px]">
                {result.diseaseName === 'Not a plant image' ? (
                  <div className="text-center py-10">
                    <AlertCircle size={64} className="text-orange-500 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-800">Not a Plant Image</h3>
                    <p className="text-gray-500 mt-2">Please upload a clear photo of a plant leaf for accurate detection.</p>
                  </div>
                ) : result.healthy ? (
                  <div className="text-center py-10">
                    <CheckCircle size={64} className="text-emerald-500 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-800">{t.no_disease_found}</h3>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t.disease_name}</label>
                      <h3 className="text-2xl font-bold text-rose-600 mt-1">{result.diseaseName}</h3>
                      <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-rose-100 text-rose-800">
                        {t.confidence}: {result.confidence}%
                      </div>
                    </div>

                    <div className="bg-rose-50 p-4 rounded-xl border border-rose-100">
                      <h4 className="font-bold text-rose-800 flex items-center mb-2">
                        <Shield size={18} className="mr-2" /> {t.pesticides}
                      </h4>
                      <ul className="list-disc list-inside text-gray-700 space-y-1 text-sm">
                        {result.pesticides.map((p: string, i: number) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                      <h4 className="font-bold text-blue-800 flex items-center mb-2">
                        <AlertTriangle size={18} className="mr-2" /> {t.precautions}
                      </h4>
                      <ul className="list-disc list-inside text-gray-700 space-y-1 text-sm">
                        {result.precautions.map((p: string, i: number) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}
              </div>
              
              <div className="p-6 bg-gray-50 border-t border-gray-100">
                <button 
                  onClick={() => { setImage(null); setResult(null); }}
                  className="w-full bg-white border-2 border-gray-200 text-gray-600 font-bold py-3 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  {t.try_again}
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center bg-white/10 backdrop-blur-sm rounded-3xl border-2 border-dashed border-white/30 p-8 text-center text-white/60 min-h-[400px]">
              <div>
                <Upload size={48} className="mx-auto mb-4 opacity-50" />
                <p>Upload an image and click analyze to see results here.</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* History Section */}
      {history.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/90 backdrop-blur-md rounded-3xl shadow-xl p-6"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center">
              <Clock className="mr-2" /> Recent Scans
            </h3>
            <button 
              onClick={clearHistory}
              className="text-red-500 hover:text-red-700 text-sm flex items-center"
            >
              <Trash2 size={16} className="mr-1" /> Clear History
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {history.map((item) => (
              <div 
                key={item.id}
                onClick={() => loadFromHistory(item)}
                className="bg-white border border-gray-200 rounded-xl p-3 cursor-pointer hover:shadow-md hover:border-emerald-400 transition-all flex items-center space-x-3"
              >
                <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                  <img src={item.image} alt="Scan thumbnail" className="w-full h-full object-cover" />
                </div>
                <div className="flex-grow min-w-0">
                  <p className={`font-bold text-sm truncate ${item.healthy ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {item.healthy ? 'Healthy' : item.diseaseName}
                  </p>
                  <p className="text-xs text-gray-500">{item.date}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
