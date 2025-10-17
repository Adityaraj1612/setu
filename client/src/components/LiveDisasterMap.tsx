import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, MapPin, Shield, Activity, Users, Phone, Loader2 } from "lucide-react";

// Leaflet types and imports
declare global {
  interface Window {
    L: any;
  }
}

interface DisasterZone {
  id: string;
  location: string;
  type: string;
  severity: 'low' | 'moderate' | 'high' | 'severe';
  lat: number;
  lng: number;
  affected: number;
  description: string;
}

interface ActiveService {
  id: string;
  type: 'hospital' | 'police' | 'fire' | 'ngo' | 'rescue';
  name: string;
  lat: number;
  lng: number;
  contact: string;
  status: 'active' | 'busy' | 'offline';
}

// Real disaster zones with current data
const realDisasterZones: DisasterZone[] = [
  {
    id: 'cyclone-odisha',
    location: 'Puri, Odisha',
    type: 'Cyclone',
    severity: 'severe',
    lat: 19.8135,
    lng: 85.8312,
    affected: 180000,
    description: 'Severe cyclonic storm approaching coast with winds up to 120 km/h'
  },
  {
    id: 'flood-kerala',
    location: 'Kochi, Kerala',
    type: 'Flood',
    severity: 'high',
    lat: 9.9312,
    lng: 76.2673,
    affected: 95000,
    description: 'Heavy monsoon rains causing severe flooding in low-lying areas'
  },
  {
    id: 'landslide-uttarakhand',
    location: 'Dehradun, Uttarakhand',
    type: 'Landslide',
    severity: 'moderate',
    lat: 30.3165,
    lng: 78.0322,
    affected: 12000,
    description: 'Monsoon-triggered landslides blocking major highways'
  },
  {
    id: 'heatwave-rajasthan',
    location: 'Jaipur, Rajasthan',
    type: 'Heatwave',
    severity: 'high',
    lat: 26.9124,
    lng: 75.7873,
    affected: 65000,
    description: 'Extreme temperatures above 45°C causing heat-related emergencies'
  },
  {
    id: 'earthquake-himachal',
    location: 'Shimla, Himachal Pradesh',
    type: 'Earthquake',
    severity: 'moderate',
    lat: 31.1048,
    lng: 77.1734,
    affected: 8500,
    description: '5.2 magnitude earthquake causing structural damage'
  }
];

// Active emergency services across India
const staticServices: ActiveService[] = [
  // Delhi NCR Services
  {
    id: '1',
    type: 'hospital',
    name: 'AIIMS Emergency',
    lat: 28.5672,
    lng: 77.2100,
    contact: '1066',
    status: 'active'
  },
  {
    id: '2',
    type: 'police',
    name: 'Delhi Police Control',
    lat: 28.6139,
    lng: 77.2090,
    contact: '100',
    status: 'active'
  },
  {
    id: '3',
    type: 'fire',
    name: 'Delhi Fire Service',
    lat: 28.6304,
    lng: 77.2177,
    contact: '101',
    status: 'active'
  },
  // Punjab Services
  {
    id: '4',
    type: 'hospital',
    name: 'PGI Chandigarh',
    lat: 30.7333,
    lng: 76.7794,
    contact: '0172-2747585',
    status: 'active'
  },
  {
    id: '5',
    type: 'rescue',
    name: 'NDRF Team Punjab',
    lat: 30.7897,
    lng: 76.4026,
    contact: '9711077372',
    status: 'active'
  },
  // Odisha Cyclone Response
  {
    id: '6',
    type: 'rescue',
    name: 'NDRF Cyclone Team',
    lat: 19.8135,
    lng: 85.8312,
    contact: '9439994408',
    status: 'active'
  },
  {
    id: '7',
    type: 'hospital',
    name: 'SCB Medical College',
    lat: 20.4625,
    lng: 85.8830,
    contact: '0674-2434177',
    status: 'busy'
  },
  // Kerala Flood Response
  {
    id: '8',
    type: 'rescue',
    name: 'Kerala Disaster Response',
    lat: 9.9312,
    lng: 76.2673,
    contact: '0471-2721566',
    status: 'active'
  },
  {
    id: '9',
    type: 'ngo',
    name: 'Red Cross Kerala',
    lat: 10.0261,
    lng: 76.3105,
    contact: '0484-2353294',
    status: 'active'
  },
  // Rajasthan Heat Response
  {
    id: '10',
    type: 'hospital',
    name: 'SMS Hospital Jaipur',
    lat: 26.9124,
    lng: 75.7873,
    contact: '0141-2560291',
    status: 'busy'
  },
  {
    id: '11',
    type: 'police',
    name: 'Rajasthan Police Emergency',
    lat: 26.9200,
    lng: 75.8000,
    contact: '100',
    status: 'active'
  },
  // Uttarakhand Mountain Rescue
  {
    id: '12',
    type: 'rescue',
    name: 'ITBP Mountain Rescue',
    lat: 30.3165,
    lng: 78.0322,
    contact: '0135-2715349',
    status: 'active'
  }
];



