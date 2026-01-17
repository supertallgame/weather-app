// NOTE: This API key is visible in the browser if you publish the site.
const API_KEY = "1f1b7aff6bda4ddea1f100200252804";
const BASE_URL = "https://api.weatherapi.com/v1/current.json";

const $q = document.getElementById("q");
const $btn = document.getElementById("btn");
const $btnGeo = document.getElementById("btnGeo");
const $status = document.getElementById("status");
const $error = document.getElementById("error");
const $result = document.getElementById("result");

function setLoading(on) {
    $status.hidden = !on;
    $btn.disabled = on;
    $btnGeo.disabled = on;
}

function showError(msg) {
    $error.textContent = msg || "";
}

function iconUrl(iconPath) {
    if (!iconPath) return "";
    return iconPath.startsWith("//") ? ("https:" + iconPath) : iconPath;
}

function render(data) {
    const loc = data.location;
    const cur = data.current;

    const icon = iconUrl(cur?.condition?.icon);
    const cond = cur?.condition?.text ?? "—";

    $result.innerHTML = `
    <div class="top">
      <div>
        <h2 style="margin:0;">
          ${loc.name}${loc.region ? ", " + loc.region : ""}, ${loc.country}
        </h2>
        <div class="muted" style="margin-top:6px;">
          Updated: ${cur.last_updated ?? "—"} • Local time: ${loc.localtime ?? "—"}
        </div>
      </div>
      <div class="temp">
        <div class="big">${cur.temp_c}°C</div>
        <div class="sub">${cur.temp_f}°F</div>
      </div>
    </div>

    <div class="row">
      ${icon ? `<img alt="" src="${icon}" width="48" height="48" />` : ""}
      <div style="font-size:18px; font-weight:700;">${cond}</div>
    </div>

    <div class="grid">
      <div class="kpi"><b>Humidity</b>${cur.humidity}%</div>
      <div class="kpi"><b>Feels like</b>${cur.feelslike_c}°C</div>
      <div class="kpi"><b>Wind</b>${cur.wind_kph} kph (${cur.wind_dir})</div>
      <div class="kpi"><b>Pressure</b>${cur.pressure_mb} mb</div>
      <div class="kpi"><b>Cloud cover</b>${cur.cloud}%</div>
      <div class="kpi"><b>UV</b>${cur.uv}</div>
      <div class="kpi"><b>Visibility</b>${cur.vis_km} km</div>
      <div class="kpi"><b>Gust</b>${cur.gust_kph} kph</div>
      <div class="kpi"><b>Precip</b>${cur.precip_mm} mm</div>
    </div>
  `;

    $result.hidden = false;
}

async function fetchWeather(query) {
    setLoading(true);
    showError("");
    $result.hidden = true;

    try {
        const url =
            `${BASE_URL}?key=${encodeURIComponent(API_KEY)}` +
            `&q=${encodeURIComponent(query)}` +
            `&aqi=yes`;

        const res = await fetch(url);
        const data = await res.json();

        if (!res.ok) {
            const msg = data?.error?.message || `Request failed (${res.status})`;
            throw new Error(msg);
        }

        localStorage.setItem("lastQuery", query);
        render(data);
    } catch (e) {
        showError(e?.message || "Something went wrong.");
    } finally {
        setLoading(false);
    }
}

$btn.addEventListener("click", () => {
    const query = $q.value.trim();
    if (!query) return showError("Please enter a city or lat,lon.");
    fetchWeather(query);
});

$q.addEventListener("keydown", (e) => {
    if (e.key === "Enter") $btn.click();
});

$btnGeo.addEventListener("click", () => {
    showError("");
    if (!navigator.geolocation) return showError("Geolocation is not supported by this browser.");

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            setLoading(false);
            const query = `${pos.coords.latitude},${pos.coords.longitude}`;
            $q.value = query;
            fetchWeather(query);
        },
        (err) => {
            setLoading(false);
            showError(err?.message || "Could not get your location.");
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
});

// restore last query
const last = localStorage.getItem("lastQuery");
if (last) $q.value = last;
