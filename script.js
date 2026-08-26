const screens = document.querySelectorAll(".screen");
const searchScreen = document.querySelector(".search-screen");
const settingsScreen = document.querySelector(".settings-screen");
const homeScreen = document.querySelector(".home-screen");
const forecastScreen = document.querySelector(".forecast-screen");

const searchTab = document.querySelector(".search");
const searchButton = document.querySelector(".search-btn");
const searchInput = document.getElementById("search");
const settingsTab = document.querySelector(".settings");
const homeTab = document.querySelector(".home");
const notificationBtn = document.querySelector(".notification-btn");
const notificationIndicator = notificationBtn.querySelector(
  ".notification-indicator",
);
const forecastTab = document.querySelector(".forecast");

const backgroundContainer = document.querySelector(".background-container");
const overlay = document.querySelector(".overlay");

const locationToggle = document.getElementById("location-toggle");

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

// ── Simulate loader dismissal after 4s (remove in production) ──
setTimeout(() => {
  document.getElementById("loader").classList.add("done");
}, 1000);

async function fetchData() {
  try {
    // const response = await fetch(
    //   "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/Nairobi?key=TQXJMKEA84DV7SEWF47R5JWB4",
    // );
    // const data = await response.json();
    // const description = await data.description;
    // console.log(data);
  } catch (error) {
    console.error(error);
  }
}

fetchData();
activateTab(homeScreen);

const nav = document.querySelector("nav");
const tabs = document.querySelectorAll(".nav-tab");
const indicator = document.getElementById("indicator");

function matchBreakPoint() {
  const mediaQuery = window.matchMedia("(min-width: 900px)");

  if (mediaQuery.matches) {
    return true;
  } else {
    return false;
  }
}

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

searchButton.addEventListener("click", () => {
  activateTab(searchScreen);
  moveIndicator(searchTab);
  searchInput.focus();
});

notificationBtn.addEventListener("click", () => {
  activateTab(settingsScreen);
  moveIndicator(settingsTab);
});

locationToggle.addEventListener("change", (e) => {
  if (e.target.checked) {
    notificationIndicator.style.display = "none";
  } else {
    notificationIndicator.style.display = "block";
  }
});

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
    renderHourly(weatherData.days[dayIndex].hours);
  });
});

function renderHourly(hours) {
  const scroll = document.querySelector(".hourly-scroll");
  scroll.innerHTML = "";

  hours.forEach((hour) => {
    const card = document.createElement("div");
    card.classList.add("hour-card");
    card.innerHTML = `
      <span class="hour-time">${formatTime(hour.datetime)}</span>
      <img src="icons/${hour.icon}.svg" alt="" />
      <span class="hour-temp">${Math.round(hour.temp)}°</span>
    `;
    scroll.appendChild(card);
  });
}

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

// async function fetchWeather(lat, lon) {
//   try {
//     const response = await fetch(
//       `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${lat}, ${lon}?key=TQXJMKEA84DV7SEWF47R5JWB4&unitGroup=metric`,
//     );

//     const data = await response.json();
//     console.log(data);
//   } catch (error) {
//     console.error(error);
//   }
// }

// window.addEventListener("load", () => {
//   if ("geolocation" in navigator) {
//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         const lat = position.coords.latitude;
//         const lon = position.coords.longitude;

//         fetchWeather(lat, lon);
//       },
//       (error) => {
//         console.error("Location denied", error);
//       },
//     );
//   } else {
//   }
// });
