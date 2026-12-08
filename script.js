
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const loading = document.getElementById("loading");
const error = document.getElementById("error");
const weatherInfo = document.getElementById("weatherInfo");

// Weather descriptions and icons
function getWeatherInfo(code) {
    const weather = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "⛈️"],
        71: ["Light Snow", "❄️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "🌨️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    return weather[code] || ["Unknown Weather", "🌡️"];
}

// Format API local time
function formatTime(value) {
    if (!value) return "--";

    const time = value.split("T")[1];

    if (!time) return value;

    const [hour, minute] = time.split(":");
    const h = Number(hour);
    const suffix = h >= 12 ? "PM" : "AM";
    const formattedHour = h % 12 || 12;

    return `${formattedHour}:${minute} ${suffix}`;
}

// Show loading
function showLoading() {
    loading.style.display = "flex";
    error.style.display = "none";
    weatherInfo.style.display = "none";
    searchBtn.disabled = true;
}

// Search weather
async function getWeather(city) {

    if (!city.trim()) {
        error.textContent = "Please enter a city name.";
        error.style.display = "block";
        return;
    }

    showLoading();

    try {

        // Step 1: Find city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to connect to location service.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Please enter a valid city.");
        }

        const location = geoData.results[0];

        console.log("Location:", location);

        // Step 2: Get weather information
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=sunrise,sunset&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to retrieve weather information.");
        }

        const data = await weatherResponse.json();

        console.log("Weather data:", data);

        // Step 3: Display weather
        displayWeather(location, data);

    } catch (err) {

        error.textContent = "⚠️ " + err.message;
        error.style.display = "block";
        weatherInfo.style.display = "none";

        console.error("Weather Error:", err);

    } finally {

        loading.style.display = "none";
        searchBtn.disabled = false;

    }
}

// Display weather data
function displayWeather(location, data) {

    const current = data.current;
    const daily = data.daily;

    const weather = getWeatherInfo(current.weather_code);

    // Location
    document.getElementById("cityName").textContent =
        `${location.name}, ${location.country}`;

    // Local time
    document.getElementById("localTime").textContent =
        `Local time: ${formatTime(current.time)}`;

    // Temperature
    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m);

    // Weather icon and description
    document.getElementById("weatherIcon").textContent =
        weather[1];

    document.getElementById("description").textContent =
        weather[0];

    // Feels like temperature
    document.getElementById("feelsLike").textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    // Humidity
    document.getElementById("humidity").innerHTML =
        `${current.relative_humidity_2m}<small>%</small>`;

    // Wind
    document.getElementById("wind").innerHTML =
        `${current.wind_speed_10m}<small> km/h</small>`;

    // Rain
    document.getElementById("rain").innerHTML =
        `${current.precipitation}<small> mm</small>`;

    // Day or night
    document.getElementById("dayNight").textContent =
        current.is_day ? "Day ☀️" : "Night 🌙";

    // Sunrise and sunset
    document.getElementById("sunrise").textContent =
        formatTime(daily.sunrise[0]);

    document.getElementById("sunset").textContent =
        formatTime(daily.sunset[0]);

    // Show dashboard
    weatherInfo.style.display = "block";
}

// Search form event
searchForm.addEventListener("submit", function(event) {
    event.preventDefault();
    getWeather(cityInput.value);
});

// Load default Chennai weather
getWeather("Chennai");
