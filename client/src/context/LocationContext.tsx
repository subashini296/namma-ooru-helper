import React, { createContext, useContext, useState } from 'react';

interface LocationContextType {
  locationName: string;
  lat: number;
  lng: number;
  setLocation: (name: string, lat: number, lng: number) => void;
  requestCurrentLocation: () => void;
  isLocating: boolean;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const PRESET_LOCATIONS = [
  { name: 'T. Nagar, Chennai', lat: 13.0418, lng: 80.2341 },
  { name: 'Velachery, Chennai', lat: 12.9781, lng: 80.2184 },
  { name: 'Adyar, Chennai', lat: 13.0012, lng: 80.2565 },
  { name: 'Anna Nagar, Chennai', lat: 13.0850, lng: 80.2101 },
  { name: 'Mylapore, Chennai', lat: 13.0339, lng: 80.2676 },
  { name: 'Porur, Chennai', lat: 13.0382, lng: 80.1565 },
  { name: 'Indiranagar, Bengaluru', lat: 12.9784, lng: 77.6408 },
];

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locationName, setLocationName] = useState('T. Nagar, Chennai');
  const [lat, setLat] = useState(13.0418);
  const [lng, setLng] = useState(80.2341);
  const [isLocating, setIsLocating] = useState(false);

  const setLocation = (name: string, newLat: number, newLng: number) => {
    setLocationName(name);
    setLat(newLat);
    setLng(newLng);
  };

  const requestCurrentLocation = () => {
    if ('geolocation' in navigator) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(position.coords.latitude);
          setLng(position.coords.longitude);
          setLocationName('Your Live Location');
          setIsLocating(false);
        },
        (error) => {
          console.error('Geolocation error:', error);
          setIsLocating(false);
          alert('Could not access current location. Falling back to default T. Nagar.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  return (
    <LocationContext.Provider
      value={{ locationName, lat, lng, setLocation, requestCurrentLocation, isLocating }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
