// Simple Weather App

const API_KEY = "1ea0bf8b46f4ef35e43afd2fedbc95d5"; // <-- Replace this with your OpenWeatherMap API key
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

const form = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const errorEl = document.getElementById('error');

const weatherCard = document.getElementById('weather-card');
const cityName = document.getElementById('city-name');
const description = document.getElementById('description');
const tempEl = document.getElementById('temp');
const feelsEl = document.getElementById('feels');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind');
const pressureEl = document.getElementById('pressure');
const iconEl = document.getElementById('icon');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  clearError();
  try {
    showLoading();
    const data = await fetchWeather(city);
    renderWeather(data);
  } catch (err) {
    showError(err.message);
  } finally {
    hideLoading();
  }
});

async function fetchWeather(city) {
  if (!API_KEY || API_KEY === "YOUR_API_KEY_HERE") {
    throw new Error("No API key provided. Please add your OpenWeatherMap API key in script.js.");
  }

  const url = `${BASE_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
  const res = await fetch(url);

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error("City not found. Try again.");
    }
    throw new Error("Failed to fetch weather.");
  }

  return res.json();
}

function renderWeather(d) {
  weatherCard.classList.remove('hidden');

  cityName.textContent = `${d.name}, ${d.sys.country}`;
  description.textContent = capitalize(d.weather[0].description);

  tempEl.textContent = Math.round(d.main.temp) + "°C";
  feelsEl.textContent = "Feels like " + Math.round(d.main.feels_like) + "°C";
  humidityEl.textContent = d.main.humidity;
  windEl.textContent = d.wind.speed;
  pressureEl.textContent = d.main.pressure;

  const icon = d.weather[0].icon;
  iconEl.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  iconEl.alt = d.weather[0].description;
}

function showError(msg) {
  errorEl.textContent = msg;
  weatherCard.classList.add('hidden');
}

function clearError() {
  errorEl.textContent = "";
}

function showLoading() {
  const btn = document.getElementById('search-btn');
  btn.disabled = true;
  btn.textContent = "Loading...";
}

function hideLoading() {
  const btn = document.getElementById('search-btn');
  btn.disabled = false;
  btn.textContent = "Search";
}

function capitalize(s) {
  return s.split(" ").map(w => w[0].toUpperCase() + w.slice(1)).join(" ");
}
