import { mockData } from "./mockData.js";
import { setBackground } from "./script.js";

const searchInput = document.getElementById("search");
const recentSearchesContainer = document.querySelector(
  ".recent-searches-container",
);

const locationToggle = document.getElementById("location-toggle");
const notificationBtn = document.querySelector(".notification-btn");
const notificationIndicator = notificationBtn.querySelector(
  ".notification-indicator",
);
const modal = document.querySelector(".modal");

function showModal(text) {
  document.querySelector(".modal-container").classList.add("show-modal");
  modal.textContent = text;
  setTimeout(() => {
    document.querySelector(".modal-container").classList.remove("show-modal");
  }, 7000);
}

const DEV_MODE = false;

async function fetchData(location = "Nairobi") {
  try {
    if (DEV_MODE) {
      // console.log("using mock data");
      showModal("Using mock data");

      document.getElementById("loader").classList.add("done");
      renderHomeTab(mockData);
      renderDailyForecast(mockData);
      document.querySelector(".location-tag").textContent =
        `${mockData.address}`;

      return;
    }

    const cacheKey = `weather_${location}`;
    const cached = sessionStorage.getItem(cacheKey);

    if (cached) {
      showModal("Using cached data");
      document.getElementById("loader").classList.add("done");
      setBackground(JSON.parse(cached).currentConditions.icon);
      renderHomeTab(JSON.parse(cached));
      renderDailyForecast(JSON.parse(cached));
      return;
    }

    const today = new Date();
    const from = new Date(today);
    from.setDate(today.getDate() - 5);
    const to = new Date(today);
    to.setDate(today.getDate() + 15);

    const fromStr = from.toISOString().split("T")[0];
    const toStr = to.toISOString().split("T")[0];

    const response = await fetch(
      `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}/${fromStr}/${toStr}?key=TQXJMKEA84DV7SEWF47R5JWB4&unitGroup=metric`,
    );

    if (!response.ok) {
      const errorText = await response.text(); // read as text, not JSON
      console.error(`API error ${response.status}: ${errorText}`);
      return; // stop here, don't try to parse
    }

    const data = await response.json();
    // console.log(data);

    sessionStorage.setItem(cacheKey, JSON.stringify(data));
    setBackground(data.currentConditions.icon);
    // ── Simulate loader dismissal after 4s (remove in production) ──

    document.getElementById("loader").classList.add("done");
    renderHomeTab(data);
    renderDailyForecast(data);
    document.querySelector(".location-tag").textContent = `${data.address}`;
  } catch (error) {
    console.error(error);
  }
}

function getPrevious5Hours(data) {
  const now = new Date();
  const currentHour = now.getHours();
  const todayHours = data.days[5].hours; // index 5 = today

  const currentIndex = todayHours.findIndex((hour) => {
    return parseInt(hour.datetime) === currentHour;
  });

  const start = Math.max(0, currentIndex - 5);
  return todayHours.slice(start, currentIndex);
}

function getPrevious5Days(data) {
  // days 0-4 are the 5 days before today
  return data.days.slice(0, 5);
}

function getNext7days(data) {
  return data.days.slice(5, 12);
}

function getDayName(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "long" });
}

