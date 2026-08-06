import { motion } from 'framer-motion';
import { Map } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const MapCard = ({ lat, lon, delay = 0, className }: { lat: number, lon: number, delay?: number, className?: string }) => {
  // Using OpenStreetMap embedded iframe as a simple map placeholder
  // In a real production app, you'd use Leaflet, Mapbox, or a specific Radar tile layer.
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', damping: 20, stiffness: 100, delay }}
      className={cn("glass-panel rounded-3xl overflow-hidden relative group cursor-pointer", className)}
    >
      <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 text-white bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full">
        <Map className="w-4 h-4" />
        <span className="text-[11px] font-semibold uppercase tracking-wider">Radar / Map</span>
      </div>
      
      <iframe 
        width="100%" 
        height="100%" 
        frameBorder="0" 
        scrolling="no" 
        marginHeight={0} 
        marginWidth={0} 
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${lon-0.5}%2C${lat-0.5}%2C${lon+0.5}%2C${lat+0.5}&layer=mapnik&marker=${lat}%2C${lon}`} 
        className="w-full h-full min-h-[250px] object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
      />
    </motion.div>
  );
};
