import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Cloud, Sun, CloudRain, Wind, Droplets, Eye, Gauge, MapPin } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  description: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
  visibility?: number;
  icon?: string;
}

export function SimpleWeatherWidget() {
  const { t } = useLanguage();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [locationGranted, setLocationGranted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getWeatherIcon = (condition: string) => {
    const conditionLower = condition?.toLowerCase() || '';
    if (conditionLower.includes('clear') || conditionLower.includes('sunny')) {
      return <Sun className="w-8 h-8 text-yellow-500" />;
    }
    if (conditionLower.includes('cloud') || conditionLower.includes('overcast')) {
      return <Cloud className="w-8 h-8 text-gray-500" />;
    }
    if (conditionLower.includes('rain') || conditionLower.includes('drizzle')) {
      return <CloudRain className="w-8 h-8 text-blue-500" />;
    }
    return <Cloud className="w-8 h-8 text-gray-500" />;
  };

  const fetchWeatherWithLocation = async () => {
    try {
      setLoading(true);
      console.log('🌍 Requesting location permission...');
      
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 30000
        });
      });

      const { latitude, longitude } = position.coords;
      console.log(`📍 Got location: ${latitude}, ${longitude}`);
      setLocationGranted(true);

      // Fetch weather with exact coordinates - force API usage
      const response = await fetch(`/api/weather?lat=${latitude}&lng=${longitude}&force=true`);
      
      if (!response.ok) {
        throw new Error(`Weather API failed: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('🌤️ Real-time weather data received:', data);
      
      // Verify we got real API data, not fallback
      if (data.coords && Math.abs(data.coords.lat - latitude) < 0.1 && Math.abs(data.coords.lng - longitude) < 0.1) {
        setWeather(data);
        setError(null);
        console.log('✅ Using real-time weather data from API');
      } else {
        throw new Error('Received fallback data instead of real weather');
      }
    } catch (err: any) {
      console.error('❌ Location/Weather error:', err);
      setError(err.message);
      // Only use fallback if absolutely necessary
      await fetchFallbackWeather();
    } finally {
      setLoading(false);
    }
  };

  const fetchFallbackWeather = async () => {
    try {
      console.log('🏠 Attempting to fetch weather for default location...');
      // Try to get weather for Morinda with API
      const response = await fetch('/api/weather?lat=30.7897&lng=76.4026&force=true');
      
      if (response.ok) {
        const data = await response.json();
        console.log('🌤️ Got weather data for default location:', data);
        setWeather(data);
        return;
      }
      
      throw new Error('API request failed');
    } catch (err) {
      console.error('❌ All weather requests failed, using static data:', err);
      // Only use static data as last resort
      setWeather({
        location: 'Morinda, Punjab, IN',
        temperature: 25,
        condition: 'Clear',
        description: 'clear sky',
        humidity: 68,
        windSpeed: 8,
        pressure: 1012,
        visibility: 10
      });
    }
  };

  useEffect(() => {
    // Aggressively try to get location immediately on mount
    console.log('🚀 SimpleWeatherWidget mounted - requesting location immediately');
    
    // First attempt
    fetchWeatherWithLocation();
    
    // If first attempt fails, try again after 2 seconds
    const retryTimer = setTimeout(() => {
      if (!locationGranted && !weather) {
        console.log('🔄 Retrying location request...');
        fetchWeatherWithLocation();
      }
    }, 2000);
    
    return () => clearTimeout(retryTimer);
  }, []);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <div>
              <p className="font-semibold">{t('weather.gettingWeather')}</p>
              <p className="text-sm text-muted-foreground">{t('weather.detectingLocation')}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!weather) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-destructive">Weather unavailable</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {/* Location prompt if not granted */}
      {!locationGranted && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">{t('weather.enableLocation')}</span>
              </div>
              <Button 
                onClick={fetchWeatherWithLocation} 
                size="sm"
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10"
              >
                {t('weather.allowAccess')}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Weather Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            {getWeatherIcon(weather.condition)}
            {t('weather.current')}
            <Badge variant="outline" className={`ml-auto text-xs ${locationGranted ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'}`}>
              {locationGranted ? (
                <>
                  <MapPin className="w-3 h-3 mr-1" />
                  {t('weather.liveLocation')}
                </>
              ) : (
                t('weather.defaultLocation')
              )}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{weather.location}</p>
              {weather.source && (
                <Badge variant={weather.source === 'openweathermap-api' ? 'default' : 'secondary'} className="text-xs">
                  {weather.source === 'openweathermap-api' ? 'Live API' : 'Offline'}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-3xl font-bold">{weather.temperature}°C</span>
              <Badge variant="outline" className="capitalize">
                {weather.description}
              </Badge>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-blue-500" />
              <span>{weather.humidity}% {t('weather.humidity')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Wind className="w-4 h-4 text-gray-500" />
              <span>{weather.windSpeed} km/h {t('weather.wind')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-orange-500" />
              <span>{weather.pressure} hPa {t('weather.pressure')}</span>
            </div>
            {weather.visibility && (
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-green-500" />
                <span>{weather.visibility} km {t('weather.visibility')}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}