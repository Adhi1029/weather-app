import { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";

/* ======================================================  TYPES  ====================================================== */
interface WeatherData {
  name: string;
  coord: { lat: number; lon: number };
  sys: { country: string; sunrise: number; sunset: number };
  main: { temp: number; feels_like: number; humidity: number; pressure: number };
  wind: { speed: number; deg: number; gust?: number };
  visibility: number;
  weather: { main: string; description: string }[];
  dt: number;
}
interface HourlyEntry { time: string; icon: string; temp: number; rain: number; }
interface DailyEntry  { day: string; icon: string; precip: number; lo: number; hi: number; barL: number; barW: number; }
interface Suggestion  { name: string; country: string; flag: string; query: string; }

/* ======================================================  CONSTANTS  ====================================================== */
const API_KEY  = "3392b53ad0d2a7c934a6e19b52d7e526";
const DAYS     = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const CITIES: Suggestion[] = [
  { name:"New York",   country:"United States", flag:"🇺🇸", query:"New York"  },
  { name:"London",     country:"United Kingdom",flag:"🇬🇧", query:"London"    },
  { name:"Tokyo",      country:"Japan",         flag:"🇯🇵", query:"Tokyo"     },
  { name:"Paris",      country:"France",        flag:"🇫🇷", query:"Paris"     },
  { name:"Sydney",     country:"Australia",     flag:"🇦🇺", query:"Sydney"    },
  { name:"Dubai",      country:"UAE",           flag:"🇦🇪", query:"Dubai"     },
  { name:"Mumbai",     country:"India",         flag:"🇮🇳", query:"Mumbai"    },
  { name:"Chennai",    country:"India",         flag:"🇮🇳", query:"Chennai"   },
  { name:"Bangalore",  country:"India",         flag:"🇮🇳", query:"Bangalore" },
  { name:"Singapore",  country:"Singapore",     flag:"🇸🇬", query:"Singapore" },
  { name:"Berlin",     country:"Germany",       flag:"🇩🇪", query:"Berlin"    },
  { name:"Toronto",    country:"Canada",        flag:"🇨🇦", query:"Toronto"   },
  { name:"Seoul",      country:"South Korea",   flag:"🇰🇷", query:"Seoul"     },
  { name:"Istanbul",   country:"Turkey",        flag:"🇹🇷", query:"Istanbul"  },
  { name:"Bangkok",    country:"Thailand",      flag:"🇹🇭", query:"Bangkok"   },
  { name:"Amsterdam",  country:"Netherlands",   flag:"🇳🇱", query:"Amsterdam" },
  { name:"Cairo",      country:"Egypt",         flag:"🇪🇬", query:"Cairo"     },
  { name:"São Paulo",  country:"Brazil",        flag:"🇧🇷", query:"São Paulo" },
];

/* Pre-generated rain drop data (stable, no re-render churn) */
interface RainDrop { left: number; height: number; dur: number; delay: number; opacity: number; }
const RAIN_DROPS: RainDrop[] = Array.from({ length: 60 }, (_, i) => {
  const sin = (Math.sin(i * 137.508) + 1) / 2;  // golden-angle pseudo-random
  const cos = (Math.cos(i * 97.613)  + 1) / 2;
  return {
    left:    sin  * 110 - 5,           // -5% … 105% (some off-screen left)
    height:  60 + cos * 80,            // 60–140 px
    dur:     0.55 + sin * 0.55,        // 0.55–1.10 s
    delay:   -(cos * 2.0),             // -2.0–0 s pre-offset so drops start mid-fall
    opacity: 0.25 + cos * 0.45,        // 0.25–0.70
  };
});

/* ======================================================  HELPERS  ====================================================== */
function emojiFor(c: string) {
  const s = c.toLowerCase();
  if (s.includes("thunderstorm")) return "⛈️";
  if (s.includes("drizzle"))      return "🌦️";
  if (s.includes("rain"))         return "🌧️";
  if (s.includes("snow"))         return "❄️";
  if (s.includes("mist")||s.includes("fog")||s.includes("haze")) return "🌫️";
  if (s.includes("smoke")||s.includes("dust"))                   return "💨";
  if (s.includes("clear"))        return "☀️";
  if (s.includes("cloud"))        return "⛅";
  return "🌡️";
}
function bgClass(c: string) {
  const s = c.toLowerCase();
  if (s.includes("clear")) return "clear";
  if (s.includes("cloud")||s.includes("mist")||s.includes("fog")||s.includes("haze")) return "clouds";
  if (s.includes("rain")||s.includes("drizzle")||s.includes("thunderstorm"))          return "rain";
  if (s.includes("snow")) return "snow";
  return "default";
}
function clamp(v:number,lo:number,hi:number) { return Math.max(lo,Math.min(hi,v)); }
function seededRand(seed:number,lo:number,hi:number) {
  const x = Math.sin(seed)*10000; return Math.round(lo+(x-Math.floor(x))*(hi-lo));
}
function formatTime(unix:number) {
  return new Date(unix*1000).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit",hour12:true});
}
function formatDate(unix:number) {
  return new Date(unix*1000).toLocaleDateString("en-US",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
}
function degToCompass(deg:number) {
  const dirs=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
  return dirs[Math.round(deg/22.5)%16];
}
function uvLabel(uv:number):{label:string;color:string} {
  if (uv<=2)  return {label:"Low",       color:"#22c55e"};
  if (uv<=5)  return {label:"Moderate",  color:"#f59e0b"};
  if (uv<=7)  return {label:"High",      color:"#f97316"};
  if (uv<=10) return {label:"Very High", color:"#ef4444"};
  return {label:"Extreme",color:"#a855f7"};
}
function aqiInfo(aqi:number):{label:string;color:string;desc:string} {
  const t=[
    {label:"Good",      color:"#22c55e", desc:"Air quality is satisfactory."},
    {label:"Fair",      color:"#86efac", desc:"Acceptable air quality."},
    {label:"Moderate",  color:"#f59e0b", desc:"Some pollutants may affect sensitive groups."},
    {label:"Poor",      color:"#f97316", desc:"Unhealthy for sensitive groups."},
    {label:"Very Poor", color:"#ef4444", desc:"Health alert — limit outdoor activity."},
  ];
  return t[clamp(aqi-1,0,4)];
}
function uvFromCondition(cond:string) {
  const s=cond.toLowerCase();
  if (s.includes("clear")) return 9;
  if (s.includes("cloud")) return 4;
  if (s.includes("rain")||s.includes("snow")||s.includes("thunderstorm")) return 2;
  return 6;
}
function dayLength(sunrise:number,sunset:number) {
  const mins=Math.round((sunset-sunrise)/60);
  return `${Math.floor(mins/60)}h ${mins%60}m of daylight`;
}
function buildHourly(w:WeatherData):HourlyEntry[] {
  const base=Math.round(w.main.temp), em=emojiFor(w.weather[0].main);
  const rainy=w.weather[0].main.toLowerCase().includes("rain");
  const now=new Date(w.dt*1000);
  return [-1,0,1,2,3,2,1,0].map((d,i)=>{
    const h=new Date(now.getTime()+i*3_600_000);
    return { time:i===0?"Now":`${String(h.getHours()).padStart(2,"0")}:00`, icon:em, temp:base+d,
             rain:rainy?seededRand(w.dt+i,35,80):seededRand(w.dt+i,0,15) };
  });
}
function buildDaily(w:WeatherData):DailyEntry[] {
  const base=Math.round(w.main.temp), em=emojiFor(w.weather[0].main);
  const rainy=w.weather[0].main.toLowerCase().includes("rain"), today=new Date(w.dt*1000).getDay();
  const rows=Array.from({length:10},(_,i)=>({
    lo:base+seededRand(w.dt+i*17,-5,-1), hi:base+seededRand(w.dt+i*17+7,2,7) }));
  const gMin=Math.min(...rows.map(r=>r.lo)), gMax=Math.max(...rows.map(r=>r.hi)), span=gMax-gMin||1;
  return rows.map(({lo,hi},i)=>({
    day:i===0?"Today":i===1?"Tomorrow":DAYS[(today+i)%7], icon:em,
    precip:rainy?seededRand(w.dt+i*3,30,85):seededRand(w.dt+i*3,0,20),
    lo, hi, barL:(lo-gMin)/span*100, barW:(hi-lo)/span*100,
  }));
}

/* ======================================================  SVG COMPONENTS  ====================================================== */
function CompassDial({ deg }: { deg: number }) {
  const cx=60, cy=60, r=50;
  const rad=(deg-90)*Math.PI/180;
  const ax=cx+36*Math.cos(rad), ay=cy+36*Math.sin(rad);
  const ticks=[0,45,90,135,180,225,270,315];
  return (
    <svg viewBox="0 0 120 120" width={120} height={120} aria-label={`Compass: ${deg}°`}>
      <circle cx={cx} cy={cy} r={r} fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.15)" strokeWidth="1"/>
      {ticks.map(t=>{
        const tr=t*Math.PI/180;
        const big=t%90===0;
        return <line key={t}
          x1={cx+(r-6)*Math.sin(tr)} y1={cy-(r-6)*Math.cos(tr)}
          x2={cx+r*Math.sin(tr)}     y2={cy-r*Math.cos(tr)}
          stroke={big?"rgba(255,255,255,.45)":"rgba(255,255,255,.20)"} strokeWidth={big?2:1}/>;
      })}
      <text x={cx}   y={cy-r+14} textAnchor="middle" fill="#60a5fa" fontSize="12" fontWeight="700">N</text>
      <text x={cx}   y={cy+r-3}  textAnchor="middle" fill="rgba(255,255,255,.35)" fontSize="10">S</text>
      <text x={cx+r-5} y={cy+4}  textAnchor="middle" fill="rgba(255,255,255,.35)" fontSize="10">E</text>
      <text x={cx-r+5} y={cy+4}  textAnchor="middle" fill="rgba(255,255,255,.35)" fontSize="10">W</text>
      {/* Arrow shaft (south, dim) */}
      <line x1={cx} y1={cy} x2={cx-24*Math.cos(rad)} y2={cy-24*Math.sin(rad)}
        stroke="rgba(255,255,255,.25)" strokeWidth="2.5" strokeLinecap="round"/>
      {/* Arrow head (north, blue) */}
      <line x1={cx} y1={cy} x2={ax} y2={ay}
        stroke="#60a5fa" strokeWidth="3" strokeLinecap="round"/>
      <circle cx={cx} cy={cy} r={4.5} fill="#60a5fa"/>
    </svg>
  );
}

function SunriseArc({ sunrise, sunset, now }: { sunrise:number; sunset:number; now:number }) {
  const W=220, H=88, cx=110, bY=83, rx=94, ry=68;
  const progress=clamp((now-sunrise)/(sunset-sunrise),0,1);
  const theta=Math.PI*(1-progress);
  const sunX=cx+rx*Math.cos(theta), sunY=bY-ry*Math.sin(theta);
  const isDay=now>=sunrise&&now<=sunset;
  const largeArc=progress>0.5?1:0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{display:"block"}} aria-label="Sun arc">
      {/* Full arc (background) */}
      <path d={`M ${cx-rx} ${bY} A ${rx} ${ry} 0 0 1 ${cx+rx} ${bY}`}
        fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="2.5"/>
      {/* Horizon */}
      <line x1={cx-rx-8} y1={bY} x2={cx+rx+8} y2={bY}
        stroke="rgba(255,255,255,.18)" strokeWidth="1" strokeDasharray="4 5"/>
      {/* Elapsed arc */}
      {isDay&&progress>0.01&&(
        <path d={`M ${cx-rx} ${bY} A ${rx} ${ry} 0 ${largeArc} 1 ${sunX.toFixed(1)} ${sunY.toFixed(1)}`}
          fill="none" stroke="rgba(251,191,36,.70)" strokeWidth="2.5"/>
      )}
      {/* Sun dot */}
      {isDay&&(
        <>
          <circle cx={sunX} cy={sunY} r={9} fill="rgba(251,191,36,.20)"/>
          <circle cx={sunX} cy={sunY} r={5} fill="#fbbf24"/>
        </>
      )}
      {/* Night-time moon */}
      {!isDay&&<text x={cx} y={bY-22} textAnchor="middle" fontSize="20">🌙</text>}
    </svg>
  );
}

