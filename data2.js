// weather_to_csv.js
import fetch from "node-fetch";
import fs from "fs";
import { parse } from "json2csv";

const API_KEY = "632f4c9882678c1b4805e2acff023b25"; // <-- replace with your OpenWeatherMap API key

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

    // Step 3: Extract relevant data
    const hourlyData = weatherData.list.map((item) => ({
      DateTime: new Date(item.dt * 1000).toLocaleString(),
      Temperature: item.main.temp,
      Feels_Like: item.main.feels_like,
      Humidity: item.main.humidity,
      Pressure: item.main.pressure,
      Weather: item.weather[0].description,
      Wind_Speed: item.wind.speed,
    }));

    // Step 4: Convert to CSV
    const csv = parse(hourlyData);

    // Step 5: Save to CSV file
    const fileName = "weather_data.csv";
    fs.writeFileSync(fileName, csv);

    console.log(`✅ Weather data saved to ${fileName}`);
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

fetchWeatherData();
