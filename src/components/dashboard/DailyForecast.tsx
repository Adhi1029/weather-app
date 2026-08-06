import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WeatherIcon, type WeatherState } from '@/lib/utils';
import { Sunrise, Sunset, Wind, Sun } from 'lucide-react';

export interface DailyData {
  day: string;
  state: WeatherState;
  minTemp: number;
  maxTemp: number;
  pop: number;
  sunrise: string;
  sunset: string;
  windDir: string;
  uv: number;
}

const DualValueBar = ({ min, max, globalMin, globalMax }: { min: number, max: number, globalMin: number, globalMax: number }) => {
  const range = globalMax - globalMin;
  const left = ((min - globalMin) / range) * 100;
  const width = ((max - min) / range) * 100;
  
  return (
    <div className="flex-1 h-1.5 bg-white/10 rounded-full mx-3 relative overflow-hidden">
      <div 
        className="absolute h-full rounded-full bg-gradient-to-r from-blue-400 to-amber-400"
        style={{ left: `${left}%`, width: `${width}%` }}
      />
    </div>
  );
};

export const DailyForecast = ({ data }: { data: DailyData[] }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  
  const globalMin = Math.min(...data.map(d => d.minTemp));
  const globalMax = Math.max(...data.map(d => d.maxTemp));

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', damping: 20, stiffness: 100, delay: 0.4 }}
      className="glass-panel rounded-3xl p-6"
    >
      <h3 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-6">10-Day Forecast</h3>
      
      <div className="flex flex-col gap-4">
        {data.map((item, i) => (
          <div key={i} className="flex flex-col">
            <div 
              className="flex items-center justify-between cursor-pointer group"
              onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
            >
              <div className="w-16 flex flex-col">
                <span className="text-base font-semibold text-white/90">{item.day}</span>
                {item.pop > 0 && (
                  <span className="text-[10px] font-medium text-blue-300">{item.pop}% rain</span>
                )}
              </div>
              
              <div className="w-8 flex justify-center">
                <WeatherIcon state={item.state} className="w-6 h-6 transition-transform group-hover:scale-110" />
              </div>
              
              <div className="flex-1 flex items-center justify-end">
                <span className="text-sm font-medium text-white/60 w-8 text-right">{item.minTemp}°</span>
                <DualValueBar min={item.minTemp} max={item.maxTemp} globalMin={globalMin} globalMax={globalMax} />
                <span className="text-sm font-bold text-white w-8">{item.maxTemp}°</span>
              </div>
            </div>
            
            <AnimatePresence>
              {expandedIndex === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-4 gap-2 pt-4 pb-2 mt-2 border-t border-white/5">
                    <div className="flex flex-col items-center">
                      <Sunrise className="w-4 h-4 text-amber-300 mb-1" />
                      <span className="text-xs text-white/60">{item.sunrise}</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <Sunset className="w-4 h-4 text-orange-400 mb-1" />
                      <span className="text-xs text-white/60">{item.sunset}</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <Wind className="w-4 h-4 text-gray-300 mb-1" />
                      <span className="text-xs text-white/60">{item.windDir}</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <Sun className="w-4 h-4 text-amber-400 mb-1" />
                      <span className="text-xs text-white/60">UV {item.uv}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
