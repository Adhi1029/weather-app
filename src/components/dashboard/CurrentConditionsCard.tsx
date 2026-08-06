import { motion } from 'framer-motion';
import { WeatherIcon, type WeatherState } from '@/lib/utils';

interface CurrentConditionsProps {
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  condition: string;
  state: WeatherState;
  location: string;
}

export const CurrentConditionsCard = ({
  temperature,
  feelsLike,
  tempMin,
  tempMax,
  condition,
  state,
  location
}: CurrentConditionsProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', damping: 20, stiffness: 100 }}
      className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col justify-between relative overflow-hidden"
    >
      <div className="absolute top-6 right-6 md:top-8 md:right-8">
        <WeatherIcon state={state} className="w-16 h-16 md:w-24 md:h-24 drop-shadow-lg" />
      </div>

      <div className="flex flex-col flex-1">
        <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-white/90 mb-1">{location}</h2>
        <div className="text-sm md:text-base font-medium text-white/60 capitalize flex items-center gap-2">
          {condition}
          <span className="w-1 h-1 rounded-full bg-white/40" />
          H: {tempMax}° L: {tempMin}°
        </div>
        
        <div className="mt-auto pt-8 flex items-baseline">
          <span className="text-7xl md:text-9xl font-bold tracking-tighter leading-none">{temperature}°</span>
        </div>
        <p className="text-sm md:text-base text-white/60 font-medium mt-2">
          Feels like {feelsLike}°
        </p>
      </div>
    </motion.div>
  );
};
