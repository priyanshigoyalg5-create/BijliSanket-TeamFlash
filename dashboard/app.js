const map = L.map('map').setView([20.5, 85.0], 7);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

L.circleMarker([20.30, 85.82], { radius: 10, color: 'red', fillOpacity: 0.7 })
  .addTo(map).bindPopup('Test village');