function renderHomeTab(data) {
  const customDescription = buildDescription(data.days[5]); // index 5 = today

  const prevHours = getPrevious5Hours(data);
  const prevDays = getPrevious5Days(data);

  document.querySelector(".weather-data").innerHTML = `
    <div class="condition-overview">
      <p class="condition">${data.days[5].conditions}</p>
      <p class="condition-description">${customDescription}</p>
    </div>
    <div class="forecast-card">
      <p class="title">Hourly weather forecast</p>
      <div class="row">
        ${prevHours
          .map(
            (hour) => `
          <div class="hour">
            <img src="icons/${hour.icon}.svg" />
            <p class="time">${hour.datetime.slice(0, 5)}</p>
            <p class="temperature">${Math.round(hour.temp)}<sup>0</sup></p>
          </div>
        `,
          )
          .join("")}
      </div>
      <div class="daily-forecast-container">
        ${prevDays
          .map(
            (day) => `
          <div class="daily-forecast">
            <div class="left">
              <img src="icons/${day.icon}.svg" />
              <div class="text">
                <p>${getDayName(day.datetime)}</p>
                <p class="description">${day.conditions}</p>
              </div>
            </div>
            <div class="right">
              <div class="high">
                <img src="icons/arrow-up.svg" />
                ${Math.round(day.tempmax)}<sup>0</sup>
              </div>
              <div class="low">
                <img src="icons/arrow-down.svg" />
                ${Math.round(day.tempmin)}<sup>0</sup>
              </div>
            </div>
          </div>
        `,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderDailyForecast(data) {
  const next7Days = getNext7days(data);
  document.querySelector(".forecast-panel .daily-forecast").innerHTML = `
    <h3 class="section-title">7-Day Forecast</h3>
    ${next7Days
      .map(
        (day, index) => `
      <div class="day-row ${index === 0 ? "active" : ""}" data-day="${index}">
        <span class="day-name">${getDayName(day.datetime)}</span>
        <img class="day-icon" src="icons/${day.icon}.svg" />
        <span class="day-condition">${day.conditions}</span>
        <div class="day-temps">
          <span class="temp-high">↑ ${Math.round(day.tempmax)}°</span>
          <span class="temp-low">↓ ${Math.round(day.tempmin)}°</span>
        </div>
      </div>
    `,
      )
      .join("")}
  `;

  renderHourlyScroll(data.days[0]);

  document.querySelectorAll(".day-row").forEach((row) => {
    row.addEventListener("click", () => {
      // update active state
      document
        .querySelectorAll(".day-row")
        .forEach((r) => r.classList.remove("active"));
      row.classList.add("active");

      // get which day was clicked
      const dayIndex = row.dataset.day;

      // update the label
      document.querySelector(".selected-day-label").textContent =
        row.querySelector(".day-name").textContent;

      // re-render hourly cards for that day
      renderHourlyScroll(data.days[dayIndex]);
    });
  });
}

function renderHourlyScroll(day) {
  document.querySelector(".hourly-breakdown .hourly-scroll").innerHTML =
    day.hours
      .map(
        (hour) => `
    <div class="hour-card">
      <span class="hour-time">${hour.datetime.slice(0, 5)}</span>
      <img src="icons/${hour.icon}.svg" />
      <span class="hour-temp">${Math.round(hour.temp)}°</span>
    </div>
  `,
      )
      .join("");
}

function buildDescription(day) {
  const windDirection = getWindDirection(day.winddir); // convert degrees to N/S/E/W
  const precip =
    day.precipprob > 0
      ? `${day.precipprob}% chance of precipitation.`
      : "No precipitation expected.";

  return `${day.description} High around ${day.tempmax}°, low ${day.tempmin}°.
          Wind from the ${windDirection} at ${day.windspeed}km/h.
          ${precip}`;
}

// convert wind degrees to compass direction
function getWindDirection(degrees) {
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
}

function geoFindWeather() {
  function success(position) {
    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;

    fetchData(`${latitude}, ${longitude}`);
    locationToggle.checked = true;
    toggleNotificationIndictaor();
  }

  if (!navigator.geolocation) {
    showModal("Geolocation is not supported on your browser");
    locationToggle.checked = false;
    toggleNotificationIndictaor();
  } else {
    navigator.geolocation.getCurrentPosition(success, (err) => {
      if (err.code === 2) {
        showModal("No network - falling back to default location");
      } else if (err.code === 1) {
        // console.log("Location access denied by user");
        locationToggle.checked = false;
        showModal("Location access denied by user");
      }
    });
  }
}

window.addEventListener("load", () => {
  geoFindWeather();
});

const recentSearches = JSON.parse(localStorage.getItem("recentSearches")) || [];

export function addToRecentSearches() {
  if (!searchInput.value.trim()) {
    return;
  }

  const searchTerm = searchInput.value.toLowerCase().trim();
  document.getElementById("loader").classList.remove("done");
  fetchData(searchTerm);
  if (recentSearches.includes(searchTerm)) {
    return;
  }

  recentSearches.push(searchTerm);
  localStorage.setItem("recentSearches", JSON.stringify(recentSearches));

  renderRecentSearches();
  searchInput.value = "";
}

export function removeFromRecentSearches(btn) {
  const index = Number(btn.getAttribute("data-index"));

  btn.closest(".recent-searches-container li").classList.add("slide-out");

  setTimeout(() => {
    recentSearches.splice(index, 1);
    localStorage.setItem("recentSearches", JSON.stringify(recentSearches));

    renderRecentSearches();
  }, 500);
}

export function renderRecentSearches() {
  if (recentSearches.length === 0) {
    recentSearchesContainer.innerHTML = `
      <h3>From your recent searches</h3>
      <p class="no-search">Destinations you search will appear here.</p>
    `;
    return; // stop here, no list to render
  }

  // build the whole HTML in one go, never use +=
  recentSearchesContainer.innerHTML = `
    <h3>From your recent searches</h3>
    <ul>
      ${recentSearches
        .map(
          (searchTerm, index) => `
          <li class="search-row">
            <div>
              <img src="icons/clock.svg" />
              <span>${searchTerm}</span>
            </div>
            <button class="delete-search-term" data-index="${index}">
              <img src="icons/delete.svg" />
            </button>
          </li>
        `,
        )
        .join("")}
    </ul>
  `;
}

// event delegation — one listener on the container, works for all buttons
// including ones created after initial render
recentSearchesContainer.addEventListener("click", (e) => {
  const btn = e.target.closest(".delete-search-term");
  const searchStrings = e.target.closest(".search-row");
  if (btn) {
    removeFromRecentSearches(btn);
  }

  if (searchStrings) {
    fetchData(searchStrings.textContent.toLowerCase().trim());
  }
});

function toggleNotificationIndictaor() {
  if (locationToggle.checked) {
    notificationIndicator.style.display = "none";
  } else {
    notificationIndicator.style.display = "block";
  }
}

locationToggle.addEventListener("change", (e) => {
  if (e.target.checked) {
    geoFindWeather();
  }

  toggleNotificationIndictaor();
});
