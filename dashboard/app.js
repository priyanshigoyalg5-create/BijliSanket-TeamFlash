// ===== Priyanshi – Map =====
const map = L.map('map').setView([20.5, 85.0], 7);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

const COLORS = { high: '#d32f2f', medium: '#f57c00', low: '#388e3c' };
const VILLAGES_FILE = '../data/villages.csv';
const RISK_FILE = '../model/risk_replay.csv';

let villages = {};
let riskByTime = {};
let timesteps = [];
window.highVillages = [];   // Tanishqa's panel reads this

function parseCSV(text) {
  const [head, ...rows] = text.trim().split(/\r?\n/);
  const keys = head.split(',').map(k => k.trim());
  return rows.map(r => {
    const vals = r.split(',');
    const obj = {};
    keys.forEach((k, i) => obj[k] = (vals[i] || '').trim());
    return obj;
  });
}

async function loadData() {
  const vText = await (await fetch(VILLAGES_FILE)).text();
  parseCSV(vText).forEach(v => {
    const marker = L.circleMarker([+v.lat, +v.lon], {
      radius: 12, color: '#333', weight: 1, fillColor: COLORS.low, fillOpacity: 0.85
    }).addTo(map);
    villages[v.village_id] = { ...v, marker };
  });

  const rText = await (await fetch(RISK_FILE)).text();
    parseCSV(rText).forEach(r => {
    r.timestamp = r.timestamp || r.time || r.datetime || r.valid_time;
    r.village_id = r.village_id || r.village || r.id;
    if (!r.timestamp) return;
    (riskByTime[r.timestamp] ||= []).push(r);
  });
  console.log('Timesteps found:', Object.keys(riskByTime));
  timesteps = Object.keys(riskByTime).sort();

  const slider = document.getElementById('timeSlider');
  slider.max = timesteps.length - 1;
  slider.addEventListener('input', () => showTime(+slider.value));
  showTime(0);
}

function showTime(i) {
  const t = timesteps[i];
  document.getElementById('timeLabel').textContent = t.slice(11, 16);
  window.highVillages = [];

  riskByTime[t].forEach(r => {
    const v = villages[r.village_id];
    if (!v) return;
    v.marker.setStyle({ fillColor: COLORS[r.level] || COLORS.low });
    v.marker.bindPopup(`<b>${v.name}</b><br>Risk: ${(+r.risk * 100).toFixed(0)}%<br>Level: ${r.level}`);
    if (r.level === 'high') window.highVillages.push(r.village_id);
  });

  document.dispatchEvent(new CustomEvent('highVillagesChanged', { detail: window.highVillages }));
}

let playing = null;
document.getElementById('playBtn').addEventListener('click', () => {
  const btn = document.getElementById('playBtn');
  const slider = document.getElementById('timeSlider');
  if (playing) { clearInterval(playing); playing = null; btn.textContent = '▶ Play'; return; }
  btn.textContent = '⏸ Pause';
  playing = setInterval(() => {
    let i = +slider.value + 1;
    if (i >= timesteps.length) i = 0;
    slider.value = i;
    showTime(i);
  }, 2000);
});

loadData();