import { useState, useEffect } from "react";
import "./App.css";

interface WeatherData {
  name: string;
  main: {
    temp: number;
  };
  weather: {
    main: string;
    description: string;
  }[];
}

function App() {
  const [city, setCity] = useState<string>("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string>("");

  const API_KEY = "3392b53ad0d2a7c934a6e19b52d7e526";

  // Set default background
  useEffect(() => {
    document.body.className = "default";
    getWeatherByLocation();
  }, []);

  // Background mapping logic
  const updateBackground = (condition: string) => {
    const weatherCondition = condition.toLowerCase();

    if (weatherCondition.includes("cloud")) {
      document.body.className = "clouds";
    } else if (
      weatherCondition.includes("rain") ||
      weatherCondition.includes("drizzle") ||
      weatherCondition.includes("thunderstorm")
    ) {
      document.body.className = "rain";
    } else if (weatherCondition.includes("snow")) {
      document.body.className = "snow";
    } else if (
      weatherCondition.includes("mist") ||
      weatherCondition.includes("fog") ||
      weatherCondition.includes("haze") ||
      weatherCondition.includes("smoke")
    ) {
      document.body.className = "clouds";
    } else if (weatherCondition.includes("clear")) {
      document.body.className = "clear";
    } else {
      document.body.className = "default";
    }
  };

  const getWeather = async () => {
    if (!city) return;

    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
      );

      const data = await response.json();

      if (data.cod !== 200) {
        setError("City not found");
        setWeather(null);
        return;
      }

      setWeather(data);
      setError("");
      updateBackground(data.weather[0].main);
    } catch {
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
          updateBackground(data.weather[0].main);
        } catch {
          setError("Location fetch failed");
        }
      },
      () => {
        setError("Location permission denied");
      }
    );
  };

  return (
    <div className="container">
      <h1>Weather App</h1>

      <div className="input-group">
        <input
          type="text"
          placeholder="Enter city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />

        <button onClick={getWeather}>Search</button>

        <button
          onClick={getWeatherByLocation}
          className="location-btn"
        >
          📍
        </button>
      </div>

      {error && <p>{error}</p>}

      {weather && (
        <div className="weather-info">
          <h2>{weather.name}</h2>
          <p>Temperature: {weather.main.temp}°C</p>
          <p>Condition: {weather.weather[0].description}</p>
        </div>
      )}
    </div>
  );
}

export default App;