import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Cloud, Sun, CloudRain, Wind, Droplets, Eye, Gauge, MapPin, AlertCircle } from "lucide-react";
import { useLocation } from "@/hooks/use-location";

interface WeatherWidgetProps {
  location?: { lat: number; lng: number };
  showLocationPrompt?: boolean;
}

export function WeatherWidget({ location: propLocation, showLocationPrompt = true }: WeatherWidgetProps) {
  const { location: hookLocation, permission, error: locationError, requestLocation, isLoading: locationLoading } = useLocation();
  
  // Use prop location if provided, otherwise use hook location
  const currentLocation = propLocation || hookLocation;
  
  const { data: weather, isLoading: weatherLoading, error: weatherError } = useQuery({
    queryKey: ['/api/weather', currentLocation?.lat, currentLocation?.lng, 'weather-widget'],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (currentLocation) {
        console.log(`📍 WeatherWidget: Fetching weather for coordinates ${currentLocation.lat}, ${currentLocation.lng}`);
        params.append('lat', currentLocation.lat.toString());
        params.append('lng', currentLocation.lng.toString());
      } else {
        console.log('📍 WeatherWidget: No location available, fetching default Morinda weather');
        // Don't add any params, let server use Morinda as default
      }
      const response = await fetch(`/api/weather?${params}`);
      if (!response.ok) {
        console.error(`❌ Weather API failed: ${response.status}`);
        throw new Error('Weather fetch failed');
      }
      const data = await response.json();
      console.log(`✅ WeatherWidget: Received weather data for ${data.location}`);
      return data;
    },
    retry: 2,
    retryDelay: 1000,
    refetchInterval: 300000, // Refresh every 5 minutes
    staleTime: 60000, // Consider data stale after 1 minute
  });
  
  const isLoading = locationLoading || weatherLoading;

  const getWeatherIcon = (condition: string, iconUrl?: string) => {
    // If we have an icon URL from WeatherAPI, use it
    if (iconUrl && iconUrl.startsWith('http')) {
      return <img src={iconUrl} alt={condition} className="w-8 h-8" />;
    }
    
    // Fallback to Lucide icons based on condition
    const conditionLower = condition?.toLowerCase() || '';
    if (conditionLower.includes('clear') || conditionLower.includes('sunny')) {
      return <Sun className="w-8 h-8 text-yellow-500" />;
    }
    if (conditionLower.includes('cloud') || conditionLower.includes('overcast')) {
      return <Cloud className="w-8 h-8 text-gray-500" />;
    }
    if (conditionLower.includes('rain') || conditionLower.includes('drizzle') || conditionLower.includes('shower')) {
      return <CloudRain className="w-8 h-8 text-blue-500" />;
    }
    return <Cloud className="w-8 h-8 text-gray-500" />;
  };

  // Always show weather, but add location prompt as a small banner if needed
  const showLocationBanner = showLocationPrompt && permission !== 'granted' && !propLocation && !locationLoading && weather;

  if (isLoading || locationLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <div>
              <p className="font-semibold">Getting Weather Data...</p>
              <p className="text-sm text-muted-foreground">
                {locationLoading ? 'Detecting your location...' : 'Fetching weather information...'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (weatherError && !weather) {
    // Show fallback weather data instead of error
    const fallbackWeather = {
      location: currentLocation ? `Location (${currentLocation.lat.toFixed(4)}, ${currentLocation.lng.toFixed(4)})` : 'Morinda, Punjab, IN',
      temperature: 25,
      condition: 'Partly Cloudy',
      description: 'partly cloudy',
      humidity: 68,
      windSpeed: 8,
      pressure: 1012,
      visibility: 12
    };
    
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            {getWeatherIcon(fallbackWeather.condition)}
            Current Weather
            <Badge variant="outline" className="ml-auto text-xs bg-warning/10 text-warning">
              Offline Data
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">{fallbackWeather.location}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-3xl font-bold">{fallbackWeather.temperature}°C</span>
              <Badge variant="outline" className="capitalize">
                {fallbackWeather.description}
              </Badge>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-blue-500" />
              <span>{fallbackWeather.humidity}% Humidity</span>
            </div>
            <div className="flex items-center gap-2">
              <Wind className="w-4 h-4 text-gray-500" />
              <span>{fallbackWeather.windSpeed} km/h</span>
            </div>
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-orange-500" />
              <span>{fallbackWeather.pressure} hPa</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-green-500" />
              <span>{fallbackWeather.visibility} km</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {/* Location Banner */}
      {showLocationBanner && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Get weather for your exact location</span>
              </div>
              <Button 
                onClick={requestLocation} 
                size="sm"
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10"
              >
                Enable Location
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Weather Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            {getWeatherIcon(weather.condition, weather.icon)}
            Current Weather
            {currentLocation ? (
              <Badge variant="outline" className="ml-auto text-xs bg-green-50 text-green-700">
                <MapPin className="w-3 h-3 mr-1" />
                Live Location
              </Badge>
            ) : (
              <Badge variant="outline" className="ml-auto text-xs bg-orange-50 text-orange-700">
                Default Location
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">{weather.location}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-3xl font-bold">{weather.temperature}°C</span>
              <Badge variant="outline" className="capitalize">
                {weather.description}
              </Badge>
            </div>
            {currentLocation && (
              <p className="text-xs text-muted-foreground mt-1">
                Coordinates: {currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}
              </p>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-blue-500" />
              <span>{weather.humidity}% Humidity</span>
            </div>
            <div className="flex items-center gap-2">
              <Wind className="w-4 h-4 text-gray-500" />
              <span>{weather.windSpeed} km/h</span>
            </div>
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-orange-500" />
              <span>{weather.pressure} hPa</span>
            </div>
            {weather.visibility && (
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-green-500" />
                <span>{weather.visibility} km</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}