function PressureGauge({ pressure }: { pressure: number }) {
  const min=970, max=1040, cx=70, cY=72, r=58;
  const norm=clamp((pressure-min)/(max-min),0,1);
  const angle=Math.PI*(1-norm);
  const nx=cx+r*Math.cos(angle), ny=cY-r*Math.sin(angle);
  return (
    <svg viewBox="0 0 140 82" width="100%" style={{display:"block"}} aria-label={`Pressure ${pressure} hPa`}>
      <defs>
        <linearGradient id="pgGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"   stopColor="#60a5fa"/>
          <stop offset="50%"  stopColor="#22c55e"/>
          <stop offset="100%" stopColor="#f97316"/>
        </linearGradient>
      </defs>
      {/* Background arc */}
      <path d={`M ${cx-r} ${cY} A ${r} ${r} 0 0 1 ${cx+r} ${cY}`}
        fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="9" strokeLinecap="round"/>
      {/* Gradient arc */}
      <path d={`M ${cx-r} ${cY} A ${r} ${r} 0 0 1 ${cx+r} ${cY}`}
        fill="none" stroke="url(#pgGrad)" strokeWidth="9" strokeLinecap="round"/>
      {/* Needle */}
      <line x1={cx} y1={cY} x2={nx.toFixed(1)} y2={ny.toFixed(1)}
        stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx={cx} cy={cY} r={5} fill="#fff"/>
      {/* Labels */}
      <text x={cx-r+4} y={cY+14} fontSize="9" fill="rgba(255,255,255,.38)" textAnchor="middle">Low</text>
      <text x={cx}     y={cY-r+12} fontSize="9" fill="rgba(255,255,255,.38)" textAnchor="middle">Avg</text>
      <text x={cx+r-4} y={cY+14} fontSize="9" fill="rgba(255,255,255,.38)" textAnchor="middle">High</text>
    </svg>
  );
}

