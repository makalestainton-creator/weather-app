Looking at the Visual Crossing response structure, here's exactly where everything lives:

```js
data.currentConditions; // current moment
data.days; // array of 15 days
data.days[0].hours; // array of 24 hours for that day
```

---

## Previous 5 hours

`data.days[0].hours` gives you all 24 hours of today. You need to find the current hour's index and grab the 5 before it:

```js
function getPrevious5Hours(data) {
  const now = new Date();
  const currentHour = now.getHours(); // e.g. 17 for 5PM

  const todayHours = data.days[0].hours;

  // find current hour index in the hours array
  const currentIndex = todayHours.findIndex((hour) => {
    return parseInt(hour.datetime) === currentHour;
    // hour.datetime comes as "17:00:00", parseInt gives 17
  });

  // slice 5 hours before current, handle edge case at start of day
  const start = Math.max(0, currentIndex - 5);
  return todayHours.slice(start, currentIndex);
}
```

Each hour object has:

```js
{
  datetime: "17:00:00",
  temp: 21,
  conditions: "Partly cloudy",
  icon: "partly-cloudy-day",
  precipprob: 20,
  windspeed: 6.2,
}
```

---

## Previous 5 days

`data.days` is ordered from today forward. So previous days aren't directly in the response — Visual Crossing's free timeline endpoint gives you **today + future days**, not historical ones unless you request a date range.

To get previous days you need to adjust your fetch URL to start from 5 days ago:

```js
function fetchWeather(location) {
  const today = new Date();

  // build date strings for 5 days ago and 15 days ahead
  const from = new Date(today);
  from.setDate(today.getDate() - 5);

  const to = new Date(today);
  to.setDate(today.getDate() + 15);

  const fromStr = from.toISOString().split("T")[0]; // "2026-08-24"
  const toStr = to.toISOString().split("T")[0]; // "2026-09-13"

  return fetch(
    `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}/${fromStr}/${toStr}?key=YOUR_KEY&unitGroup=metric`,
  ).then((r) => r.json());
}
```

Now `data.days` will be a 20-day array. Find today's index and slice around it:

```js
function getPrevious5Days(data) {
  const todayStr = new Date().toISOString().split("T")[0]; // "2026-08-29"

  const todayIndex = data.days.findIndex((day) => day.datetime === todayStr);

  // 5 days before today
  return data.days.slice(todayIndex - 5, todayIndex);
}

function getNext15Days(data) {
  const todayStr = new Date().toISOString().split("T")[0];
  const todayIndex = data.days.findIndex((day) => day.datetime === todayStr);

  // today + next 14
  return data.days.slice(todayIndex, todayIndex + 15);
}
```

---

## Plugging into your render functions

```js
const weatherData = await fetchWeather(location);

const prevHours = getPrevious5Hours(weatherData);
const prevDays = getPrevious5Days(weatherData);
const nextDays = getNext15Days(weatherData);

// render hourly cards
renderHourly(prevHours);

// render day cards — same structure as your existing day-row rendering
renderDays(prevDays);
```

Each `day` object has everything your forecast cards need:

```js
day.datetime; // "2026-08-29" — format this to "Monday", "Tuesday" etc
day.icon; // maps to your icon SVGs
day.conditions; // "Rain", "Partly cloudy"
day.tempmax; // high ↑
day.tempmin; // low ↓
```

To convert `day.datetime` to a day name:

```js
function getDayName(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "long" });
  // "Monday", "Tuesday" etc
}
```
---



