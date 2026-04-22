const apiKey = "df4380b9f6c130bee1c8b7739df47925";

// 🌙 DARK MODE
function toggleDarkMode() {
  document.body.classList.toggle("dark");
}

// 💾 SAVE HISTORY
function saveToHistory(city) {
  let history = JSON.parse(localStorage.getItem("history")) || [];

  if (!history.includes(city)) {
    history.push(city);
    localStorage.setItem("history", JSON.stringify(history));
  }

  displayHistory();
}

function displayHistory() {
  const historyDiv = document.getElementById("history");
  let history = JSON.parse(localStorage.getItem("history")) || [];

  historyDiv.innerHTML = "<strong>Recent:</strong><br>";

  history.forEach(city => {
    historyDiv.innerHTML +=
      `<div class="history-item" onclick="searchHistory('${city}')">${city}</div>`;
  });
}

function searchHistory(city) {
  document.getElementById("city").value = city;
  getWeather();
}

// 🌍 SEARCH WEATHER
function getWeather() {
  const city = document.getElementById("city").value.trim();

  if (!city) {
    document.getElementById("result").innerText = "Enter a city";
    return;
  }

  saveToHistory(city);

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

  fetchWeather(url);
  getForecast(city);
}

// 📍 LOCATION WEATHER
function getLocationWeather() {
  navigator.geolocation.getCurrentPosition(pos => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    fetchWeather(url);
  });
}

// 🔄 MAIN FETCH
async function fetchWeather(url) {
  const loader = document.getElementById("loader");
  const result = document.getElementById("result");

  loader.style.display = "block";
  result.innerText = "";

  try {
    const res = await fetch(url);
    const data = await res.json();

    loader.style.display = "none";

    if (!res.ok) {
      result.innerText = data.message;
      return;
    }

    const temp = data.main.temp;
    const weather = data.weather[0].description;
    const cityName = data.name;

    const country = data.sys.country;
    const flagUrl = `https://flagsapi.com/${country}/flat/64.png`;

    result.innerHTML = `
    <img src="${flagUrl}" alt="flag" style="width:40px;">
    <h3>${cityName}, ${country}</h3>
    <p>🌡 ${temp}°C</p>
    <p>${weather}</p>`;

  } catch {
    loader.style.display = "none";
    result.innerText = "Error fetching data";
  }
}

// 📊 5-DAY FORECAST
async function getForecast(city) {
  const forecastDiv = document.getElementById("forecast");

  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    forecastDiv.innerHTML = "<strong>5-Day Forecast:</strong><br>";

    const daily = data.list.filter(item =>
      item.dt_txt.includes("12:00:00")
    );

    daily.forEach(day => {
      const date = day.dt_txt.split(" ")[0];
      const temp = day.main.temp;

      forecastDiv.innerHTML += `${date} - ${temp}°C <br>`;
    });

  } catch {
    forecastDiv.innerText = "Forecast unavailable";
  }
}

// ⌨️ ENTER KEY SUPPORT
document.getElementById("city").addEventListener("keypress", e => {
  if (e.key === "Enter") getWeather();
});

// LOAD HISTORY ON START
displayHistory();