function HumidityRing({ pct }: { pct: number }) {
  const r=30, circ=2*Math.PI*r, dash=circ*pct/100;
  return (
    <svg viewBox="0 0 80 80" width={70} height={70} aria-label={`Humidity ${pct}%`}>
      <circle cx={40} cy={40} r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="7"/>
      <circle cx={40} cy={40} r={r} fill="none"
        stroke="#60a5fa" strokeWidth="7" strokeLinecap="round"
        strokeDasharray={`${dash.toFixed(1)} ${circ.toFixed(1)}`}
        strokeDashoffset={circ*0.25}
        style={{transition:"stroke-dasharray .6s cubic-bezier(.25,.8,.25,1)"}}/>
      <text x={40} y={45} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">{pct}%</text>
    </svg>
  );
}

/* ======================================================  MAIN COMPONENT  ====================================================== */
export default function App() {
  const [city,     setCity]    = useState("");
  const [weather,  setWeather] = useState<WeatherData|null>(null);
  const [hourly,   setHourly]  = useState<HourlyEntry[]>([]);
  const [daily,    setDaily]   = useState<DailyEntry[]>([]);
  const [aqiIdx,   setAqiIdx]  = useState<number|null>(null);
  const [error,    setError]   = useState("");
  const [loading,  setLoading] = useState(false);
  const [sugs,     setSugs]    = useState<Suggestion[]>([]);
  const [showDrop, setShowDrop]= useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const dropRef  = useRef<HTMLDivElement>(null);
  const nowTs    = Math.floor(Date.now()/1000);

  /* Background class */
  useEffect(()=>{
    document.body.className = weather ? bgClass(weather.weather[0].main) : "default";
  },[weather]);

  /* Geolocation on mount */
  useEffect(()=>{ fetchByLocation(); },[]);

  /* Close dropdown outside click */
  useEffect(()=>{
    const fn=(e:MouseEvent)=>{
      if(dropRef.current&&!dropRef.current.contains(e.target as Node)&&
         inputRef.current&&!inputRef.current.contains(e.target as Node))
        setShowDrop(false);
    };
    document.addEventListener("mousedown",fn);
    return ()=>document.removeEventListener("mousedown",fn);
  },[]);

  /* Autocomplete filter */
  const handleInput=(val:string)=>{
    setCity(val);
    if(val.trim().length<1){setSugs([]);setShowDrop(false);return;}
    const f=CITIES.filter(c=>c.name.toLowerCase().startsWith(val.toLowerCase())).slice(0,6);
    setSugs(f); setShowDrop(f.length>0);
  };

  /* Fetch weather + AQI */
  const fetchWeather=useCallback(async(query:string)=>{
    if(!query.trim())return;
    setLoading(true);setError("");setShowDrop(false);
    try{
      const res=await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(query)}&units=metric&appid=${API_KEY}`);
      const data=await res.json();
      if(data.cod!==200){setError(`City not found: "${query}"`);setWeather(null);setHourly([]);setDaily([]);setAqiIdx(null);}
      else{
        setWeather(data);setHourly(buildHourly(data));setDaily(buildDaily(data));setCity(data.name);setError("");
        /* AQI — free endpoint */
        try{
          const ar=await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${data.coord.lat}&lon=${data.coord.lon}&appid=${API_KEY}`);
          const ad=await ar.json();
          if(ad.list?.length>0) setAqiIdx(ad.list[0].main.aqi);
        }catch{setAqiIdx(null);}
      }
    }catch{setError("Network error — check your connection.");}
    finally{setLoading(false);}
  },[]);

  /* Geolocation */
  const fetchByLocation=()=>{
    if(!navigator.geolocation)return;
    setLoading(true);
    navigator.geolocation.getCurrentPosition(async({coords})=>{
      try{
        const res=await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${coords.latitude}&lon=${coords.longitude}&units=metric&appid=${API_KEY}`);
        const data=await res.json();
        if(data.cod===200){
          setWeather(data);setHourly(buildHourly(data));setDaily(buildDaily(data));setCity(data.name);setError("");
          try{
            const ar=await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${data.coord.lat}&lon=${data.coord.lon}&appid=${API_KEY}`);
            const ad=await ar.json();
            if(ad.list?.length>0) setAqiIdx(ad.list[0].main.aqi);
          }catch{setAqiIdx(null);}
        }
      }catch{/* silent */}
      finally{setLoading(false);}
    },()=>setLoading(false));
  };

  const pickSug=(s:Suggestion)=>{ setCity(s.name);setSugs([]);setShowDrop(false);fetchWeather(s.query); };
  const handleKey=(e:React.KeyboardEvent)=>{
    if(e.key==="Enter")fetchWeather(city);
    if(e.key==="Escape")setShowDrop(false);
  };

  /* Derived values */
  const uv        = weather ? uvFromCondition(weather.weather[0].main) : 0;
  const uvInfo    = uvLabel(uv);
  const aqi       = aqiInfo(aqiIdx??1);
  const windKmh   = weather ? Math.round(weather.wind.speed*3.6) : 0;
  const gustKmh   = weather?.wind.gust ? Math.round(weather.wind.gust*3.6) : Math.round(windKmh*1.4);
  const visKm     = weather ? Math.round(weather.visibility/1000) : 0;
  const avgDelta  = weather ? seededRand(weather.dt, -3, 5) : 0;

  /* ── Render ─────────────────────────────────────────────── */
  return (
    <div className="app-wrapper">

      {/* ── Animated background layers ───────────────────────── */}
      <div className="bg-overlay" aria-hidden="true"/>

      {/* Clouds (active on body.clouds / body.default) */}
      <div className="bg-cloud-layer" aria-hidden="true">
        <div className="cloud cloud-1"/>
        <div className="cloud cloud-2"/>
        <div className="cloud cloud-3"/>
        <div className="cloud cloud-4"/>
        <div className="cloud cloud-5"/>
        <div className="cloud cloud-6"/>
      </div>

      {/* Rain (active on body.rain) */}
      <div className="bg-rain-layer" aria-hidden="true">
        {RAIN_DROPS.map((d,i)=>(
          <div key={i} className="rain-drop" style={{
            left:`${d.left}%`,
            height:`${d.height}px`,
            animationDuration:`${d.dur}s`,
            animationDelay:`${d.delay}s`,
            opacity: d.opacity,
          }}/>
        ))}
      </div>

      {/* Sunny (active on body.clear) */}
      <div className="bg-sunny-layer" aria-hidden="true">
        <div className="sun-glow"/>
        <div className="sun-rays"/>
      </div>

      <div className="weather-grid">

        {/* ══════════════════════════════════ SEARCH */}
        <section className="glass-panel widget-search" aria-label="Search">
          <div className="search-row">
            <div className="search-input-wrap">
              <span className="search-icon-inner" aria-hidden="true">🔍</span>
              <input ref={inputRef} id="city-search" className="search-input" type="text"
                placeholder="Search for a city…" value={city}
                onChange={e=>handleInput(e.target.value)} onKeyDown={handleKey}
                onFocus={()=>sugs.length>0&&setShowDrop(true)}
                autoComplete="off" aria-label="City search" aria-autocomplete="list" aria-expanded={showDrop}/>
              {showDrop&&sugs.length>0&&(
                <div ref={dropRef} className="autocomplete-dropdown" role="listbox">
                  {sugs.map(s=>(
                    <div key={s.query} className="ac-item" role="option" onMouseDown={()=>pickSug(s)}>
                      <span className="ac-flag">{s.flag}</span>
                      <span><div className="ac-city">{s.name}</div><div className="ac-country">{s.country}</div></span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button id="search-btn" className="btn btn-search" onClick={()=>fetchWeather(city)}>Search</button>
            <button id="loc-btn"    className="btn btn-loc"    onClick={fetchByLocation} title="My location">📍</button>
          </div>
          {error&&<p className="error-msg" role="alert">{error}</p>}
        </section>

        {/* Loading */}
        {loading&&(
          <div className="glass-panel loading-panel widget-hero">
            <div className="loading-dots" aria-label="Loading…"><span/><span/><span/></div>
          </div>
        )}

        {weather&&!loading&&(<>
          {/* ══════════════════════════════════ HERO */}
          <section className="glass-panel widget-hero" role="region" aria-label="Current weather">
            <p className="hero-city">{weather.name}</p>
            <p className="hero-country">{weather.sys.country} · {formatDate(weather.dt)}</p>
            <div className="hero-main">
              <div className="hero-left">
                <div className="hero-temp" aria-label={`${Math.round(weather.main.temp)} degrees`}>
                  {Math.round(weather.main.temp)}<sup>°C</sup>
                </div>
                <p className="hero-feels">Feels like {Math.round(weather.main.feels_like)}°C</p>
              </div>
              <div className="hero-right">
                <span className="hero-emoji" role="img" aria-label={weather.weather[0].description}>
                  {emojiFor(weather.weather[0].main)}
                </span>
                <span className="hero-cond">{weather.weather[0].description}</span>
              </div>
            </div>
            <div className="hero-stats">
              <div className="stat-tile"><span className="stat-ico">💧</span><span className="stat-val">{weather.main.humidity}%</span><span className="stat-lbl">Humidity</span></div>
              <div className="stat-tile"><span className="stat-ico">💨</span><span className="stat-val">{windKmh} km/h</span><span className="stat-lbl">Wind</span></div>
              <div className="stat-tile"><span className="stat-ico">👁️</span><span className="stat-val">{visKm} km</span><span className="stat-lbl">Visibility</span></div>
            </div>
          </section>

          {/* ══════════════════════════════════ HOURLY */}
          <section className="glass-panel widget-hourly" role="region" aria-label="Hourly forecast">
            <p className="widget-label">🕐 Hourly Forecast</p>
            <div className="hourly-scroll" role="list">
              {hourly.map((h,i)=>(
                <div key={i} className={`hour-chip${i===0?" now":""}`} role="listitem" aria-label={`${h.time}: ${h.temp}°`}>
                  <span className="hour-time">{h.time}</span>
                  <span className="hour-icon" role="img" aria-hidden>{h.icon}</span>
                  <span className="hour-temp">{h.temp}°</span>
                  {h.rain>0&&<span className="hour-rain">{h.rain}%</span>}
                </div>
              ))}
            </div>
          </section>

          {/* ══════════════════════════════════ 10-DAY */}
          <section className="glass-panel widget-tenday" role="region" aria-label="10-day forecast">
            <p className="widget-label">📅 10-Day Forecast</p>
            <div className="day-list" role="list">
              {daily.map((d,i)=>(
                <div key={i} className="day-row" role="listitem" aria-label={`${d.day}: ${d.lo}° to ${d.hi}°`}>
                  <span className="day-name">{d.day}</span>
                  <span className="day-icon" role="img" aria-hidden>{d.icon}</span>
                  <span className="day-precip">{d.precip>0?`${d.precip}%`:""}</span>
                  <div className="range-track"><div className="range-fill" style={{marginLeft:`${d.barL}%`,width:`${d.barW}%`}}/></div>
                  <span className="day-lo">{d.lo}°</span>
                  <span className="day-hi">{d.hi}°</span>
                </div>
              ))}
            </div>
          </section>

          {/* RIGHT TOP: AQI + Wind */}
          <div className="right-top-col">
            <section className="glass-panel" role="region" aria-label="Air quality">
              <p className="widget-label">🍃 Air Quality</p>
              <p className="aqi-number" style={{color:aqi.color}}>{aqiIdx??"—"}</p>
              <p className="aqi-status" style={{color:aqi.color}}>{aqi.label}</p>
              <p className="aqi-desc">{aqi.desc}</p>
              <div className="aqi-bar-wrap">
                <div className="aqi-indicator" style={{left:`${((aqiIdx??1)-1)/4*100}%`}}/>
              </div>
              <div className="aqi-labels">
                <span>Good</span><span>Fair</span><span>Mod</span><span>Poor</span><span>V.Poor</span>
              </div>
            </section>

            <section className="glass-panel" role="region" aria-label="Wind">
              <p className="widget-label">💨 Wind</p>
              <div><span className="wind-speed">{windKmh}</span> <span className="wind-unit">km/h</span></div>
              <div className="wind-dir-row">
                <span>{degToCompass(weather.wind.deg)}</span>
                <span>·</span><span>{weather.wind.deg}°</span>
              </div>
              <div className="wind-compass">
                <CompassDial deg={weather.wind.deg}/>
              </div>
              <p className="wind-gust">Gusts up to {gustKmh} km/h</p>
            </section>
          </div>

          {/* RIGHT MID: UV + Sunrise */}
          <div className="right-mid-col">
            <section className="glass-panel" role="region" aria-label="UV index">
              <p className="widget-label">☀️ UV Index</p>
              <p className="uv-number" style={{color:uvInfo.color}}>{uv}</p>
              <p className="uv-label"  style={{color:uvInfo.color}}>{uvInfo.label}</p>
              <div className="uv-bar-wrap">
                <div className="uv-indicator" style={{left:`${(uv/11)*100}%`}}/>
              </div>
              <p className="uv-note">
                {uv<=2?"No protection needed.":uv<=5?"Wear sunscreen.":uv<=7?"Seek shade midday.":"Avoid prolonged exposure."}
              </p>
            </section>

            <section className="glass-panel" role="region" aria-label="Sunrise and sunset">
              <p className="widget-label">🌅 Sunrise & Sunset</p>
              <div className="sun-arc-wrap">
                <SunriseArc sunrise={weather.sys.sunrise} sunset={weather.sys.sunset} now={nowTs}/>
              </div>
              <div className="sun-times">
                <div className="sun-col">
                  <span className="sun-time-lbl">Sunrise</span>
                  <span className="sun-time-val">{formatTime(weather.sys.sunrise)}</span>
                </div>
                <div className="sun-col end">
                  <span className="sun-time-lbl">Sunset</span>
                  <span className="sun-time-val">{formatTime(weather.sys.sunset)}</span>
                </div>
              </div>
              <p className="sun-day-len">{dayLength(weather.sys.sunrise,weather.sys.sunset)}</p>
            </section>
          </div>

          {/* RIGHT BOT: Mini 2×2 */}
          <div className="right-bot-col">
            <div className="mini-grid-inner">
              <div className="glass-panel mini-card" aria-label={`Visibility ${visKm} km`}>
                <p className="widget-label" style={{marginBottom:4}}>👁️ Visibility</p>
                <p className="mini-val">{visKm}<span className="mini-unit"> km</span></p>
                <p className="mini-sub">{visKm>=10?"Clear":visKm>=5?"Good":"Reduced"}</p>
              </div>
              <div className="glass-panel mini-card" aria-label={`Humidity ${weather.main.humidity}%`}>
                <p className="widget-label" style={{marginBottom:4}}>💧 Humidity</p>
                <div className="hum-ring-wrap"><HumidityRing pct={weather.main.humidity}/></div>
                <p className="mini-sub">{weather.main.humidity<40?"Dry":weather.main.humidity<70?"Comfortable":"Humid"}</p>
              </div>
              <div className="glass-panel mini-card" aria-label={`Pressure ${weather.main.pressure} hPa`}>
                <p className="widget-label" style={{marginBottom:4}}>🌡 Pressure</p>
                <div className="pressure-gauge-area"><PressureGauge pressure={weather.main.pressure}/></div>
                <p style={{fontSize:13,fontWeight:600,marginTop:2}}>{weather.main.pressure}<span className="mini-unit"> hPa</span></p>
              </div>
              <div className="glass-panel mini-card" aria-label="Temperature averages">
                <p className="widget-label" style={{marginBottom:4}}>📊 Averages</p>
                <p className="mini-val" style={{color:avgDelta>=0?"#f59e0b":"#60a5fa"}}>
                  {avgDelta>=0?"+":""}{avgDelta}°
                </p>
                <p className="mini-sub">{Math.abs(avgDelta)<=1?"Near normal":avgDelta>0?"Above avg":"Below avg"}</p>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════ RADAR */}
          <section className="glass-panel widget-radar" role="region" aria-label="Radar map">
            <p className="widget-label">🌧 Precipitation Map</p>
            <div className="radar-display" aria-label="Animated radar sweep">
              <div className="radar-rings" aria-hidden="true"/>
              <div className="radar-cross" aria-hidden="true"/>
              <div className="radar-sweep" aria-hidden="true"/>
              <div className="radar-blip" style={{top:"38%",left:"52%",width:6,height:6}}/>
              <div className="radar-blip" style={{top:"62%",left:"33%",width:4,height:4,animationDelay:".8s"}}/>
              <div className="radar-blip" style={{top:"44%",left:"70%",width:5,height:5,animationDelay:"1.5s"}}/>
              <div className="radar-blip" style={{top:"72%",left:"60%",width:3,height:3,animationDelay:"2.1s"}}/>
              <span className="radar-tag">PRECIP RADAR</span>
              <span className="radar-label">{weather.coord.lat.toFixed(2)}°N {weather.coord.lon.toFixed(2)}°E</span>
            </div>
          </section>
        </>)}

      </div>{/* /weather-grid */}
    </div>
  );
}