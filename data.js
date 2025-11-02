import fetch from "node-fetch"; // Node.js <18, for newer versions you can skip
import fs from "fs";
import { Parser } from "json2csv";

const apiKey = "632f4c9882678c1b4805e2acff023b25"; // Replace with your OpenWeatherMap API key

async function getWeatherByIP() {
  try {
    // 1. Get user's approximate location by IP
    const locationRes = await fetch("https://ipwho.is/");
    const locationData = await locationRes.json();

    const lat = locationData.latitude;
    const lon = locationData.longitude;

    if (!lat || !lon) throw new Error("Cannot get coordinates");

    console.log(`📍 Location: ${locationData.city}, ${locationData.country}`);
    console.log(`Latitude: ${lat}, Longitude: ${lon}`);

    // 2. Fetch weather data from OpenWeatherMap
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json();

    console.log("🌤️ Weather Data:", weatherData);

    // 3. Save JSON file
    fs.writeFileSync("weather.json", JSON.stringify(weatherData, null, 2));
    console.log("✅ weather.json file created!");

    // 4. Convert JSON to CSV
    // Pick only useful fields for CSV
    const csvData = {
      city: weatherData.name,
      country: locationData.country,
      lat: lat,
      lon: lon,
      temperature: weatherData.main.temp,
      feels_like: weatherData.main.feels_like,
      humidity: weatherData.main.humidity,
      weather: weatherData.weather[0].main,
      description: weatherData.weather[0].description,
      wind_speed: weatherData.wind.speed,
    };

    const parser = new Parser();
    const csv = parser.parse(csvData);

    fs.writeFileSync("weather.csv", csv);
    console.log("✅ weather.csv file created!");
  } catch (err) {
    console.error("Error:", err.message);
  }
}

getWeatherByIP();