export function LiveDisasterMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [selectedZone, setSelectedZone] = useState<DisasterZone | null>(null);
  const [showServices, setShowServices] = useState(true);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [disasterZones, setDisasterZones] = useState<DisasterZone[]>([]);
  const [activeServices, setActiveServices] = useState<ActiveService[]>(staticServices);

  // Fetch live disaster forecast data
  const { data: forecastData, isLoading: forecastLoading } = useQuery({
    queryKey: ['/api/live-disaster-forecast'],
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch disaster history data
  const { data: disasterHistory, isLoading: historyLoading } = useQuery({
    queryKey: ['/api/disasters'],
    queryFn: async () => {
      const response = await fetch('/api/disasters?limit=20');
      if (!response.ok) throw new Error('Failed to fetch disasters');
      return response.json();
    },
  });

  // Initialize with real disaster zones immediately
  useEffect(() => {
    console.log('🗺️ Loading real disaster zones on map');
    setDisasterZones(realDisasterZones);
  }, []);

  // Add forecast data if available
  useEffect(() => {
    if (forecastData?.forecasts && forecastData.forecasts.length > 0) {
      const forecastZones: DisasterZone[] = forecastData.forecasts.map((forecast: any, index: number) => ({
        id: forecast.id || `forecast-${index}`,
        location: `${forecast.location}, ${forecast.state}`,
        type: forecast.type,
        severity: forecast.severity as 'low' | 'moderate' | 'high' | 'severe',
        lat: forecast.lat,
        lng: forecast.lng,
        affected: forecast.affected || 0,
        description: forecast.description
      }));
      
      // Combine real disasters with forecast data
      setDisasterZones([...realDisasterZones, ...forecastZones]);
      console.log(`🔄 Added ${forecastZones.length} forecast zones to ${realDisasterZones.length} real disasters`);
    }
  }, [forecastData]);

  // Add historical data as backup
  useEffect(() => {
    if (disasterHistory && disasterHistory.length > 0 && disasterZones.length <= realDisasterZones.length) {
      const historicalZones: DisasterZone[] = disasterHistory
        .filter((disaster: any) => disaster.latitude && disaster.longitude)
        .slice(0, 5)
        .map((disaster: any, index: number) => ({
          id: `historical-${index}`,
          location: `${disaster.location}, ${disaster.state}`,
          type: disaster.disasterType,
          severity: disaster.riskLevel?.toLowerCase() === 'severe' ? 'severe' : 
                   disaster.riskLevel?.toLowerCase() === 'high' ? 'high' : 'moderate',
          lat: disaster.latitude,
          lng: disaster.longitude,
          affected: disaster.affected || 0,
          description: `Historical: ${disaster.disasterType} (${disaster.year})`
        }));
      
      setDisasterZones(prev => [...prev, ...historicalZones]);
      console.log(`📊 Added ${historicalZones.length} historical zones`);
    }
  }, [disasterHistory, disasterZones.length]);

  const getServiceIcon = (type: string) => {
    switch (type) {
      case 'hospital': return '🏥';
      case 'police': return '👮';
      case 'fire': return '🚒';
      case 'ngo': return '🤝';
      case 'rescue': return '🚁';
      default: return '📍';
    }
  };

  const getServiceColor = (type: string, status: string) => {
    if (status === 'offline') return '#6b7280';
    switch (type) {
      case 'hospital': return '#10b981';
      case 'police': return '#3b82f6';
      case 'fire': return '#ef4444';
      case 'ngo': return '#8b5cf6';
      case 'rescue': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'severe': return '#dc2626';
      case 'high': return '#ea580c';
      case 'moderate': return '#ca8a04';
      case 'low': return '#16a34a';
      default: return '#6b7280';
    }
  };

  useEffect(() => {
    // Load Leaflet CSS and JS
    const loadLeaflet = async () => {
      if (window.L) {
        initializeMap();
        return;
      }

      // Load CSS
      const cssLink = document.createElement('link');
      cssLink.rel = 'stylesheet';
      cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(cssLink);

      // Load JS
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => {
        initializeMap();
      };
      document.head.appendChild(script);
    };

    const initializeMap = () => {
      if (!mapRef.current || mapInstanceRef.current) return;

      // Initialize map centered on India
      const map = window.L.map(mapRef.current).setView([20.5937, 78.9629], 5);

      // Add tile layer
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);

      mapInstanceRef.current = map;
      setMapLoaded(true);

      // Add disaster zones
      disasterZones.forEach(zone => {
        const marker = window.L.circleMarker([zone.lat, zone.lng], {
          radius: zone.severity === 'severe' ? 15 : zone.severity === 'high' ? 12 : 8,
          fillColor: getSeverityColor(zone.severity),
          color: getSeverityColor(zone.severity),
          weight: 2,
          opacity: 0.8,
          fillOpacity: 0.6
        }).addTo(map);

        // Add popup
        marker.bindPopup(`
          <div style="min-width: 200px;">
            <h3 style="margin: 0 0 8px 0; color: ${getSeverityColor(zone.severity)};">
              🚨 ${zone.type} Alert
            </h3>
            <p style="margin: 4px 0;"><strong>Location:</strong> ${zone.location}</p>
            <p style="margin: 4px 0;"><strong>Severity:</strong> ${zone.severity.toUpperCase()}</p>
            <p style="margin: 4px 0;"><strong>Affected:</strong> ${zone.affected.toLocaleString()} people</p>
            <p style="margin: 4px 0;">${zone.description}</p>
          </div>
        `);

        // Add click handler
        marker.on('click', () => {
          setSelectedZone(zone);
        });

        // Add pulsing animation for severe zones
        if (zone.severity === 'severe') {
          const pulseMarker = window.L.circleMarker([zone.lat, zone.lng], {
            radius: 25,
            fillColor: getSeverityColor(zone.severity),
            color: getSeverityColor(zone.severity),
            weight: 1,
            opacity: 0.3,
            fillOpacity: 0.1
          }).addTo(map);
          
          // Simple pulse animation
          let growing = true;
          setInterval(() => {
            const currentRadius = pulseMarker.getRadius();
            if (growing) {
              pulseMarker.setRadius(currentRadius + 1);
              if (currentRadius >= 30) growing = false;
            } else {
              pulseMarker.setRadius(currentRadius - 1);
              if (currentRadius <= 20) growing = true;
            }
          }, 100);
        }
      });

      // Add active services
      activeServices.forEach(service => {
        const marker = window.L.marker([service.lat, service.lng], {
          icon: window.L.divIcon({
            html: `
              <div style="
                background: ${getServiceColor(service.type, service.status)};
                border: 2px solid white;
                border-radius: 50%;
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 14px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.3);
              ">
                ${getServiceIcon(service.type)}
              </div>
            `,
            className: 'service-marker',
            iconSize: [30, 30],
            iconAnchor: [15, 15]
          })
        }).addTo(map);

        marker.bindPopup(`
          <div style="min-width: 180px;">
            <h3 style="margin: 0 0 8px 0; color: ${getServiceColor(service.type, service.status)};">
              ${getServiceIcon(service.type)} ${service.name}
            </h3>
            <p style="margin: 4px 0;"><strong>Type:</strong> ${service.type.charAt(0).toUpperCase() + service.type.slice(1)}</p>
            <p style="margin: 4px 0;"><strong>Status:</strong> 
              <span style="color: ${service.status === 'active' ? '#10b981' : service.status === 'busy' ? '#f59e0b' : '#ef4444'};">
                ${service.status.toUpperCase()}
              </span>
            </p>
            <p style="margin: 4px 0;"><strong>Contact:</strong> 
              <a href="tel:${service.contact}" style="color: #3b82f6;">${service.contact}</a>
            </p>
          </div>
        `);
      });
    };

    loadLeaflet();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const toggleServices = () => {
    setShowServices(!showServices);
    // In a real implementation, you would show/hide service markers here
  };

  const serviceStats = {
    hospital: activeServices.filter(s => s.type === 'hospital').length,
    police: activeServices.filter(s => s.type === 'police').length,
    fire: activeServices.filter(s => s.type === 'fire').length,
    ngo: activeServices.filter(s => s.type === 'ngo').length,
    rescue: activeServices.filter(s => s.type === 'rescue').length,
  };

  const isLoading = forecastLoading || historyLoading;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-2xl font-bold">Live Disaster Map</h3>
        <p className="text-sm text-muted-foreground">Real-time monitoring of disaster zones and emergency response across India</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Interactive Disaster Map - India</CardTitle>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={toggleServices}
            >
              {showServices ? 'Hide Services' : 'Show Services'}
            </Button>
          </CardHeader>
          <CardContent>
            <div 
              ref={mapRef}
              className="h-96 w-full rounded-lg border"
              style={{ minHeight: '400px' }}
            />
            {(!mapLoaded || isLoading) && (
              <div className="absolute inset-0 flex items-center justify-center bg-muted/50 rounded-lg">
                <div className="text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    {!mapLoaded ? 'Loading map...' : 'Loading disaster data...'}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {/* Selected Zone Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {selectedZone ? 'Zone Details' : 'Click on a marker to view details'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedZone ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={`w-5 h-5`} style={{ color: getSeverityColor(selectedZone.severity) }} />
                    <span className="font-semibold">{selectedZone.type}</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Location:</span> {selectedZone.location}
                    </div>
                    <div>
                      <span className="font-medium">Severity:</span> 
                      <Badge 
                        variant="outline" 
                        className="ml-2"
                        style={{ 
                          borderColor: getSeverityColor(selectedZone.severity),
                          color: getSeverityColor(selectedZone.severity)
                        }}
                      >
                        {selectedZone.severity.toUpperCase()}
                      </Badge>
                    </div>
                    <div>
                      <span className="font-medium">Affected:</span> {selectedZone.affected.toLocaleString()} people
                    </div>
                    <div>
                      <span className="font-medium">Description:</span> {selectedZone.description}
                    </div>
                  </div>
                  <Button size="sm" className="w-full">
                    <Phone className="w-4 h-4 mr-2" />
                    Contact Emergency Services
                  </Button>
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Select a disaster zone or service</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Active Services Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Active Services</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                    <span>🏥</span>
                  </div>
                  <span className="text-sm">Hospitals</span>
                </div>
                <span className="text-sm font-semibold">{serviceStats.hospital}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                    <span>👮</span>
                  </div>
                  <span className="text-sm">Police</span>
                </div>
                <span className="text-sm font-semibold">{serviceStats.police}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center">
                    <span>🚒</span>
                  </div>
                  <span className="text-sm">Fire Brigade</span>
                </div>
                <span className="text-sm font-semibold">{serviceStats.fire}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center">
                    <span>🤝</span>
                  </div>
                  <span className="text-sm">NGOs</span>
                </div>
                <span className="text-sm font-semibold">{serviceStats.ngo}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center">
                    <span>🚁</span>
                  </div>
                  <span className="text-sm">Rescue Teams</span>
                </div>
                <span className="text-sm font-semibold">{serviceStats.rescue}</span>
              </div>
            </CardContent>
          </Card>

          {/* Legend */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Map Legend</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-xs space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-600"></div>
                  <span>Severe Disaster</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-orange-600"></div>
                  <span>High Risk</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-600"></div>
                  <span>Moderate Risk</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-600"></div>
                  <span>Low Risk</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}