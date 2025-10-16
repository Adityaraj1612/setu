import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, AlertTriangle, MapPin, Calendar, Users, Shield, Activity, TrendingUp, Send, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const getSeverityColor = (severity: string) => {
  switch (severity?.toLowerCase()) {
    case 'severe':
    case 'critical':
      return 'bg-red-500 text-white';
    case 'high':
      return 'bg-orange-500 text-white';
    case 'moderate':
      return 'bg-yellow-500 text-white';
    default:
      return 'bg-gray-500 text-white';
  }
};

export default function DisasterManagement() {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const { data: forecastData, isLoading } = useQuery<{
    forecasts: any[];
    stats: {
      activeDisasters: number;
      responseTeams: number;
      peopleAffected: number;
      aiPredictionAccuracy: number;
    };
    currentWeather: {
      location: string;
      temperature: number;
      condition: string;
      description: string;
      humidity: number;
      windSpeed: number;
      pressure: number;
      icon: string;
    };
    disasterNews: any[];
  }>({
    queryKey: ['/api/live-disaster-forecast'],
    refetchInterval: 60000,
  });

  const forecasts = forecastData?.forecasts || [];
  const stats = forecastData?.stats || {
    activeDisasters: 0,
    responseTeams: 0,
    peopleAffected: 0,
    aiPredictionAccuracy: 0
  };
  const currentWeather = forecastData?.currentWeather;
  const disasterNews = forecastData?.disasterNews || [];

  useEffect(() => {
    if (forecasts.length > 0) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % forecasts.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [forecasts.length]);

  const heroForecast = forecasts[currentSlide];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" data-testid="loader-main" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Disaster Management AI</h1>
              <p className="text-xs text-muted-foreground">Real-time Prediction & Response System</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Current Weather Banner */}
        {currentWeather && (
          <Card className="border-l-4 border-l-primary">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-5xl font-bold">{currentWeather.temperature}°C</div>
                  <div>
                    <p className="font-semibold text-lg">{currentWeather.location}</p>
                    <p className="text-sm text-muted-foreground capitalize">{currentWeather.description}</p>
                  </div>
                </div>
                <div className="flex gap-6 text-sm">
                  <div>
                    <p className="text-muted-foreground">Humidity</p>
                    <p className="font-semibold">{currentWeather.humidity}%</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Wind</p>
                    <p className="font-semibold">{currentWeather.windSpeed} km/h</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Pressure</p>
                    <p className="font-semibold">{currentWeather.pressure} hPa</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Hero Section - Disaster Alert */}
        {heroForecast && (
          <div 
            className="relative min-h-[400px] rounded-xl overflow-hidden bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1527482797697-8795b05a13fe?w=1200&q=80')`,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-black/40" />
            <div className="relative p-8 text-white space-y-6">
              <div className="flex gap-3">
                <Badge className="bg-red-600 text-white border-0" data-testid="badge-live">LIVE</Badge>
                <Badge className={`${getSeverityColor(heroForecast.severity)} border-0`} data-testid="badge-severity">
                  {heroForecast.severity?.toUpperCase()}
                </Badge>
              </div>
              
              <div className="space-y-4 max-w-2xl">
                <h2 className="text-3xl md:text-4xl font-bold" data-testid="text-alert-title">
                  {heroForecast.type} Warning Alert
                </h2>
                <p className="text-xl" data-testid="text-alert-description">
                  {heroForecast.description}
                </p>
                
                <div className="flex flex-wrap gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    <span data-testid="text-location">{heroForecast.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    <span data-testid="text-date">{new Date(heroForecast.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    <span data-testid="text-affected">{heroForecast.affected?.toLocaleString()} affected</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="destructive" className="bg-red-600 hover:bg-red-700" data-testid="button-send-relief">
                  <Send className="w-4 h-4 mr-2" />
                  Send Relief
                </Button>
                <Button variant="outline" className="border-white/30 hover:bg-white/10 text-white" data-testid="button-view-details">
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </Button>
              </div>

              {/* Carousel Indicators */}
              <div className="flex gap-2 mt-4">
                {forecasts.map((_: any, index: number) => (
                  <button
                    key={index}
                    className={`h-1 rounded-full transition-all ${
                      index === currentSlide ? 'w-8 bg-white' : 'w-4 bg-white/50'
                    }`}
                    onClick={() => setCurrentSlide(index)}
                    data-testid={`indicator-${index}`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-t-4 border-t-red-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Disasters</CardTitle>
              <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-active-disasters">{stats.activeDisasters}</div>
              <div className="flex items-center gap-1 text-xs text-red-500 mt-1">
                <TrendingUp className="w-3 h-3" />
                <span>+2</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-t-4 border-t-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Response Teams</CardTitle>
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Shield className="w-5 h-5 text-blue-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-response-teams">{stats.responseTeams}</div>
              <p className="text-xs text-muted-foreground mt-1">Deployed</p>
            </CardContent>
          </Card>

          <Card className="border-t-4 border-t-purple-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">People Affected</CardTitle>
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-people-affected">
                {(stats.peopleAffected / 1000).toFixed(0)}K
              </div>
              <p className="text-xs text-muted-foreground mt-1">Real-time</p>
            </CardContent>
          </Card>

          <Card className="border-t-4 border-t-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">AI Predictions</CardTitle>
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Activity className="w-5 h-5 text-green-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-ai-accuracy">{stats.aiPredictionAccuracy}%</div>
              <p className="text-xs text-muted-foreground mt-1">Accuracy</p>
            </CardContent>
          </Card>
        </div>

        {/* Disaster News from Database */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold">Disaster Events Database</h3>
              <p className="text-sm text-muted-foreground">Historical high-severity disasters in India</p>
            </div>
            <Button variant="ghost" data-testid="button-view-all">
              View All <TrendingUp className="w-4 h-4 ml-2" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {disasterNews.slice(0, 6).map((news: any, index: number) => (
              <Card key={news.id} className="hover-elevate" data-testid={`card-news-${index}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h4 className="font-semibold line-clamp-1" data-testid={`text-news-type-${index}`}>
                        {news.type}
                      </h4>
                      {news.subtype && (
                        <p className="text-xs text-muted-foreground line-clamp-1">{news.subtype}</p>
                      )}
                    </div>
                    <Badge 
                      variant="outline" 
                      className={getSeverityColor(news.severity)}
                      data-testid={`badge-news-severity-${index}`}
                    >
                      {news.severity}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="line-clamp-1" data-testid={`text-news-location-${index}`}>
                        {news.location}, {news.state}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span data-testid={`text-news-date-${index}`}>
                        {news.month ? `${news.month}/` : ''}{news.year}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-muted/50 rounded p-2">
                      <p className="text-muted-foreground">Deaths</p>
                      <p className="font-semibold text-destructive" data-testid={`text-news-deaths-${index}`}>
                        {news.deaths?.toLocaleString() || 'N/A'}
                      </p>
                    </div>
                    <div className="bg-muted/50 rounded p-2">
                      <p className="text-muted-foreground">Affected</p>
                      <p className="font-semibold text-warning" data-testid={`text-news-affected-${index}`}>
                        {news.affected?.toLocaleString() || 'N/A'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Disaster Forecasts */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold">Live Disaster Forecasts</h3>
              <p className="text-sm text-muted-foreground">AI-powered predictions based on current weather</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {forecasts.slice(0, 3).map((forecast: any, index: number) => (
              <Card key={forecast.id} className="overflow-hidden hover-elevate" data-testid={`card-disaster-${index}`}>
                <div 
                  className="h-40 bg-cover bg-center relative"
                  style={{
                    backgroundImage: index === 0 
                      ? `url('https://images.unsplash.com/photo-1527482797697-8795b05a13fe?w=600&q=80')`
                      : index === 1
                      ? `url('https://images.unsplash.com/photo-1547683905-f686c993aae5?w=600&q=80')`
                      : `url('https://images.unsplash.com/photo-1564053489984-317bbd824340?w=600&q=80')`
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <Badge 
                    className={`absolute top-3 right-3 ${getSeverityColor(forecast.severity)} border-0`}
                    data-testid={`badge-severity-${index}`}
                  >
                    {forecast.severity?.toUpperCase()}
                  </Badge>
                  <div className="absolute bottom-3 left-3 text-white">
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4" />
                      <span data-testid={`text-location-${index}`}>{forecast.location}</span>
                    </div>
                  </div>
                </div>
                <CardContent className="p-4 space-y-3">
                  <h4 className="font-semibold text-lg" data-testid={`text-type-${index}`}>
                    {forecast.type} Alert
                  </h4>
                  <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-description-${index}`}>
                    {forecast.description}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span data-testid={`text-date-${index}`}>{new Date(forecast.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      <span data-testid={`text-people-${index}`}>{forecast.affected?.toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Live Disaster Map */}
        <div className="space-y-4">
          <div>
            <h3 className="text-2xl font-bold">Live Disaster Map</h3>
            <p className="text-sm text-muted-foreground">Real-time monitoring of disaster zones and emergency response</p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <Card className="md:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Live Disaster Map - India</CardTitle>
                <Button variant="outline" size="sm" data-testid="button-hide-connections">
                  Hide Connections
                </Button>
              </CardHeader>
              <CardContent>
                <div 
                  className="h-96 bg-slate-800 rounded-lg relative overflow-hidden"
                  style={{
                    backgroundImage: `url('https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/India_physical_map.svg/800px-India_physical_map.svg.png')`,
                    backgroundSize: 'contain',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                  }}
                >
                  <div className="absolute inset-0 bg-slate-900/80" />
                  {forecasts.map((forecast: any, index: number) => (
                    <div
                      key={forecast.id}
                      className="absolute w-12 h-12 rounded-full flex items-center justify-center cursor-pointer hover-elevate transition-all"
                      style={{
                        left: `${20 + index * 20}%`,
                        top: `${30 + index * 15}%`,
                        backgroundColor: forecast.severity === 'severe' || forecast.severity === 'high' 
                          ? 'rgba(239, 68, 68, 0.9)' 
                          : forecast.severity === 'moderate'
                          ? 'rgba(251, 191, 36, 0.9)'
                          : 'rgba(96, 165, 250, 0.9)'
                      }}
                      data-testid={`marker-${index}`}
                    >
                      <AlertTriangle className="w-6 h-6 text-white" />
                      <div className="absolute -inset-2 rounded-full border-2 border-current opacity-50 animate-ping" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Click on a marker to view details</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-center h-32">
                  <div className="text-center text-muted-foreground">
                    <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Select a location</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Active Services</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-green-500" />
                      </div>
                      <span className="text-sm">Hospital</span>
                    </div>
                    <span className="text-sm font-semibold" data-testid="text-hospital-count">3</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-blue-500" />
                      </div>
                      <span className="text-sm">Police</span>
                    </div>
                    <span className="text-sm font-semibold" data-testid="text-police-count">2</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-green-600/10 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-green-600" />
                      </div>
                      <span className="text-sm">Forest</span>
                    </div>
                    <span className="text-sm font-semibold" data-testid="text-forest-count">2</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-purple-500" />
                      </div>
                      <span className="text-sm">Ngo</span>
                    </div>
                    <span className="text-sm font-semibold" data-testid="text-ngo-count">3</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-orange-500" />
                      </div>
                      <span className="text-sm">Scout</span>
                    </div>
                    <span className="text-sm font-semibold" data-testid="text-scout-count">2</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
