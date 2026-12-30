// Information about each nutrient
const nutrients = [
  { id: "n",  name: "Nitrogen",   symptom: "Older (lower) leaves turn pale yellow.", fix: "Add compost or urea." },
  { id: "p",  name: "Phosphorus", symptom: "Older leaves turn dark or purple. Growth is slow.", fix: "Add bone meal or DAP." },
  { id: "k",  name: "Potassium",  symptom: "Edges of older leaves turn brown and look burnt.", fix: "Add potash (MOP)." },
  { id: "mg", name: "Magnesium",  symptom: "Older leaves turn yellow but the veins stay green.", fix: "Add Epsom salt." },
  { id: "ca", name: "Calcium",    symptom: "New (top) leaves are curled and small.", fix: "Add gypsum or lime." },
  { id: "fe", name: "Iron",       symptom: "New leaves turn yellow but the veins stay green.", fix: "Add chelated iron." },
  { id: "s",  name: "Sulphur",    symptom: "New leaves turn evenly pale yellow.", fix: "Add gypsum or ammonium sulphate." }
];

const LOW = 60;     // below this = deficiency
const SEVERE = 30;  // below this = severe deficiency

const slidersBox = document.getElementById("sliders");
const daysInput = document.getElementById("days");
const plant = document.getElementById("plant");

// Create one slider for each nutrient
nutrients.forEach(function (item) {
  slidersBox.innerHTML += `
    <label for="${item.id}">${item.name}: <b id="${item.id}Value">100</b>%</label>
    <input type="range" id="${item.id}" min="0" max="100" value="100">`;
});

// Read all slider values into one object, like { n: 100, p: 40, ... }
function getLevels() {
  const levels = {};
  nutrients.forEach(function (item) {
    levels[item.id] = Number(document.getElementById(item.id).value);
    document.getElementById(item.id + "Value").textContent = levels[item.id];
  });
  return levels;
}

// Draw one leaf. isNew = true for top leaves.
function drawLeaf(x, y, side, isNew, levels, size) {
  const low = id => levels[id] < LOW;
  let fill = "#43a047";
  let vein = "#2e7d32";
  let edge = "none";

  if (isNew) {
    if (low("s")) fill = "#dce775";
    if (low("fe")) { fill = "#fff176"; vein = "#2e7d32"; }
    if (low("ca")) size = size * 0.6;
  } else {
    if (low("p")) fill = "#6a3d7c";
    if (low("n")) { fill = "#e6d96a"; vein = "#b5a642"; }
    if (low("mg")) { fill = "#f4e04d"; vein = "#2e7d32"; }
    if (low("k")) edge = "#8d5524";
  }

  const curl = isNew && low("ca") ? 35 : -15;

  return `
    <g transform="translate(${x} ${y}) scale(${side * size} ${size}) rotate(${curl})">
      <path d="M0 0 Q35 -35 85 0 Q35 35 0 0 Z" fill="${fill}" stroke="${edge}" stroke-width="7"/>
      <path d="M0 0 L75 0 M20 0 L38 -13 M20 0 L38 13 M45 0 L61 -10 M45 0 L61 10"
            stroke="${vein}" stroke-width="2.5" fill="none"/>
    </g>`;
}

// Draw the whole plant
function drawPlant(levels, days, health) {
  // Poor health means slower growth
  const growth = (days / 60) * (0.4 + 0.6 * health / 100);
  const height = 60 + 200 * growth;
  const size = 0.5 + 0.7 * growth;
  const top = 290 - height;

  let svg = `<line x1="150" y1="290" x2="150" y2="${top}" stroke="#558b2f" stroke-width="7"/>`;

  // 3 pairs of leaves: the lower two are old, the top one is new
  [0.3, 0.6, 0.95].forEach(function (position, i) {
    const y = 290 - height * position;
    const isNew = i === 2;
    svg += drawLeaf(150, y, 1, isNew, levels, size);
    svg += drawLeaf(150, y, -1, isNew, levels, size);
  });

  // Pot and soil
  svg += `<path d="M90 290 H210 L195 350 H105 Z" fill="#bf6b45"/>
          <ellipse cx="150" cy="290" rx="60" ry="9" fill="#5d4037"/>`;

  plant.innerHTML = svg;
}

// Show which nutrients are missing
function showReport(levels) {
  const problems = nutrients.filter(item => levels[item.id] < LOW);
  const report = document.getElementById("report");

  if (problems.length === 0) {
    report.innerHTML = `<div class="good">No deficiency found. The plant is healthy.</div>`;
    return;
  }

  report.innerHTML = problems.map(function (item) {
    const severe = levels[item.id] < SEVERE;
    return `
      <div class="problem ${severe ? "severe" : ""}">
        <h3 style="margin-top:0">${item.name} deficiency (${severe ? "severe" : "mild"})</h3>
        <p><b>Signs:</b> ${item.symptom}</p>
        <p><b>Fix:</b> ${item.fix}</p>
      </div>`;
  }).join("");
}

// Health goes down for every nutrient that is below the limit
function getHealth(levels) {
  let health = 100;
  nutrients.forEach(function (item) {
    if (levels[item.id] < LOW) {
      health -= (LOW - levels[item.id]) / 3;
    }
  });
  return Math.max(0, Math.round(health));
}

// Runs every time a slider moves
function update() {
  const levels = getLevels();
  const days = Number(daysInput.value);
  const health = getHealth(levels);

  document.getElementById("daysValue").textContent = days;
  document.getElementById("healthText").textContent = health + "%";

  const bar = document.getElementById("healthBar");
  bar.style.width = health + "%";
  bar.style.background = health > 70 ? "#2e7d32" : health > 40 ? "#ef6c00" : "#c62828";

  drawPlant(levels, days, health);
  showReport(levels);
}

document.addEventListener("input", update);

document.getElementById("resetBtn").addEventListener("click", function () {
  nutrients.forEach(item => document.getElementById(item.id).value = 100);
  update();
});

update();
