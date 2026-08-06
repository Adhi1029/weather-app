import { Topography } from '@/components/ui/Topography';
import { CurrentConditionsCard } from '@/components/dashboard/CurrentConditionsCard';
import { HourlyForecast } from '@/components/dashboard/HourlyForecast';
import { DailyForecast } from '@/components/dashboard/DailyForecast';
import { SearchBar } from '@/components/dashboard/SearchBar';
import { UnitToggle } from '@/components/dashboard/UnitToggle';
import { useWeather } from '@/hooks/useWeather';
import { Loader2, Droplets, Eye, Gauge, Mountain } from 'lucide-react';

import {
  AQICard,
  WindCompassCard,
  SunMoonCard,
  StandardMetricCard,
  FeelsLikeCard
} from '@/components/dashboard/AdvancedMetrics';
import { MapCard } from '@/components/dashboard/MapCard';

const getColorsForTemperature = (tempC: number) => {
  if (tempC <= 0) {
    return { lowColor: '#8E9EAB', midColor: '#eef2f3', highColor: '#FFFFFF' };
  } else if (tempC <= 10) {
    return { lowColor: '#0A84FF', midColor: '#5AC8FA', highColor: '#E0F8FF' };
  } else if (tempC <= 20) {
    return { lowColor: '#34C759', midColor: '#30D158', highColor: '#E0F8FF' };
  } else if (tempC <= 30) {
    return { lowColor: '#FF9500', midColor: '#FFCC00', highColor: '#FFE5B4' };
  } else {
    return { lowColor: '#FF3B30', midColor: '#FF9500', highColor: '#FFD1B3' };
  }
};

function App() {
  const { data, loading, error, handleLocationSelect, searchLocations, unit, toggleUnit } = useWeather();
  
  const bgColors = data ? getColorsForTemperature(data.current.tempC) : { lowColor: '#0A84FF', midColor: '#FFB81C', highColor: '#FF9500' };

  return (
    <div className="relative min-h-screen w-full bg-black text-white selection:bg-white/20 overflow-x-hidden">
      {/* Background Layer */}
      <div className="fixed inset-0 z-0 transition-colors duration-1000 ease-in-out">
        <Topography 
          colorMode="alternating" 
          lowColor={bgColors.lowColor} 
          midColor={bgColors.midColor} 
          highColor={bgColors.highColor}
          speed={0.2}
          morphAmount={2.5}
          glow={0.3}
          opacity={0.8}
        />
        {/* Vignette/Overlay to ensure readability */}
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
      </div>

      {/* Main Content Layer */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-4 py-8 md:py-12 min-h-screen flex flex-col">
        
        {/* Header (Search & Toggle) */}
        <div className="flex items-start justify-between gap-4 mb-6 relative z-50 max-w-md mx-auto w-full">
          <div className="flex-1">
            <SearchBar onSearch={handleLocationSelect} searchLocations={searchLocations} />
          </div>
          <div className="pt-2">
            <UnitToggle unit={unit} onToggle={toggleUnit} />
          </div>
        </div>

        {error && (
          <div className="w-full max-w-md mx-auto mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-center text-sm font-medium">
            {error}
          </div>
        )}

        {loading && !data && (
          <div className="flex-1 flex flex-col items-center justify-center">
            <Loader2 className="w-12 h-12 text-white/50 animate-spin mb-4" />
            <p className="text-white/60 font-medium">Gathering meteorological data...</p>
          </div>
        )}

        {data && (
          <div className="flex-1 flex flex-col xl:flex-row gap-6 md:gap-8">
            
            {/* Left Column (Primary & Metrics Grid) */}
            <div className="flex-1 flex flex-col gap-6 md:gap-8">
              
              {/* Top Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                <CurrentConditionsCard {...data.current} />
                <MapCard 
                  lat={data.current.lat}
                  lon={data.current.lon}
                  className="hidden md:block h-full min-h-[300px]"
                />
              </div>
              
              <HourlyForecast data={data.hourly} />

              {/* Advanced Metrics Grid (Apple Weather style) */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                <WindCompassCard 
                  speed={data.current.windSpeed} 
                  direction={data.current.windDir} 
                  unit={unit} 
                  delay={0.1}
                />
                
                <FeelsLikeCard 
                  actual={data.current.temperature} 
                  feelsLike={data.current.feelsLike} 
                  delay={0.15} 
                />
                
                <AQICard 
                  aqi={data.current.aqi} 
                  delay={0.2} 
                />
                
                <SunMoonCard 
                  sunrise={data.current.sunrise} 
                  sunset={data.current.sunset} 
                  moonPhase={data.current.moonPhase} 
                  delay={0.25} 
                />

                <StandardMetricCard 
                  icon={Droplets} title="Humidity" value={data.current.humidity} unit="%" 
                  description={`The dew point is ${data.current.dewPoint}° right now.`} delay={0.3} 
                />
                
                <StandardMetricCard 
                  icon={Eye} title="Visibility" value={data.current.visibility} unit={unit === 'imperial' ? 'mi' : 'km'} 
                  description="Perfectly clear view." delay={0.35} 
                />
                
                <StandardMetricCard 
                  icon={Gauge} title="Pressure" value={data.current.pressure} unit="hPa" 
                  delay={0.4} 
                />
                
                <StandardMetricCard 
                  icon={Mountain} title="Altitude" value={data.current.altitude} unit={unit === 'imperial' ? 'ft' : 'm'} 
                  description="Above sea level." delay={0.45} 
                />
              </div>

            </div>

            {/* Right Column (Secondary / Daily) */}
            <div className="w-full xl:w-[400px] flex-shrink-0">
              <DailyForecast data={data.daily} />
            </div>
            
          </div>
        )}
        
      </main>
    </div>
  );
}

export default App;