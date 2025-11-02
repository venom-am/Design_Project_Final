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

    // Step 2: Fetch weather forecast (5-day / 3-hour interval)
    const weatherUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const weatherRes = await fetch(weatherUrl);

    if (!weatherRes.ok) {
      throw new Error(`Failed to fetch weather data: ${weatherRes.statusText}`);
    }

    const weatherData = await weatherRes.json();

    // Step 3: Extract relevant + fixed data fields
    const hourlyData = weatherData.list.map((item) => {
      // Convert timestamp to "YYYY-MM-DD HH:mm:ss" 24-hour format
      const date = new Date(item.dt * 1000);
      const formattedTime = date
        .toISOString()
        .replace("T", " ")
        .substring(0, 19); // e.g. 2025-10-31 18:00:00

      return {
        Time: formattedTime,
        // "Energy delta[Wh]": 573.008228,
        // GHI: 32.5965,
        temp: item.main.temp,
        pressure: item.main.pressure,
        humidity: item.main.humidity,
        wind_speed: item.wind.speed,
        rain_1h: 0.066035,
        snow_1h: 0.007148,
        clouds_all: 65.9743,
        isSun: 0.519962,
        sunlightTime: 211.7210,
        dayLength: 748.6443,
        "SunlightTime/daylength": 0.265187,
        weather_type: 3.198398,
        hour: 11.498902,
        month: 6.298329,
      };
    });

    // Step 4: Convert JSON → CSV with defined order
    const fields = [
      "Time",
      // "Energy delta[Wh]",
      // "GHI",
      "temp",
      "pressure",
      "humidity",
      "wind_speed",
      "rain_1h",
      "snow_1h",
      "clouds_all",
      "isSun",
      "sunlightTime",
      "dayLength",
      "SunlightTime/daylength",
      "weather_type",
      "hour",
      "month",
    ];

    const csv = parse(hourlyData, { fields });

    // Step 5: Save to file
    const fileName = "weather_data.csv";
    fs.writeFileSync(fileName, csv);
    console.log(`✅ Weather data saved to ${fileName}`);
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

fetchWeatherData();
