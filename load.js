// weather_to_csv.js
import fetch from "node-fetch";
import fs from "fs";
import { parse } from "json2csv";

const API_KEY = "632f4c9882678c1b4805e2acff023b25"; // replace with your OpenWeatherMap API key

async function fetchWeatherData() {
  try {
    // Step 1: Get location from IP
    const locationRes = await fetch("https://ipwho.is/");
    const locationData = await locationRes.json();

    if (!locationData.success) {
      throw new Error("Failed to fetch location data");
    }

    const { latitude: lat, longitude: lon, city } = locationData;
    console.log(`📍 Location: ${city} (${lat}, ${lon})`);

    // Step 2: Fetch weather forecast
    const weatherUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const weatherRes = await fetch(weatherUrl);

    if (!weatherRes.ok) {
      throw new Error(`Failed to fetch weather data: ${weatherRes.statusText}`);
    }

    const weatherData = await weatherRes.json();

    // Step 3: Map data to desired structure
    const hourlyData = weatherData.list.map((item) => {
      const date = new Date(item.dt * 1000);
      const formattedTime = date
        .toISOString()
        .replace("T", " ")
        .substring(0, 19); // YYYY-MM-DD HH:mm:ss

      return {
        Timestamp: formattedTime,
        "Temperature (°C)": item.main.temp,
        "Humidity (%)": item.main.humidity,
        "Wind Speed (m/s)": item.wind.speed,
        "Rainfall (mm)": 5.01427,
        "Solar Irradiance (W/m²)": 249.9383,
        "GDP (LKR)": 1000.0838,
        "Per Capita Energy Use (kWh)": 499.9099,
        "Electricity Price (LKR/kWh)": 24.9985,
        "Day of Week": 3.0010,
        "Hour of Day": 11.5000,
        Month: 6.2532,
        Season: "Summer",
        "Public Event": 0.04965,
      };
    });

    // Step 4: Convert to CSV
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

    // Step 5: Save to CSV
    const fileName = "weather_data_load.csv";
    fs.writeFileSync(fileName, csv);

    console.log(`✅ Weather data saved to ${fileName}`);
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

fetchWeatherData();
