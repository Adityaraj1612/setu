import { useState, useEffect } from 'react';

export interface LocationData {
  lat: number;
  lng: number;
  address?: string;
}

export interface LocationState {
  location: LocationData | null;
  permission: 'granted' | 'denied' | 'prompt';
  error: string | null;
  isLoading: boolean;
}

export function useLocation() {
  const [state, setState] = useState<LocationState>({
    location: null,
    permission: 'prompt',
    error: null,
    isLoading: false,
  });

  const getApproximateLocation = (lat: number, lng: number): string => {
    if (lat >= 8 && lat <= 37 && lng >= 68 && lng <= 97) {
      return `India (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
    }
    return `Location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      console.error('❌ Geolocation not supported');
      setState(prev => ({
        ...prev,
        error: 'Geolocation is not supported by this browser',
        permission: 'denied'
      }));
      return;
    }

    console.log('🗺️ AGGRESSIVELY requesting current location with high accuracy...');
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    // Try multiple location requests with different settings
    const locationOptions = [
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 30000 },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }
    ];

    let attemptCount = 0;
    
    const tryGetLocation = (optionsIndex = 0) => {
      if (optionsIndex >= locationOptions.length) {
        console.error('❌ All location attempts failed');
        setState(prev => ({
          ...prev,
          permission: 'denied',
          error: 'Unable to get your location. Using default location.',
          isLoading: false,
        }));
        return;
      }

      const options = locationOptions[optionsIndex];
      console.log(`🔄 Location attempt ${optionsIndex + 1} with options:`, options);
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          console.log(`✅ SUCCESS! Location obtained: ${latitude}, ${longitude} (accuracy: ${accuracy}m)`);
          
          const location: LocationData = {
            lat: latitude,
            lng: longitude,
            address: getApproximateLocation(latitude, longitude)
          };

          setState({
            location,
            permission: 'granted',
            error: null,
            isLoading: false,
          });
        },
        (error) => {
          console.warn(`⚠️ Location attempt ${optionsIndex + 1} failed:`, error.message);
          // Try next option
          setTimeout(() => tryGetLocation(optionsIndex + 1), 1000);
        },
        options
      );
    };

    tryGetLocation();
  };

  const requestLocation = () => {
    getCurrentLocation();
  };

  useEffect(() => {
    // Immediately and aggressively request location on mount
    console.log('🚀 useLocation hook initialized - IMMEDIATELY requesting location...');
    
    // Try to get location immediately without checking permissions first
    getCurrentLocation();
    
    // Also check permissions in parallel
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        console.log(`🔐 Geolocation permission status: ${result.state}`);
        setState(prev => ({ ...prev, permission: result.state as any }));
        
        // If still no location after 3 seconds, try again
        setTimeout(() => {
          if (result.state === 'granted') {
            getCurrentLocation();
          }
        }, 3000);
      }).catch(() => {
        console.log('🔄 Permissions API not available');
      });
    }
  }, []);

  return {
    ...state,
    requestLocation,
  };
}