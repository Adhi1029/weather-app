import { useState, useEffect } from "react";
import "./App.css";

interface WeatherData {
  name: string;
  main: {
    temp: number;
  };
  weather: {
    description: string;
  }[];
}

function App() {
  const [city, setCity] = useState<string>("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string>("");

  const API_KEY = "3392b53ad0d2a7c934a6e19b52d7e526";

  const getWeather = async () => {
    if (!city) return;

    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
      );

      const data = await response.json();
      console.log(data);


      if (data.cod !== 200) {
        setError("City not found");
        setWeather(null);
        return;
      }

      setWeather(data);
      setError("");
    } catch (err) {
      setError("Something went wrong");
    }
  };
  const getWeatherByLocation = () => {
  if (!navigator.geolocation) {
    setError("Geolocation not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;

      try {
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`
        );

        const data = await response.json();

        if (data.cod !== 200) {
          setError("Unable to fetch location weather");
          return;
        }

        setWeather(data);
        setError("");

        const condition = data.weather[0].main.toLowerCase();
        document.body.className = condition;

      } catch {
        setError("Location fetch failed");
      }
    },
    () => {
      setError("Location permission denied");
    }
  );
};

  useEffect(() => {
    getWeatherByLocation();
  }, []);
  

  return (
    <div className="container">
      <h1>Weather App</h1>

<input
  type="text"
  placeholder="Enter city"
  value={city}
  onChange={(e) => setCity(e.target.value)}
/>

<button onClick={getWeather}>Search</button>
<button onClick={getWeatherByLocation}>
  📍
</button>

{error && <p>{error}</p>}

      {weather && (
        <div>
          <h2>{weather.name}</h2>
          <p>Temperature: {weather.main.temp}°C</p>
          <p>Condition: {weather.weather[0].description}</p>
        </div>
      )}
    </div>
  );
}

export default App;