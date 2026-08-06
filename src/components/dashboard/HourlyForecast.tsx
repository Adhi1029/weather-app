import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { WeatherIcon, type WeatherState } from '@/lib/utils';
import { Droplets } from 'lucide-react';

export interface HourlyData {
  time: string;
  temp: number;
  state: WeatherState;
  pop: number; // probability of precipitation
}

export const HourlyForecast = ({ data }: { data: HourlyData[] }) => {
  const [selected, setSelected] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logic could be added here, but omitted for brevity 
  // as standard CSS scroll-snap handles the layout gracefully.
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', damping: 20, stiffness: 100, delay: 0.3 }}
      className="glass-panel rounded-3xl p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-white/50">Hourly Forecast</h3>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex overflow-x-auto pb-4 -mx-2 px-2 scroll-smooth snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {data.map((item, i) => {
          const isSelected = selected === i;
          
          return (
            <motion.div
              key={i}
              className="flex-shrink-0 w-20 flex flex-col items-center justify-between snap-center cursor-pointer"
              onClick={() => setSelected(isSelected ? null : i)}
              animate={{ 
                scale: isSelected ? 1.05 : 1,
                opacity: selected !== null && !isSelected ? 0.6 : 1 
              }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="text-sm font-medium text-white/80 mb-3">{item.time}</span>
              <WeatherIcon state={item.state} className="w-8 h-8 mb-3" />
              <span className="text-lg font-bold text-white mb-2">{item.temp}°</span>
              
              {item.pop > 0 && (
                <div className="flex items-center text-blue-300 text-xs font-semibold">
                  <Droplets className="w-3 h-3 mr-1" />
                  {item.pop}%
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
