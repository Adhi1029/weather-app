import { 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudLightning, 
  Snowflake, 
  CloudFog, 
  Moon,
  CloudMoon
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type WeatherState = 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy' | 'foggy' | 'clear-night' | 'cloudy-night';

export const mapWeatherCodeToState = (code: number, isDay: boolean = true): WeatherState => {
  if (code >= 200 && code < 300) return 'stormy';
  if (code >= 300 && code < 600) return 'rainy';
  if (code >= 600 && code < 700) return 'snowy';
  if (code >= 700 && code < 800) return 'foggy';
  if (code === 800) return isDay ? 'sunny' : 'clear-night';
  if (code > 800) return isDay ? 'cloudy' : 'cloudy-night';
  return isDay ? 'sunny' : 'clear-night';
};

export const WeatherIcon = ({ state, className }: { state: WeatherState; className?: string }) => {
  switch (state) {
    case 'sunny':
      return <Sun className={cn("text-yellow-400 fill-yellow-400", className)} />;
    case 'cloudy':
      return <Cloud className={cn("text-gray-300 fill-gray-300", className)} />;
    case 'rainy':
      return <CloudRain className={cn("text-blue-400", className)} />;
    case 'stormy':
      return <CloudLightning className={cn("text-indigo-400", className)} />;
    case 'snowy':
      return <Snowflake className={cn("text-white", className)} />;
    case 'foggy':
      return <CloudFog className={cn("text-gray-400", className)} />;
    case 'clear-night':
      return <Moon className={cn("text-indigo-200 fill-indigo-200", className)} />;
    case 'cloudy-night':
      return <CloudMoon className={cn("text-indigo-300", className)} />;
    default:
      return <Sun className={cn("text-yellow-400 fill-yellow-400", className)} />;
  }
};
