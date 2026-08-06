<div align="center">

# ⛅ Real-Time Weather Dashboard

**A professional, high-performance web application delivering accurate and real-time meteorological data with a sleek, glassmorphic UI.**

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen?style=for-the-badge)](#)
[![Live Demo on Vercel](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://weather-app-l8rt.vercel.app/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-Ready-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

---

### 🌍 **[Launch Live Demo on Vercel](https://weather-app-l8rt.vercel.app/)** 🌍

</div>

---

## 📖 Detailed Overview

The **Real-Time Weather Dashboard** is designed with a clean, intuitive, and modern interface. By leveraging the power of React and Vite, this application allows users to instantly check current weather conditions, multi-day forecasts, and advanced climate metrics for locations worldwide. 

The application utilizes a stunning **glassmorphism design** with dynamic topography backgrounds, ensuring the aesthetic is as premium as its performance. It’s fully responsive, adapting seamlessly from large desktop monitors down to mobile devices.

### ✨ Key Features

- **🌡️ Live Weather Data:** Fetches up-to-date conditions including temperature, humidity, wind speed, pressure, and visibility.
- **🔍 Dynamic Search:** Instantly look up weather data for specific cities, regions, or global coordinates with fluid autocomplete mechanics.
- **📅 Extended Forecasts:** Drill down into hourly and daily weather predictions to plan your week ahead.
- **🎨 Professional UI/UX:** A mobile-first, beautifully styled interface using glassmorphism effects and smooth spring-based animations.
- **⚡ Fast & Optimized:** Built with Vite for rapid development and highly optimized production builds.

---

## 🛠️ Tech Stack

| Component | Technology | Description |
|---|---|---|
| **Frontend Framework** | [React 18](https://react.dev/) | Component-based UI architecture |
| **Build Tool** | [Vite](https://vitejs.dev/) | Lightning-fast Hot Module Replacement (HMR) and optimized build process |
| **Styling** | Vanilla CSS | Custom design tokens focusing on a sleek dark mode and glassmorphism |
| **Weather API** | [OpenWeatherMap API](https://openweathermap.org/) | Reliable, real-time meteorological data |
| **Hosting & Deployment** | [Vercel](https://vercel.com/) | Edge network delivery with seamless CI/CD integration |

---

## 💻 Getting Started

Follow these steps to run the application locally on your machine.

### Prerequisites

- [Node.js](https://nodejs.org/) (v16.0.0 or higher)
- `npm` or `yarn`

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Adhi1029/weather-app.git
   cd weather-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

### Environment Configuration

Create a `.env` file in the root directory and add your OpenWeather API key:

```env
VITE_OPENWEATHER_API_KEY=your_openweather_api_key_here
```

### Running Locally

Start the Vite development server:

```bash
npm run dev
```

Open your browser and navigate to **`http://localhost:5173`**.

---

## 🌐 Deployment on Vercel

This application is configured for seamless deployment on Vercel. 

### Live Application
**Deploy link:** [https://weather-app-l8rt.vercel.app/](https://weather-app-l8rt.vercel.app/)

1. **Import** the repository into your Vercel Dashboard.
2. In the **Environment Variables** section, add:
   - `VITE_OPENWEATHER_API_KEY`: *(Your OpenWeather API Key)*
3. Click **Deploy**. Your dashboard will be live instantly!

---

<div align="center">
  <p>Built with ❤️ using <strong>React</strong> and <strong>Vite</strong></p>
  <p>
    <a href="https://weather-app-l8rt.vercel.app/"><strong>Explore the Live Application →</strong></a>
  </p>
</div>
