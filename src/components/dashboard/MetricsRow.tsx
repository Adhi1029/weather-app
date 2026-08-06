import { motion } from 'framer-motion';
import { Navigation } from 'lucide-react';

interface MetricProps {
  label: string;
  value: string | number;
  unit?: string;
  progress?: number;
  rotation?: number;
  colorClass?: string;
  delay?: number;
}

const CircularProgress = ({ progress, colorClass }: { progress: number; colorClass: string }) => {
  const circumference = 2 * Math.PI * 20;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-12 h-12 flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 48 48">
        <circle
          className="text-white/10 stroke-current"
          strokeWidth="4"
          fill="transparent"
          r="20"
          cx="24"
          cy="24"
        />
        <circle
          className={`${colorClass} stroke-current transition-all duration-1000 ease-out`}
          strokeWidth="4"
          strokeLinecap="round"
          fill="transparent"
          r="20"
          cx="24"
          cy="24"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: strokeDashoffset,
          }}
        />
      </svg>
    </div>
  );
};

export const MetricCard = ({ label, value, unit, progress, rotation, colorClass = "text-blue-400", delay = 0 }: MetricProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', damping: 20, stiffness: 100, delay }}
      whileTap={{ scale: 0.98 }}
      className="glass-panel rounded-3xl p-5 flex flex-col justify-between cursor-pointer"
    >
      <span className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-3">{label}</span>
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white/90">{value}</span>
          {unit && <span className="text-sm font-medium text-white/60">{unit}</span>}
        </div>
        {progress !== undefined && <CircularProgress progress={progress} colorClass={colorClass} />}
        {rotation !== undefined && (
          <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/5">
            <Navigation 
              className={`w-6 h-6 ${colorClass}`} 
              style={{ transform: `rotate(${rotation}deg)` }} 
            />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export const MetricsRow = ({
  humidity,
  windSpeed,
  windDir,
  uvIndex,
  aqi,
  altitude
}: {
  humidity: number;
  windSpeed: number;
  windDir: number;
  uvIndex: number;
  aqi: number;
  altitude: number;
}) => {
  // Map AQI (1-5) to colors
  const aqiColors = ['text-green-400', 'text-green-400', 'text-yellow-400', 'text-orange-400', 'text-red-400', 'text-purple-500'];
  const aqiColor = aqiColors[aqi] || aqiColors[1];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      <MetricCard 
        label="Humidity" 
        value={humidity} 
        unit="%" 
        progress={humidity} 
        colorClass="text-blue-400" 
        delay={0.1} 
      />
      <MetricCard 
        label="Wind" 
        value={windSpeed} 
        unit="km/h" 
        rotation={windDir} 
        colorClass="text-gray-300" 
        delay={0.15} 
      />
      <MetricCard 
        label="UV Index" 
        value={uvIndex} 
        progress={(uvIndex / 11) * 100} 
        colorClass="text-amber-400" 
        delay={0.2} 
      />
      <MetricCard 
        label="AQI" 
        value={aqi} 
        unit="/ 5"
        progress={(aqi / 5) * 100} 
        colorClass={aqiColor} 
        delay={0.25} 
      />
      <MetricCard 
        label="Altitude" 
        value={altitude} 
        unit="m"
        colorClass="text-indigo-400" 
        delay={0.3} 
      />
    </div>
  );
};
