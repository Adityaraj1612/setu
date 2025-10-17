import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Cloud, CloudRain, Wind, Thermometer } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface WeatherAlert {
  id: string;
  type: 'temperature' | 'wind' | 'rain' | 'storm';
  severity: 'low' | 'moderate' | 'high' | 'severe';
  message: string;
  location: string;
  temperature?: number;
  windSpeed?: number;
  humidity?: number;
}

export function WeatherAlerts() {
  const { t } = useLanguage();

  const { data: weather } = useQuery({
    queryKey: ['/api/weather'],
    refetchInterval: 300000, // 5 minutes
  });

  const { data: forecast } = useQuery({
    queryKey: ['/api/weather/forecast'],
    refetchInterval: 600000, // 10 minutes
  });

  const generateAlerts = (): WeatherAlert[] => {
    const alerts: WeatherAlert[] = [];

    if (weather) {
      // Temperature alerts
      if (weather.temperature > 35) {
        alerts.push({
          id: 'temp-high',
          type: 'temperature',
          severity: weather.temperature > 40 ? 'severe' : 'high',
          message: `Extreme heat warning: ${weather.temperature}°C`,
          location: weather.location,
          temperature: weather.temperature
        });
      } else if (weather.temperature < 5) {
        alerts.push({
          id: 'temp-low',
          type: 'temperature',
          severity: weather.temperature < 0 ? 'severe' : 'high',
          message: `Cold wave warning: ${weather.temperature}°C`,
          location: weather.location,
          temperature: weather.temperature
        });
      }

      // Wind alerts
      if (weather.windSpeed > 50) {
        alerts.push({
          id: 'wind-high',
          type: 'wind',
          severity: weather.windSpeed > 80 ? 'severe' : weather.windSpeed > 65 ? 'high' : 'moderate',
          message: `High wind warning: ${weather.windSpeed} km/h`,
          location: weather.location,
          windSpeed: weather.windSpeed
        });
      }

      // Rain/Storm alerts
      if (weather.condition.toLowerCase().includes('storm') || weather.condition.toLowerCase().includes('thunder')) {
        alerts.push({
          id: 'storm',
          type: 'storm',
          severity: 'high',
          message: `Thunderstorm alert: ${weather.condition}`,
          location: weather.location
        });
      }

      // Heavy rain alert
      if (weather.humidity > 90 && (weather.condition.toLowerCase().includes('rain') || weather.condition.toLowerCase().includes('drizzle'))) {
        alerts.push({
          id: 'heavy-rain',
          type: 'rain',
          severity: 'moderate',
          message: `Heavy rainfall expected: ${weather.humidity}% humidity`,
          location: weather.location,
          humidity: weather.humidity
        });
      }
    }

    return alerts;
  };

  const alerts = generateAlerts();

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'temperature': return <Thermometer className="w-5 h-5" />;
      case 'wind': return <Wind className="w-5 h-5" />;
      case 'rain': return <CloudRain className="w-5 h-5" />;
      case 'storm': return <Cloud className="w-5 h-5" />;
      default: return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'severe': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'moderate': return 'bg-yellow-500 text-white';
      case 'low': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  if (alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <AlertTriangle className="w-5 h-5 text-green-500" />
            Weather Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No weather alerts at this time. Conditions are normal.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <AlertTriangle className="w-5 h-5 text-orange-500" />
          Weather Alerts ({alerts.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.map((alert) => (
          <div key={alert.id} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
            <div className={`p-2 rounded-full ${getSeverityColor(alert.severity)}`}>
              {getAlertIcon(alert.type)}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Badge className={getSeverityColor(alert.severity)}>
                  {alert.severity.toUpperCase()}
                </Badge>
                <span className="text-xs text-muted-foreground">{alert.location}</span>
              </div>
              <p className="text-sm font-medium">{alert.message}</p>
              <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                {alert.temperature && <span>Temp: {alert.temperature}°C</span>}
                {alert.windSpeed && <span>Wind: {alert.windSpeed} km/h</span>}
                {alert.humidity && <span>Humidity: {alert.humidity}%</span>}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}