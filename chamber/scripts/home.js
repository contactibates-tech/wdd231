const menuButton = document.querySelector('#menu-button');
const nav = document.querySelector('#primary-nav');

menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', isOpen);
  menuButton.innerHTML = isOpen ? '&#10005;' : '&#9776;';
});

document.querySelector('#currentyear').textContent = new Date().getFullYear();
document.querySelector('#lastModified').textContent = document.lastModified;

// ========== WEATHER ==========
const API_KEY = '25848a0783fb7a686573fa86e5e2f4de'; 
const CITY = 'Cedar City,UT,US';

async function loadWeather() {
  const weatherContent = document.querySelector('#weather-content');
  try {
    // Current weather
    const currentRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(CITY)}&units=imperial&appid=${API_KEY}`
    );
    if (!currentRes.ok) throw new Error('Current weather failed');
    const current = await currentRes.json();

    // 5-day forecast (we'll take 3 days)
    const forecastRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(CITY)}&units=imperial&appid=${API_KEY}`
    );
    if (!forecastRes.ok) throw new Error('Forecast failed');
    const forecast = await forecastRes.json();

    // Extract 3 unique days (every 8th item is roughly daily at same time)
    const daily = [];
    const seen = new Set();
    for (const item of forecast.list) {
      const date = new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' });
      if (!seen.has(date) && daily.length < 3) {
        seen.add(date);
        daily.push({
          day: date,
          temp: Math.round(item.main.temp)
        });
      }
    }

    weatherContent.innerHTML = `
      <div class="current-weather">
        <p class="temp">${Math.round(current.main.temp)}°F</p>
        <p class="desc">${current.weather[0].description}</p>
      </div>
      <div class="forecast">
        <h3>3-Day Forecast</h3>
        <ul>
          ${daily.map(d => `<li><strong>${d.day}:</strong> ${d.temp}°F</li>`).join('')}
        </ul>
      </div>
    `;
  } catch (err) {
    console.error(err);
    weatherContent.innerHTML = '<p>Weather data is currently unavailable. Please check back later.</p>';
  }
}

// ========== SPOTLIGHTS ==========
async function loadSpotlights() {
  const container = document.querySelector('#spotlight-container');
  try {
    const res = await fetch('data/members.json');
    if (!res.ok) throw new Error('Members failed');
    const members = await res.json();

    // Gold (3) or Silver (2) only
    const eligible = members.filter(m => m.membership >= 2);
    if (eligible.length === 0) {
      container.innerHTML = '<p>No spotlights available.</p>';
      return;
    }

    // Randomly pick 2 or 3
    const count = Math.min(eligible.length, Math.random() < 0.5 ? 2 : 3);
    const shuffled = [...eligible].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, count);

    container.innerHTML = selected.map(member => {
      const level = member.membership === 3 ? 'Gold' : 'Silver';
      return `
        <article class="spotlight-card">
          <img src="images/${member.image}" alt="${member.name} logo" width="80" height="80">
          <h3>${member.name}</h3>
          <p class="level level-${member.membership}">${level} Member</p>
          <p>${member.address}</p>
          <p><a href="tel:${member.phone.replace(/\D/g, '')}">${member.phone}</a></p>
          <p><a href="${member.website}" target="_blank" rel="noopener">${member.website.replace(/^https?:\/\//, '')}</a></p>
        </article>
      `;
    }).join('');
  } catch (err) {
    console.error(err);
    container.innerHTML = '<p>Unable to load member spotlights.</p>';
  }
}

loadWeather();
loadSpotlights();
