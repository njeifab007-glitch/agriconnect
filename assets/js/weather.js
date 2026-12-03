/* ==========================================================================
   AgriConnect — weather.js
   Weather & farming information interface. Uses clearly-labelled DEMO data.
   ========================================================================== */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('weatherApp');
  if (!root) return;

  /* Demo dataset (not live weather — clearly labelled in the UI) */
  const demoWeather = {
    'Bamenda, NW':   { temp: 24, cond: 'Partly Cloudy', icon: 'fa-cloud-sun', rain: 68, humidity: 78, wind: 12, soil: 'Moist', recs: ['Good week for planting maize — soil moisture is adequate.', 'Delay fertilizer application if heavy rain is expected.', 'Inspect plants for fall armyworm after the rains.'] },
    'Douala, Littoral': { temp: 29, cond: 'Thunderstorms', icon: 'fa-cloud-bolt', rain: 82, humidity: 88, wind: 18, soil: 'Wet', recs: ['Avoid field operations during storms.', 'Ensure proper drainage to prevent waterlogging.', 'Watch for fungal diseases in humid conditions.'] },
    'Yaoundé, Centre': { temp: 26, cond: 'Light Rain', icon: 'fa-cloud-rain', rain: 74, humidity: 82, wind: 10, soil: 'Moist', recs: ['Ideal conditions for transplanting vegetables.', 'Check nursery beds for excess moisture.', 'Good time for organic matter incorporation.'] },
    'Garoua, North':  { temp: 33, cond: 'Sunny', icon: 'fa-sun', rain: 20, humidity: 42, wind: 14, soil: 'Dry', recs: ['Irrigate crops early morning or late evening.', 'Provide shade for young seedlings.', 'Mulch to conserve soil moisture.'] },
    'Bafoussam, West': { temp: 22, cond: 'Cloudy', icon: 'fa-cloud', rain: 55, humidity: 72, wind: 9, soil: 'Moist', recs: ['Favourable for potato planting.', 'Monitor for late blight in cool, humid weather.', 'Apply balanced fertilizer after emergence.'] },
  };
  const forecast = [
    { d: 'Mon', icon: 'fa-cloud-sun', hi: 27, lo: 18 }, { d: 'Tue', icon: 'fa-cloud-rain', hi: 25, lo: 17 },
    { d: 'Wed', icon: 'fa-cloud-bolt', hi: 24, lo: 17 }, { d: 'Thu', icon: 'fa-cloud-sun', hi: 28, lo: 19 },
    { d: 'Fri', icon: 'fa-sun', hi: 30, lo: 20 }, { d: 'Sat', icon: 'fa-cloud', hi: 26, lo: 18 },
    { d: 'Sun', icon: 'fa-cloud-rain', hi: 24, lo: 17 },
  ];

  const selector = document.getElementById('weatherLocation');

  function render(loc) {
    const w = demoWeather[loc] || demoWeather['Bamenda, NW'];
    document.getElementById('wTemp').textContent = w.temp + '°';
    document.getElementById('wCond').textContent = w.cond;
    document.getElementById('wLocation').textContent = loc;
    document.getElementById('wIcon').className = `fa-solid ${w.icon} w-ico`;
    document.getElementById('wRain').textContent = w.rain + '%';
    document.getElementById('wHumidity').textContent = w.humidity + '%';
    document.getElementById('wWind').textContent = w.wind + ' km/h';
    document.getElementById('wSoil').textContent = w.soil;
    document.getElementById('wUpdated').textContent = new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

    document.getElementById('forecastGrid').innerHTML = forecast.map((f) => `
      <div class="forecast-day">
        <div class="fd-day">${f.d}</div>
        <i class="fa-solid ${f.icon}"></i>
        <div class="fd-temp">${f.hi}° <small>${f.lo}°</small></div>
      </div>`).join('');

    document.getElementById('farmingRecs').innerHTML = w.recs.map((r) => `
      <div class="notice"><i class="fa-solid fa-lightbulb"></i><span>${AC.escape(r)}</span></div>`).join('');
  }

  selector && selector.addEventListener('change', (e) => render(e.target.value));
  render(selector ? selector.value : 'Bamenda, NW');
});