{queryCost: 1, latitude: -0.7142048, longitude: 37.1573373, resolvedAddress: '-0.7142048, 37.1573373', address: '-0.7142048, 37.1573373', …}
address
: 
"-0.7142048, 37.1573373"
alerts
: 
[]
currentConditions
: 
cloudcover
: 
36.2
conditions
: 
"Partially cloudy"
datetime
: 
"16:00:00"
datetimeEpoch
: 
1788008400
dew
: 
47.2
feelslike
: 
74.5
humidity
: 
38
icon
: 
"partly-cloudy-day"
moonphase
: 
0.54
precip
: 
0
precipprob
: 
0
preciptype
: 
null
pressure
: 
1024
snow
: 
0
snowdepth
: 
0
solarenergy
: 
2.6
solarradiation
: 
720
source
: 
"obs"
stations
: 
(4) ['HKJK', 'HKEM', 'E1071', 'HKNI']
sunrise
: 
"06:29:31"
sunriseEpoch
: 
1787974171
sunset
: 
"18:35:20"
sunsetEpoch
: 
1788017720
temp
: 
74.5
uvindex
: 
7
visibility
: 
6.2
winddir
: 
136
windgust
: 
10.1
windspeed
: 
8.8
[[Prototype]]
: 
Object
days
: 
Array(15)
0
: 
cloudcover
: 
57.4
conditions
: 
"Partially cloudy"
datetime
: 
"2026-08-29"
datetimeEpoch
: 
1787950800
description
: 
"Partly cloudy throughout the day with a chance of rain."
dew
: 
48.1
feelslike
: 
66.4
feelslikemax
: 
83.1
feelslikemin
: 
54.6
hours
: 
Array(24)
0
: 
cloudcover
: 
5.1
conditions
: 
"Clear"
datetime
: 
"00:00:00"
datetimeEpoch
: 
1787950800
dew
: 
49.9
feelslike
: 
58.9
humidity
: 
72.03
icon
: 
"clear-night"
precip
: 
0
precipprob
: 
0
preciptype
: 
null
pressure
: 
1021
severerisk
: 
0
snow
: 
0
snowdepth
: 
0
solarenergy
: 
0
solarradiation
: 
0
source
: 
"obs"
stations
: 
['HKNI']
temp
: 
58.9
uvindex
: 
0
visibility
: 
6.2
winddir
: 
100
windgust
: 
2
windspeed
: 
3.4
[[Prototype]]
: 
Object
1
: 
{datetime: '01:00:00', datetimeEpoch: 1787954400, temp: 58, feelslike: 58, humidity: 76.91, …}
2
: 
{datetime: '02:00:00', datetimeEpoch: 1787958000, temp: 56.2, feelslike: 56.2, humidity: 84.66, …}
3
: 
{datetime: '03:00:00', datetimeEpoch: 1787961600, temp: 56.5, feelslike: 56.5, humidity: 82.97, …}
4
: 
{datetime: '04:00:00', datetimeEpoch: 1787965200, temp: 56.4, feelslike: 56.4, humidity: 84.32, …}
5
: 
{datetime: '05:00:00', datetimeEpoch: 1787968800, temp: 56.4, feelslike: 56.4, humidity: 82.91, …}
6
: 
{datetime: '06:00:00', datetimeEpoch: 1787972400, temp: 55.9, feelslike: 55.9, humidity: 81.8, …}
7
: 
{datetime: '07:00:00', datetimeEpoch: 1787976000, temp: 54.6, feelslike: 54.6, humidity: 85.33, …}
8
: 
{datetime: '08:00:00', datetimeEpoch: 1787979600, temp: 58.1, feelslike: 58.1, humidity: 76.59, …}
9
: 
{datetime: '09:00:00', datetimeEpoch: 1787983200, temp: 61.2, feelslike: 61.2, humidity: 67.53, …}
10
: 
{datetime: '10:00:00', datetimeEpoch: 1787986800, temp: 65.9, feelslike: 65.9, humidity: 56.33, …}
11
: 
{datetime: '11:00:00', datetimeEpoch: 1787990400, temp: 68.1, feelslike: 68.1, humidity: 48.74, …}
12
: 
{datetime: '12:00:00', datetimeEpoch: 1787994000, temp: 71.5, feelslike: 71.5, humidity: 40.59, …}
13
: 
{datetime: '13:00:00', datetimeEpoch: 1787997600, temp: 73.3, feelslike: 73.3, humidity: 39.47, …}
14
: 
{datetime: '14:00:00', datetimeEpoch: 1788001200, temp: 75.1, feelslike: 75.1, humidity: 36.14, …}
15
: 
{datetime: '15:00:00', datetimeEpoch: 1788004800, temp: 75.6, feelslike: 75.6, humidity: 36.85, …}
16
: 
{datetime: '16:00:00', datetimeEpoch: 1788008400, temp: 86.3, feelslike: 83.1, humidity: 21.34, …}
17
: 
{datetime: '17:00:00', datetimeEpoch: 1788012000, temp: 84.3, feelslike: 81.7, humidity: 23.53, …}
18
: 
{datetime: '18:00:00', datetimeEpoch: 1788015600, temp: 81.2, feelslike: 79.8, humidity: 27.26, …}
19
: 
{datetime: '19:00:00', datetimeEpoch: 1788019200, temp: 76, feelslike: 76, humidity: 33.27, …}
20
: 
{datetime: '20:00:00', datetimeEpoch: 1788022800, temp: 72.8, feelslike: 72.8, humidity: 38.37, …}
21
: 
{datetime: '21:00:00', datetimeEpoch: 1788026400, temp: 69.2, feelslike: 69.2, humidity: 44.26, …}
22
: 
{datetime: '22:00:00', datetimeEpoch: 1788030000, temp: 65.4, feelslike: 65.4, humidity: 50.42, …}
23
: 
{datetime: '23:00:00', datetimeEpoch: 1788033600, temp: 63.4, feelslike: 63.4, humidity: 54.03, …}
length
: 
24
[[Prototype]]
: 
Array(0)
humidity
: 
56.1
icon
: 
"partly-cloudy-day"
moonphase
: 
0.54
precip
: 
0
precipcover
: 
0
precipprob
: 
77
preciptype
: 
null
pressure
: 
1023.3
severerisk
: 
0
snow
: 
0
snowdepth
: 
0
solarenergy
: 
27.6
solarradiation
: 
319.2
source
: 
"comb"
stations
: 
(4) ['HKJK', 'HKEM', 'HKNW', 'HKNI']
sunrise
: 
"06:29:31"
sunriseEpoch
: 
1787974171
sunset
: 
"18:35:20"
sunsetEpoch
: 
1788017720
temp
: 
66.7
tempmax
: 
86.3
tempmin
: 
54.6
uvindex
: 
10
visibility
: 
9.1
winddir
: 
119.3
windgust
: 
22.8
windspeed
: 
12.5
[[Prototype]]
: 
Object
1
: 
{datetime: '2026-08-30', datetimeEpoch: 1788037200, tempmax: 84.6, tempmin: 57.6, temp: 68.3, …}
2
: 
{datetime: '2026-08-31', datetimeEpoch: 1788123600, tempmax: 80, tempmin: 61.2, temp: 69.1, …}
3
: 
{datetime: '2026-09-01', datetimeEpoch: 1788210000, tempmax: 86.8, tempmin: 62, temp: 72.5, …}
4
: 
{datetime: '2026-09-02', datetimeEpoch: 1788296400, tempmax: 88.1, tempmin: 56.7, temp: 71.1, …}
5
: 
{datetime: '2026-09-03', datetimeEpoch: 1788382800, tempmax: 87.7, tempmin: 56.7, temp: 70.4, …}
6
: 
{datetime: '2026-09-04', datetimeEpoch: 1788469200, tempmax: 88.8, tempmin: 58.9, temp: 71.6, …}
7
: 
{datetime: '2026-09-05', datetimeEpoch: 1788555600, tempmax: 86.1, tempmin: 62.7, temp: 72.3, …}
8
: 
{datetime: '2026-09-06', datetimeEpoch: 1788642000, tempmax: 89.9, tempmin: 56.7, temp: 72.3, …}
9
: 
{datetime: '2026-09-07', datetimeEpoch: 1788728400, tempmax: 91.1, tempmin: 57.1, temp: 73, …}
10
: 
{datetime: '2026-09-08', datetimeEpoch: 1788814800, tempmax: 90.9, tempmin: 58.6, temp: 71.8, …}
11
: 
{datetime: '2026-09-09', datetimeEpoch: 1788901200, tempmax: 89.5, tempmin: 61.1, temp: 73, …}
12
: 
{datetime: '2026-09-10', datetimeEpoch: 1788987600, tempmax: 87.3, tempmin: 57.6, temp: 72.5, …}
13
: 
{datetime: '2026-09-11', datetimeEpoch: 1789074000, tempmax: 88.4, tempmin: 64.8, temp: 74, …}
14
: 
{datetime: '2026-09-12', datetimeEpoch: 1789160400, tempmax: 87.5, tempmin: 66.1, temp: 74.9, …}
length
: 
15
[[Prototype]]
: 
Array(0)
description
: 
"Similar temperatures continuing with a chance of rain multiple days."
latitude
: 
-0.7142048
longitude
: 
37.1573373
queryCost
: 
1
resolvedAddress
: 
"-0.7142048, 37.1573373"
stations
: 
{HKEM: {…}, HKJK: {…}, HKNW: {…}, E1071: {…}, HKNI: {…}}
timezone
: 
"Africa/Nairobi"
tzoffset
: 
3