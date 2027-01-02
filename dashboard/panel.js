// Tanishqa – Alert panel (Send alert button + live status list)
// Work only in this file and inside <div id="panel"> in index.html

const DEFAULT_API_BASE = window.API_BASE_URL || "";

function getApiBase() {
  const input = document.getElementById("apiBaseInput");
  const raw = (input && input.value.trim()) || DEFAULT_API_BASE;
  return raw.replace(/\/+$/, "");
}

function getHighVillages() {
  return Array.isArray(window.highVillages) ? window.highVillages : [];
}

function renderHighVillages() {
  const list = document.getElementById("highVillagesList");
  const btn = document.getElementById("sendAlertBtn");
  if (!list || !btn) return;

  const villages = getHighVillages();
  list.innerHTML = "";

  if (villages.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No high-risk villages right now";
    list.appendChild(li);
    btn.disabled = true;
    return;
  }

  villages.forEach((villageId) => {
    const li = document.createElement("li");
    li.textContent = String(villageId);
    list.appendChild(li);
  });
  btn.disabled = false;
}

function stateColor(state) {
  const normalized = String(state || "").toLowerCase();
  if (normalized === "calling" || normalized === "retrying") return "#facc15"; // yellow
  if (normalized === "safe") return "#22c55e"; // green
  if (normalized === "escalated") return "#ef4444"; // red
  return "#f9fafb";
}

function renderStatusRows(data) {
  const tbody = document.getElementById("statusTableBody");
  const helplineBox = document.getElementById("helplineBox");
  if (!tbody) return;

  const people = Array.isArray(data) ? data : data.people || data.statuses || [];
  tbody.innerHTML = "";

  people.forEach((person) => {
    const tr = document.createElement("tr");
    const state = person.state || "unknown";
    tr.style.backgroundColor = stateColor(state);
    tr.style.color = "#111827";

    const smsSent =
      typeof person.sms_sent === "boolean"
        ? person.sms_sent ? "yes" : "no"
        : person.sms_sent || "no";

    const values = [
      person.name ?? "",
      person.village ?? person.village_id ?? "",
      state,
      person.attempts ?? 0,
      smsSent,
    ];

    values.forEach((val) => {
      const td = document.createElement("td");
      td.textContent = String(val);
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });

  if (helplineBox) {
    const alertedVillage =
      (!Array.isArray(data) && (data.helpline_village || data.alerted_108_village)) ||
      (people.find((p) => p.alerted_108)?.village ?? "");
    helplineBox.textContent = alertedVillage
      ? `108 alerted – ${alertedVillage}`
      : "108 alerted – none yet";
  }
}

async function sendAlert() {
  const base = getApiBase();
  const feedback = document.getElementById("alertFeedback");
  const villageIds = getHighVillages();

  if (!base) {
    if (feedback) feedback.textContent = "Paste Aryan's ngrok URL first.";
    return;
  }
  if (villageIds.length === 0) {
    if (feedback) feedback.textContent = "No high-risk villages to alert.";
    return;
  }

  try {
    if (feedback) feedback.textContent = "Sending alert...";
    const res = await fetch(`${base}/alert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ village_ids: villageIds }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (feedback) feedback.textContent = `Alert sent for: ${villageIds.join(", ")}`;
    await pollStatus();
  } catch (err) {
    if (feedback) feedback.textContent = `Alert failed: ${err.message}`;
  }
}

async function pollStatus() {
  const base = getApiBase();
  if (!base) return;

  try {
    const res = await fetch(`${base}/status`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    renderStatusRows(data);
  } catch {
    // Keep last rendered state if backend is temporarily offline
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("sendAlertBtn");
  if (btn) btn.addEventListener("click", sendAlert);

  const input = document.getElementById("apiBaseInput");
  if (input) {
    input.value = DEFAULT_API_BASE;
    input.addEventListener("change", pollStatus);
  }

  renderHighVillages();
  setInterval(renderHighVillages, 1000);
  pollStatus();
  setInterval(pollStatus, 2000);
});