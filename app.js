const currentRevenueEl = document.getElementById("currentRevenue");
const tickChangeEl = document.getElementById("tickChange");
const trendStatusEl = document.getElementById("trendStatus");
const payoutAmountEl = document.getElementById("payoutAmount");
const feedEl = document.getElementById("eventFeed");
const liveStatusEl = document.getElementById("liveStatus");

const fairnessScoreEl = document.getElementById("fairnessScore");
const transparencyScoreEl = document.getElementById("transparencyScore");
const motivationScoreEl = document.getElementById("motivationScore");
const agilityScoreEl = document.getElementById("agilityScore");

const volatilityEl = document.getElementById("volatility");
const toggleStreamEl = document.getElementById("toggleStream");
const resetDataEl = document.getElementById("resetData");

const revenueCanvas = document.getElementById("revenueChart");
const payoutCanvas = document.getElementById("payoutChart");
const revenueCtx = revenueCanvas.getContext("2d");
const payoutCtx = payoutCanvas.getContext("2d");

const MAX_POINTS = 60;
const TICK_MS = 1000;

let running = true;
let revenue = 80000;
let payout = 0;
let time = 0;
let history = [];
let payoutHistory = [];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function computePayout(currentRevenue) {
  if (currentRevenue < 70000) {
    return currentRevenue * 0.03;
  }
  if (currentRevenue < 90000) {
    return currentRevenue * 0.05;
  }
  if (currentRevenue < 110000) {
    return currentRevenue * 0.07;
  }
  return currentRevenue * 0.09;
}

function addEvent(label, change) {
  const li = document.createElement("li");
  const now = new Date().toLocaleTimeString();
  let tagClass = "stable";

  if (label === "Improving") {
    tagClass = "up";
  } else if (label === "Declining") {
    tagClass = "down";
  }

  li.innerHTML = `
    <span>${now} · Revenue change ${formatCurrency(change)}</span>
    <span class="tag ${tagClass}">${label}</span>
  `;

  feedEl.prepend(li);
  if (feedEl.children.length > 15) {
    feedEl.removeChild(feedEl.lastChild);
  }
}

function drawAxis(ctx, width, height, minY, maxY) {
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(36, 8);
  ctx.lineTo(36, height - 24);
  ctx.lineTo(width - 8, height - 24);
  ctx.stroke();

  ctx.fillStyle = "#94a3b8";
  ctx.font = "11px Arial";
  ctx.fillText(formatCurrency(maxY), 4, 18);
  ctx.fillText(formatCurrency(minY), 4, height - 26);
}

function drawLineChart(ctx, width, height, values, color) {
  ctx.clearRect(0, 0, width, height);

  if (values.length < 2) return;

  const minY = Math.min(...values) * 0.98;
  const maxY = Math.max(...values) * 1.02;
  drawAxis(ctx, width, height, minY, maxY);

  const plotW = width - 50;
  const plotH = height - 36;
  const stepX = plotW / (values.length - 1);

  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();

  values.forEach((value, index) => {
    const x = 36 + index * stepX;
    const y = 8 + ((maxY - value) / (maxY - minY || 1)) * plotH;
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.stroke();
}

function drawBarChart(ctx, width, height, values) {
  ctx.clearRect(0, 0, width, height);
  if (!values.length) return;

  const maxY = Math.max(...values) * 1.2;
  drawAxis(ctx, width, height, 0, maxY);

  const plotW = width - 50;
  const plotH = height - 36;
  const barW = plotW / values.length - 2;

  values.forEach((value, index) => {
    const x = 37 + index * (barW + 2);
    const h = (value / maxY) * plotH;
    const y = height - 24 - h;
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(x, y, barW, h);
  });
}

function updatePillars() {
  const revGrowth = history.length > 1
    ? ((history[history.length - 1] - history[0]) / history[0]) * 100
    : 0;
  const volatility = Number(volatilityEl.value);
  const consistency = clamp(100 - volatility * 3, 40, 98);
  const realtimeCoverage = clamp(55 + history.length, 55, 99);
  const milestoneProgress = clamp(50 + revGrowth * 2, 20, 100);
  const adaptation = clamp(60 + (20 - volatility) * 2, 45, 100);

  fairnessScoreEl.textContent = `${Math.round(consistency)}%`;
  transparencyScoreEl.textContent = `${Math.round(realtimeCoverage)}%`;
  motivationScoreEl.textContent = `${Math.round(milestoneProgress)}%`;
  agilityScoreEl.textContent = `${Math.round(adaptation)}%`;
}

function tick() {
  if (!running) {
    return;
  }

  const previous = revenue;
  const volatility = Number(volatilityEl.value);

  // Simulate real-time revenue movement with drift and random noise.
  const drift = revenue < 95000 ? 250 : -100;
  const noise = (Math.random() - 0.5) * volatility * 220;
  revenue = clamp(revenue + drift + noise, 45000, 150000);
  payout = computePayout(revenue);
  time += 1;

  const change = revenue - previous;
  const trendLabel = change > 250 ? "Improving" : change < -250 ? "Declining" : "Stable";
  const trendClass = change > 250 ? "var(--up)" : change < -250 ? "var(--down)" : "var(--stable)";

  history.push(revenue);
  payoutHistory.push(payout);
  if (history.length > MAX_POINTS) {
    history.shift();
  }
  if (payoutHistory.length > MAX_POINTS) {
    payoutHistory.shift();
  }

  currentRevenueEl.textContent = formatCurrency(revenue);
  tickChangeEl.textContent = `${change >= 0 ? "+" : ""}${formatCurrency(change)}`;
  tickChangeEl.style.color = trendClass;
  trendStatusEl.textContent = trendLabel;
  trendStatusEl.style.color = trendClass;
  payoutAmountEl.textContent = formatCurrency(payout);

  addEvent(trendLabel, change);
  updatePillars();

  drawLineChart(revenueCtx, revenueCanvas.width, revenueCanvas.height, history, "#22c55e");
  drawBarChart(payoutCtx, payoutCanvas.width, payoutCanvas.height, payoutHistory);
}

function resetData() {
  history = [];
  payoutHistory = [];
  revenue = 80000;
  payout = 0;
  time = 0;
  feedEl.innerHTML = "";
  currentRevenueEl.textContent = formatCurrency(revenue);
  tickChangeEl.textContent = formatCurrency(0);
  trendStatusEl.textContent = "Stable";
  payoutAmountEl.textContent = formatCurrency(payout);
  tickChangeEl.style.color = "var(--text)";
  trendStatusEl.style.color = "var(--text)";
  drawLineChart(revenueCtx, revenueCanvas.width, revenueCanvas.height, [revenue, revenue], "#22c55e");
  drawBarChart(payoutCtx, payoutCanvas.width, payoutCanvas.height, [0]);
  updatePillars();
}

toggleStreamEl.addEventListener("click", () => {
  running = !running;
  toggleStreamEl.textContent = running ? "Pause" : "Resume";
  liveStatusEl.textContent = running ? "LIVE" : "PAUSED";
  liveStatusEl.style.background = running ? "#14532d" : "#713f12";
  liveStatusEl.style.color = running ? "#bbf7d0" : "#fde68a";
});

resetDataEl.addEventListener("click", resetData);
volatilityEl.addEventListener("input", updatePillars);

resetData();
setInterval(tick, TICK_MS);
