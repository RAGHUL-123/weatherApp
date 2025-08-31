const API_KEY = "5b795ab01dc3ab9bab47cef9f4f707dd"; // Your API key

// ---------- MAIN FUNCTIONS ----------

// Get weather by city
async function getWeather() {
  const city = document.getElementById("city").value.trim();
  const resultDiv = document.getElementById("result");
  const alertsDiv = document.getElementById("alerts");
  const forecastDiv = document.getElementById("forecast");

  if (!city) {
    resultDiv.innerHTML = "<p>Please enter a city name!</p>";
    return;
  }

  const weatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
  const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

  fetchWeather(weatherURL, resultDiv, alertsDiv);
  fetchForecast(forecastURL, forecastDiv);
}

// Get weather by geolocation
async function getWeatherByLocation() {
  const resultDiv = document.getElementById("result");
  const alertsDiv = document.getElementById("alerts");
  const forecastDiv = document.getElementById("forecast");

  if (!navigator.geolocation) {
    resultDiv.innerHTML = "<p>Geolocation is not supported by your browser.</p>";
    return;
  }

  resultDiv.innerHTML = "<p>Getting your location...</p>";

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      const weatherURL = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;
      const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;

      fetchWeather(weatherURL, resultDiv, alertsDiv);
      fetchForecast(forecastURL, forecastDiv);
    },
    (error) => {
      resultDiv.innerHTML = `<p style="color:red;">Unable to retrieve location: ${error.message}</p>`;
    }
  );
}

// ---------- FETCH CURRENT WEATHER ----------
async function fetchWeather(url, resultDiv, alertsDiv) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Location not found");
    const data = await response.json();

    // Weather icon
    const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    // Display current weather
    resultDiv.innerHTML = `
      <h2>${data.name}, ${data.sys.country}</h2>
      <img src="${icon}" class="weather-icon" alt="${data.weather[0].description}">
      <p>🌡 Temperature: ${data.main.temp}°C (Feels like ${data.main.feels_like}°C)</p>
      <p>💧 Humidity: ${data.main.humidity}%</p>
      <p>🌥 Weather: ${data.weather[0].description}</p>
      <p>🌬 Wind Speed: ${data.wind.speed} m/s</p>
      <p>☀ Sunrise: ${new Date(data.sys.sunrise * 1000).toLocaleTimeString()}</p>
      <p>🌙 Sunset: ${new Date(data.sys.sunset * 1000).toLocaleTimeString()}</p>
    `;

    // Check for weather alerts
    checkAlerts(data, alertsDiv);
  } catch (error) {
    resultDiv.innerHTML = `<p style="color:red;">${error.message}</p>`;
  }
}

// ---------- FETCH 5-DAY FORECAST ----------
async function fetchForecast(url, forecastDiv) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Forecast not available");
    const data = await response.json();

    // Filter for 12:00 PM forecasts each day
    const dailyForecasts = data.list.filter(item => item.dt_txt.includes("12:00:00"));

    forecastDiv.innerHTML = `<h3>5-Day Forecast</h3>`;

    dailyForecasts.forEach(day => {
      const icon = `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;
      forecastDiv.innerHTML += `
        <div class="forecast-card">
          <p>${new Date(day.dt * 1000).toLocaleDateString()}</p>
          <img src="${icon}" alt="${day.weather[0].description}">
          <p>${day.main.temp}°C</p>
          <p>${day.weather[0].description}</p>
        </div>
      `;
    });
  } catch (error) {
    forecastDiv.innerHTML = `<p style="color:red;">${error.message}</p>`;
  }
}

// ---------- WEATHER ALERTS ----------
function checkAlerts(data, alertsDiv) {
  let alertMsg = "";

  if (data.main.temp > 40) {
    alertMsg += "🔥 Extreme Heat Alert! Stay hydrated.<br>";
  }
  if (data.main.temp < 5) {
    alertMsg += "❄ Extreme Cold Alert! Dress warmly.<br>";
  }
  if (data.wind.speed > 15) {
    alertMsg += "💨 High Wind Alert! Be cautious outside.<br>";
  }

  if (alertMsg) {
    alertsDiv.classList.remove("hidden");
    alertsDiv.innerHTML = `<h4>Weather Alerts</h4><p>${alertMsg}</p>`;
  } else {
    alertsDiv.classList.add("hidden");
  }
}

// ---------- VOICE SEARCH ----------
function startVoiceSearch() {
  if (!('webkitSpeechRecognition' in window)) {
    alert("Voice recognition not supported in this browser.");
    return;
  }

  const recognition = new webkitSpeechRecognition();
  recognition.lang = "en-US";
  recognition.start();

  recognition.onresult = (event) => {
    const city = event.results[0][0].transcript;
    document.getElementById("city").value = city;
    getWeather();
  };

  recognition.onerror = () => {
    alert("Voice search failed. Please try again.");
  };
}
