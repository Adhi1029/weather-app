import { motion } from 'framer-motion';
import { Navigation, Sun, Thermometer, Wind } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface BaseCardProps {
  delay?: number;
  className?: string;
  children: React.ReactNode;
}

const Card = ({ delay = 0, className, children }: BaseCardProps) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ type: 'spring', damping: 20, stiffness: 100, delay }}
    className={cn("glass-panel rounded-3xl p-4 md:p-5 flex flex-col justify-between h-full aspect-square md:aspect-auto", className)}
  >
    {children}
  </motion.div>
);

const CardHeader = ({ icon: Icon, title }: { icon: React.ElementType, title: string }) => (
  <div className="flex items-center gap-1.5 text-white/50 mb-3 md:mb-4">
    <Icon className="w-4 h-4" />
    <span className="text-[11px] font-semibold uppercase tracking-wider">{title}</span>
  </div>
);

// ---------------------------------------------------------
// Specialized Cards
// ---------------------------------------------------------

export const AQICard = ({ aqi, delay = 0 }: { aqi: number, delay?: number }) => {
  const levels = ['Unknown', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
  const textColors = ['text-gray-400', 'text-green-400', 'text-yellow-400', 'text-orange-400', 'text-red-400', 'text-purple-500'];
  
  const level = levels[aqi] || levels[0];
  const textColor = textColors[aqi] || textColors[0];
  const markerPos = Math.min(Math.max((aqi / 5) * 100, 5), 95);

  return (
    <Card delay={delay}>
      <CardHeader icon={Wind} title="Air Quality" />
      <div className="flex flex-col h-full justify-between">
        <div className="flex flex-col mb-4">
          <span className="text-3xl md:text-4xl font-bold">{aqi}</span>
          <span className={`text-base md:text-lg font-semibold ${textColor}`}>{level}</span>
        </div>
        
        <div className="relative w-full h-1.5 rounded-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-500 mt-auto">
          <div 
            className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white ring-2 ring-black/20"
            style={{ left: `${markerPos}%`, transform: `translate(-50%, -50%)` }}
          />
        </div>
      </div>
    </Card>
  );
};

export const WindCompassCard = ({ speed, direction, unit, delay = 0 }: { speed: number, direction: number, unit: string, delay?: number }) => {
  return (
    <Card delay={delay}>
      <CardHeader icon={Navigation} title="Wind" />
      <div className="relative flex-1 flex items-center justify-center">
        {/* Compass Ring */}
        <div className="absolute inset-0 m-auto w-24 h-24 md:w-28 md:h-28 rounded-full border border-white/10 flex items-center justify-center">
          <span className="absolute top-1 text-[10px] text-white/50 font-bold">N</span>
          <span className="absolute right-1 text-[10px] text-white/50 font-bold">E</span>
          <span className="absolute bottom-1 text-[10px] text-white/50 font-bold">S</span>
          <span className="absolute left-1 text-[10px] text-white/50 font-bold">W</span>
          
          <div className="flex flex-col items-center justify-center text-center">
            <span className="text-xl md:text-2xl font-bold leading-none">{speed}</span>
            <span className="text-[10px] text-white/50 font-semibold uppercase">{unit === 'imperial' ? 'mph' : 'km/h'}</span>
          </div>
        </div>
        
        {/* Needle */}
        <div 
          className="absolute inset-0 m-auto w-24 h-24 md:w-28 md:h-28 transition-transform duration-1000 ease-out"
          style={{ transform: `rotate(${direction}deg)` }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-2 h-2 rounded-full bg-white ring-2 ring-white/20 shadow-glow" />
        </div>
      </div>
    </Card>
  );
};

export const SunMoonCard = ({ sunrise, sunset, moonPhase, delay = 0 }: { sunrise: string, sunset: string, moonPhase: string, delay?: number }) => {
  return (
    <Card delay={delay}>
      <CardHeader icon={Sun} title="Sun & Moon" />
      <div className="flex flex-col h-full justify-between">
        {/* Pseudo Sine Wave */}
        <div className="relative w-full h-16 md:h-20 border-b border-white/10 mb-4 overflow-hidden">
          <div className="absolute bottom-0 left-0 w-full h-24 md:h-32 border border-white/20 rounded-[100%] border-b-0 border-l-0 border-r-0 border-t-2 border-t-amber-400 opacity-60" />
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-amber-400 rounded-full shadow-[0_0_15px_rgba(251,191,36,0.6)]" />
        </div>
        
        <div className="flex justify-between items-end">
          <div className="flex flex-col">
            <span className="text-xs text-white/50 font-medium">Sunrise</span>
            <span className="text-sm md:text-base font-semibold">{sunrise}</span>
          </div>
          <div className="flex flex-col text-right">
            <span className="text-xs text-white/50 font-medium">Sunset</span>
            <span className="text-sm md:text-base font-semibold">{sunset}</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-white/5 flex justify-between items-center">
          <span className="text-xs text-white/50 font-medium">Phase</span>
          <span className="text-xs font-semibold">{moonPhase}</span>
        </div>
      </div>
    </Card>
  );
};

export const StandardMetricCard = ({ 
  icon, 
  title, 
  value, 
  unit, 
  description,
  delay = 0 
}: { 
  icon: React.ElementType, 
  title: string, 
  value: string | number, 
  unit: string, 
  description?: string,
  delay?: number 
}) => {
  return (
    <Card delay={delay}>
      <CardHeader icon={icon} title={title} />
      <div className="flex flex-col h-full justify-between">
        <div className="flex items-baseline gap-1 mt-1">
          <span className="text-3xl md:text-4xl font-bold">{value}</span>
          <span className="text-base md:text-lg font-medium text-white/60">{unit}</span>
        </div>
        {description && (
          <span className="text-xs md:text-sm font-medium text-white/60 mt-auto">{description}</span>
        )}
      </div>
    </Card>
  );
};

export const FeelsLikeCard = ({ actual, feelsLike, delay = 0 }: { actual: number, feelsLike: number, delay?: number }) => {
  let desc = "Similar to the actual temperature.";
  if (feelsLike > actual + 2) desc = "Humidity is making it feel warmer.";
  else if (feelsLike < actual - 2) desc = "Wind is making it feel cooler.";

  return (
    <StandardMetricCard 
      icon={Thermometer} 
      title="Feels Like" 
      value={feelsLike} 
      unit="°" 
      description={desc} 
      delay={delay} 
    />
  );
};
