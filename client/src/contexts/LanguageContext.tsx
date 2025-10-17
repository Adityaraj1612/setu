import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'hi';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.womenSafety': 'Women Safety',
    'nav.disaster': 'Disaster Management',
    'nav.farmers': 'Farmers Support',
    'nav.login': 'Login',
    'nav.logout': 'Logout',
    
    // Home Page
    'home.welcome': 'Welcome back',
    'home.dashboard': 'Your personalized safety dashboard with AI-powered predictions',
    'home.womenSafety.title': 'Women Safety & Empowerment',
    'home.womenSafety.desc': 'Access government schemes and real-time danger zone alerts',
    'home.disaster.title': 'Disaster Management',
    'home.disaster.desc': 'Weather forecasts and disaster risk zone mapping',
    'home.farmers.title': 'Farmers Support',
    'home.farmers.desc': 'AI crop recommendations and disease detection',
    'home.exploreFeatures': 'Explore Features',
    'home.viewForecast': 'View Forecast',
    'home.getRecommendations': 'Get Recommendations',
    
    // Weather
    'weather.current': 'Current Weather',
    'weather.liveLocation': 'Live Location',
    'weather.defaultLocation': 'Default Location',
    'weather.humidity': 'Humidity',
    'weather.wind': 'Wind',
    'weather.pressure': 'Pressure',
    'weather.visibility': 'Visibility',
    'weather.enableLocation': 'Enable Location for Weather',
    'weather.locationDesc': 'We need your location to show accurate weather for your current area',
    'weather.allowAccess': 'Allow Location Access',
    'weather.gettingWeather': 'Getting Weather...',
    'weather.detectingLocation': 'Detecting location...',
    
    // Disaster Management
    'disaster.title': 'Disaster Management AI',
    'disaster.subtitle': 'Real-time Prediction & Response System',
    'disaster.activeDisasters': 'Active Disasters',
    'disaster.responseTeams': 'Response Teams',
    'disaster.peopleAffected': 'People Affected',
    'disaster.aiPredictions': 'AI Predictions',
    'disaster.accuracy': 'Accuracy',
    'disaster.deployed': 'Deployed',
    'disaster.realTime': 'Real-time',
    'disaster.liveMap': 'Live Disaster Map',
    'disaster.mapDesc': 'Real-time monitoring of disaster zones and emergency response across India',
    
    // Women Safety
    'safety.title': 'Women Safety & Empowerment',
    'safety.subtitle': 'Crime risk zones and government support schemes',
    'safety.riskZones': 'Risk Area Zones',
    'safety.schemes': 'Government Schemes',
    'safety.searchStates': 'Search states...',
    'safety.searchSchemes': 'Search schemes...',
    'safety.applyNow': 'Apply Now',
    'safety.enableTracking': 'Enable Location Tracking',
    'safety.testEmergency': 'Test Emergency Alert',
    
    // Farmers Support
    'farmers.title': 'Farmers Support',
    'farmers.subtitle': 'AI-powered crop recommendations and health monitoring',
    'farmers.soilRecommendations': 'Soil-Based Recommendations',
    'farmers.cropHealth': 'Crop Health & Search',
    'farmers.selectDistrict': 'Select Your District',
    'farmers.fertilityRating': 'Fertility Rating',
    'farmers.soilType': 'Soil Type',
    'farmers.profitabilityScore': 'Profitability Score',
    'farmers.aiRecommendations': 'AI-Powered Crop Recommendations',
    'farmers.searchCrop': 'Search Crop Information',
    'farmers.diseaseDetection': 'AI Disease Detection',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.viewAll': 'View All',
    'common.location': 'Location',
    'common.temperature': 'Temperature',
    'common.condition': 'Condition',
    'common.date': 'Date',
    'common.affected': 'Affected',
    'common.severity': 'Severity',
    'common.description': 'Description'
  },
  hi: {
    // Navigation
    'nav.home': 'होम',
    'nav.womenSafety': 'महिला सुरक्षा',
    'nav.disaster': 'आपदा प्रबंधन',
    'nav.farmers': 'किसान सहायता',
    'nav.login': 'लॉगिन',
    'nav.logout': 'लॉगआउट',
    
    // Home Page
    'home.welcome': 'वापसी पर स्वागत',
    'home.dashboard': 'AI-संचालित भविष्यवाणियों के साथ आपका व्यक्तिगत सुरक्षा डैशबोर्ड',
    'home.womenSafety.title': 'महिला सुरक्षा और सशक्तिकरण',
    'home.womenSafety.desc': 'सरकारी योजनाओं और वास्तविक समय खतरा क्षेत्र अलर्ट तक पहुंच',
    'home.disaster.title': 'आपदा प्रबंधन',
    'home.disaster.desc': 'मौसम पूर्वानुमान और आपदा जोखिम क्षेत्र मैपिंग',
    'home.farmers.title': 'किसान सहायता',
    'home.farmers.desc': 'AI फसल सिफारिशें और रोग का पता लगाना',
    'home.exploreFeatures': 'सुविधाएं देखें',
    'home.viewForecast': 'पूर्वानुमान देखें',
    'home.getRecommendations': 'सिफारिशें प्राप्त करें',
    
    // Weather
    'weather.current': 'वर्तमान मौसम',
    'weather.liveLocation': 'लाइव स्थान',
    'weather.defaultLocation': 'डिफ़ॉल्ट स्थान',
    'weather.humidity': 'आर्द्रता',
    'weather.wind': 'हवा',
    'weather.pressure': 'दबाव',
    'weather.visibility': 'दृश्यता',
    'weather.enableLocation': 'मौसम के लिए स्थान सक्षम करें',
    'weather.locationDesc': 'आपके वर्तमान क्षेत्र के लिए सटीक मौसम दिखाने के लिए हमें आपके स्थान की आवश्यकता है',
    'weather.allowAccess': 'स्थान पहुंच की अनुमति दें',
    'weather.gettingWeather': 'मौसम प्राप्त कर रहे हैं...',
    'weather.detectingLocation': 'स्थान का पता लगा रहे हैं...',
    
    // Disaster Management
    'disaster.title': 'आपदा प्रबंधन AI',
    'disaster.subtitle': 'वास्तविक समय भविष्यवाणी और प्रतिक्रिया प्रणाली',
    'disaster.activeDisasters': 'सक्रिय आपदाएं',
    'disaster.responseTeams': 'प्रतिक्रिया टीमें',
    'disaster.peopleAffected': 'प्रभावित लोग',
    'disaster.aiPredictions': 'AI भविष्यवाणियां',
    'disaster.accuracy': 'सटीकता',
    'disaster.deployed': 'तैनात',
    'disaster.realTime': 'वास्तविक समय',
    'disaster.liveMap': 'लाइव आपदा मानचित्र',
    'disaster.mapDesc': 'भारत भर में आपदा क्षेत्रों और आपातकालीन प्रतिक्रिया की वास्तविक समय निगरानी',
    
    // Women Safety
    'safety.title': 'महिला सुरक्षा और सशक्तिकरण',
    'safety.subtitle': 'अपराध जोखिम क्षेत्र और सरकारी सहायता योजनाएं',
    'safety.riskZones': 'जोखिम क्षेत्र',
    'safety.schemes': 'सरकारी योजनाएं',
    'safety.searchStates': 'राज्य खोजें...',
    'safety.searchSchemes': 'योजनाएं खोजें...',
    'safety.applyNow': 'अभी आवेदन करें',
    'safety.enableTracking': 'स्थान ट्रैकिंग सक्षम करें',
    'safety.testEmergency': 'आपातकालीन अलर्ट परीक्षण',
    
    // Farmers Support
    'farmers.title': 'किसान सहायता',
    'farmers.subtitle': 'AI-संचालित फसल सिफारिशें और स्वास्थ्य निगरानी',
    'farmers.soilRecommendations': 'मिट्टी-आधारित सिफारिशें',
    'farmers.cropHealth': 'फसल स्वास्थ्य और खोज',
    'farmers.selectDistrict': 'अपना जिला चुनें',
    'farmers.fertilityRating': 'उर्वरता रेटिंग',
    'farmers.soilType': 'मिट्टी का प्रकार',
    'farmers.profitabilityScore': 'लाभप्रदता स्कोर',
    'farmers.aiRecommendations': 'AI-संचालित फसल सिफारिशें',
    'farmers.searchCrop': 'फसल जानकारी खोजें',
    'farmers.diseaseDetection': 'AI रोग का पता लगाना',
    
    // Common
    'common.loading': 'लोड हो रहा है...',
    'common.error': 'त्रुटि',
    'common.success': 'सफलता',
    'common.cancel': 'रद्द करें',
    'common.save': 'सहेजें',
    'common.search': 'खोजें',
    'common.filter': 'फ़िल्टर',
    'common.viewAll': 'सभी देखें',
    'common.location': 'स्थान',
    'common.temperature': 'तापमान',
    'common.condition': 'स्थिति',
    'common.date': 'दिनांक',
    'common.affected': 'प्रभावित',
    'common.severity': 'गंभीरता',
    'common.description': 'विवरण'
  }
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'hi')) {
      setLanguage(savedLanguage);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}