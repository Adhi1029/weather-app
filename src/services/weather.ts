const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0';

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface LocationInfo {
  name: string;
  state?: string;
  country: string;
  lat: number;
  lon: number;
}

export const fetchWeatherByCoords = async ({ lat, lon }: Coordinates) => {
  const [current, forecast, airPollution, reverseGeo] = await Promise.all([
    fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`).then(r => r.json()),
    fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`).then(r => r.json()),
    fetch(`${BASE_URL}/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`).then(r => r.json()),
    fetch(`${GEO_URL}/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${API_KEY}`).then(r => r.json())
  ]);

  if (current.cod !== 200) throw new Error(current.message);

  return {
    current,
    forecast,
    airPollution,
    location: reverseGeo[0]
  };
};

export const searchLocations = async (query: string): Promise<LocationInfo[]> => {
  if (!query) return [];
  const res = await fetch(`${GEO_URL}/direct?q=${query}&limit=5&appid=${API_KEY}`);
  return res.json();
};

export const searchByZip = async (zipCode: string): Promise<LocationInfo | null> => {
  try {
    const res = await fetch(`${GEO_URL}/zip?zip=${zipCode}&appid=${API_KEY}`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
};
