import {
  renderRecentSearches,
  addToRecentSearches,
  removeFromRecentSearches,
} from "./data.js";

const screens = document.querySelectorAll(".screen");
const searchScreen = document.querySelector(".search-screen");
const settingsScreen = document.querySelector(".settings-screen");
const searchBtn = document.getElementById("search-btn");
const homeScreen = document.querySelector(".home-screen");
const forecastScreen = document.querySelector(".forecast-screen");

const searchTab = document.querySelector(".search");
const searchButton = document.querySelector(".search-btn");
const searchInput = document.getElementById("search");
const settingsTab = document.querySelector(".settings");
const homeTab = document.querySelector(".home");
const notificationBtn = document.querySelector(".notification-btn");

const forecastTab = document.querySelector(".forecast");

const backgroundContainer = document.querySelector(".background-container");
const overlay = document.querySelector(".overlay");

const hourlyScroll = document.querySelector(".hourly-scroll");
const leftChevron = document.querySelector(".scroll-chevron-left");
const rightChevron = document.querySelector(".scroll-chevron-right");

// ── Ambient star particles ──
const starsEl = document.getElementById("stars");
for (let i = 0; i < 28; i++) {
  const s = document.createElement("div");
  const size = Math.random() * 2 + 1;
  s.classList.add("star");
  s.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      top: ${Math.random() * 75}%;
      left: ${Math.random() * 100}%;
      --d: ${(Math.random() * 3 + 2).toFixed(1)}s;
      --delay: -${(Math.random() * 4).toFixed(1)}s;
    `;
  starsEl.appendChild(s);
}

// ── Rotating status messages ──
const messages = [
  "Reading the skies",
  "Fetching conditions",
  "Mapping your horizon",
  "Almost there",
];
let msgIndex = 0;
const statusEl = document.getElementById("status");

setInterval(() => {
  statusEl.style.opacity = 0;
  setTimeout(() => {
    msgIndex = (msgIndex + 1) % messages.length;
    statusEl.textContent = messages[msgIndex];
    statusEl.style.opacity = null;
  }, 400);
}, 2200);

const backgroundMap = {
  "clear-day": ["images/clear-day.jpg", "images/clear-day1.jpg"],
  "clear-night": [
    "images/clear-night.jpg",
    "images/clear-night1.jpg",
    "images/clear-night2.jpg",
  ],
  "partly-cloudy-day": "images/partly-cloudy-day.jpg",
  "partly-cloudy-night": "images/partly-cloudy-night.jpg",
  cloudy: ["images/cloudy.jpg", "images/cloudy1.jpg", "images/cloudy2.jpg"],
  rain: ["images/thunderstorms.png", "images/thunderstorms1.jpg"],
  "showers-day": "images/showers-day.jpg",
  "thunder-rain": ["images/thunderstorms.png", "images/thunderstorms1.jpg"],
  thunder: ["images/thunderstorms.png", "images/thunderstorms1.jpg"],
  snow: ["images/snow.png", "images/snow1.jpg", "images/snow2.jpg"],
  fog: ["images/fog.png", "images/fog1.jpg", "images/fog2.jpg"],
  wind: "images/windy.png",
};

function matchBreakPoint() {
  const mediaQuery = window.matchMedia("(min-width: 900px)");

  if (mediaQuery.matches) {
    return true;
  } else {
    return false;
  }
}

export function setBackground(iconString) {
  let url = backgroundMap[iconString] || "images/clear-night1.jpg";

  if (Array.isArray(backgroundMap[iconString])) {
    const index = Math.floor(Math.random() * backgroundMap[iconString].length);
    url = backgroundMap[iconString][index];
  }

  backgroundContainer.style.background = `url("${url}")`;
  backgroundContainer.style.backgroundPosition = "center";
  backgroundContainer.style.backgroundSize = "cover";

  if (matchBreakPoint()) {
    backgroundContainer.style.backgroundPosition = "center 70%";
  }
}

activateTab(homeScreen);

const nav = document.querySelector("nav");
const tabs = document.querySelectorAll(".nav-tab");
const indicator = document.getElementById("indicator");

function moveIndicator(element) {
  const rect = element.getBoundingClientRect();
  const parentRect = nav.getBoundingClientRect();

  if (matchBreakPoint()) {
    indicator.style.height = `${rect.height}px`;
    indicator.style.top = `${rect.top - parentRect.top}px`;

    indicator.style.width = `2px`;
    indicator.style.left = `unset`;
  } else {
    indicator.style.width = `${rect.width}px`;
    indicator.style.height = `${rect.height}px`;

    indicator.style.left = `${rect.left - parentRect.left}px`;
    indicator.style.top = `unset`;
  }
}

function activateTab(scrn) {
  screens.forEach((s) => {
    s.style.display = "none";
  });

  scrn === searchScreen
    ? (scrn.style.display = "flex")
    : (scrn.style.display = "block");
}

moveIndicator(document.querySelector(".nav-tab.active"));

let resizeTimeout;

window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);

  resizeTimeout = setTimeout(() => {
    moveIndicator(document.querySelector(".nav-tab.active"));
  }, 100);
});

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    moveIndicator(tab);
  });

  tab.addEventListener("click", (e) => {
    tabs.forEach((t) => {
      t.classList.remove("active");
    });

    tab.classList.add("active");
    moveIndicator(tab);

    if (tab === searchTab) {
      activateTab(searchScreen);
      searchInput.focus();
    } else if (tab === settingsTab) {
      activateTab(settingsScreen);
    } else if (tab === homeTab) {
      activateTab(homeScreen);
    } else if (tab === forecastTab) {
      activateTab(forecastScreen);
    }
  });
});

renderRecentSearches();

searchBtn.addEventListener("click", () => {
  addToRecentSearches();
});

searchInput.addEventListener("keydown", (e) => {
  if (e.code === "Enter") {
    addToRecentSearches();
  }
});

searchButton.addEventListener("click", () => {
  activateTab(searchScreen);
  moveIndicator(searchTab);
  searchInput.focus();
});

notificationBtn.addEventListener("click", () => {
  activateTab(settingsScreen);
  moveIndicator(settingsTab);
});

rightChevron.addEventListener("click", () => {
  hourlyScroll.scrollBy({
    left: 50,
    behavior: "smooth",
  });
});

leftChevron.addEventListener("click", () => {
  hourlyScroll.scrollBy({
    left: -50,
    behavior: "smooth",
  });
});

function updateHourlyChevrons() {
  const maxScroll = hourlyScroll.scrollWidth - hourlyScroll.clientWidth;
  leftChevron.style.visibility =
    hourlyScroll.scrollLeft <= 5 ? "hidden" : "visible";
  rightChevron.style.visibility =
    hourlyScroll.scrollLeft >= maxScroll - 5 ? "hidden" : "visible";
}

hourlyScroll.addEventListener("scroll", updateHourlyChevrons, {
  passive: true,
});
window.addEventListener("resize", () => {
  updateHourlyChevrons();
});

const chevronObserver = new ResizeObserver(() => {
  updateHourlyChevrons();
});

chevronObserver.observe(hourlyScroll);
