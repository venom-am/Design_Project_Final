// weather_to_csv.js
import fetch from "node-fetch";
import fs from "fs";
import { parse } from "json2csv";

const API_KEY = "632f4c9882678c1b4805e2acff023b25"; // replace with your OpenWeatherMap API key

// Helper: Determine season based on latitude and month
function getSeason(month, latitude) {
  const northernSeasons = ["Winter", "Winter", "Spring", "Spring", "Spring", "Summer", "Summer", "Summer", "Autumn", "Autumn", "Autumn", "Winter"];
  const southernSeasons = ["Summer", "Summer", "Autumn", "Autumn", "Autumn", "Winter", "Winter", "Winter", "Spring", "Spring", "Spring", "Summer"];
  return latitude >= 0 ? northernSeasons[month - 1] : southernSeasons[month - 1];
}

async function fetchWeatherData() {
  try {
    // Step 1: Get location from IP
    const locationRes = await fetch("https://ipwho.is/");
    const locationData = await locationRes.json();

    if (!locationData.success) throw new Error("Failed to fetch location data");

    const { latitude: lat, longitude: lon, city } = locationData;
    console.log(`📍 Location: ${city} (${lat}, ${lon})`);

    // Step 2: Fetch weather forecast (OpenWeatherMap)
    const weatherUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const weatherRes = await fetch(weatherUrl);
    if (!weatherRes.ok) throw new Error(`Failed to fetch weather data: ${weatherRes.statusText}`);
    const weatherData = await weatherRes.json();

    // Step 3: Fetch rainfall from Open-Meteo
    const rainfallUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=precipitation`;
    const rainRes = await fetch(rainfallUrl);
    if (!rainRes.ok) throw new Error("Failed to fetch rainfall data");
    const rainData = await rainRes.json();

    // Create a map of timestamp -> rainfall
    const rainMap = {};
    if (rainData.hourly && rainData.hourly.time) {
      for (let i = 0; i < rainData.hourly.time.length; i++) {
        const time = rainData.hourly.time[i].replace("T", " ").substring(0, 19); // match format
        const value = rainData.hourly.precipitation[i];
        rainMap[time] = value;
      }
    }

    // Step 4: Combine data
    const hourlyData = weatherData.list.map((item) => {
      const date = new Date(item.dt * 1000);
      const formattedTime = date.toISOString().replace("T", " ").substring(0, 19);

      const month = date.getUTCMonth() + 1;
      const dayOfWeek = date.getUTCDay();
      const hourOfDay = date.getUTCHours();
      const season = getSeason(month, lat);

      // Find rainfall from Open-Meteo (approximate match)
      const rainfall = rainMap[formattedTime] ?? 0.0;

      return {
        Timestamp: formattedTime,
        "Temperature (°C)": item.main.temp,
        "Humidity (%)": item.main.humidity,
        "Wind Speed (m/s)": item.wind.speed,
        "Rainfall (mm)": rainfall.toFixed(5),
        "Solar Irradiance (W/m²)": 249.9383,
        "GDP (LKR)": 1000.0838,
        "Per Capita Energy Use (kWh)": 499.9099,
        "Electricity Price (LKR/kWh)": 24.9985,
        "Day of Week": dayOfWeek.toFixed(4),
        "Hour of Day": hourOfDay.toFixed(4),
        Month: month.toFixed(4),
        Season: season,
        "Public Event": 0.04965,
      };
    });

    // Step 5: Convert to CSV
    const fields = [
      "Timestamp",
      "Temperature (°C)",
      "Humidity (%)",
      "Wind Speed (m/s)",
      "Rainfall (mm)",
      "Solar Irradiance (W/m²)",
      "GDP (LKR)",
      "Per Capita Energy Use (kWh)",
      "Electricity Price (LKR/kWh)",
      "Day of Week",
      "Hour of Day",
      "Month",
      "Season",
      "Public Event",
    ];

    const csv = parse(hourlyData, { fields });

    // Step 6: Save to CSV
    const fileName = "weather_data.csv";
    fs.writeFileSync(fileName, csv);

    console.log(`✅ Weather data with real rainfall saved to ${fileName}`);
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

fetchWeatherData();
