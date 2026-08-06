import { type Unit } from '@/hooks/useWeather';
import { motion } from 'framer-motion';

interface UnitToggleProps {
  unit: Unit;
  onToggle: () => void;
}

export const UnitToggle = ({ unit, onToggle }: UnitToggleProps) => {
  return (
    <div 
      className="flex items-center glass-panel-heavy rounded-full p-1 cursor-pointer w-16 h-8 relative"
      onClick={onToggle}
    >
      <motion.div 
        className="absolute top-1 left-1 bottom-1 w-6 rounded-full bg-white/20 shadow-sm"
        animate={{ x: unit === 'metric' ? 0 : 32 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      />
      <div className="flex-1 text-center z-10 text-xs font-bold select-none text-white transition-opacity duration-200">
        <span className={unit === 'metric' ? 'opacity-100' : 'opacity-50'}>°C</span>
      </div>
      <div className="flex-1 text-center z-10 text-xs font-bold select-none text-white transition-opacity duration-200">
        <span className={unit === 'imperial' ? 'opacity-100' : 'opacity-50'}>°F</span>
      </div>
    </div>
  );
};
