// All dashboard content comes from DATA_URL (a JSON file)
const DATA_URL = "assets/static/data.json"

const base = { chart: { foreColor: "#8b8ba7", toolbar: { show: false } }, dataLabels: { enabled: false } }
const area = { type: "gradient", gradient: { opacityFrom: 0.4, opacityTo: 0.02 } }
const sparkColors = { purple: "#a855f7", blue: "#3b82f6", green: "#10b981", red: "#f43f5e" }

// escape values before putting them into HTML
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const fill = (id, items, template) => {
  document.getElementById(id).innerHTML = items.map(template).join("")
}
const face = (n) => `assets/static/images/faces/${esc(n)}.jpg`
// green pill with an up arrow (red with a down arrow when the value starts with "-")
const trend = (t) => {
  const down = String(t).trim().startsWith("-")
  return `<span class="trend${down ? " down" : ""}"><i class="bi bi-arrow-${down ? "down" : "up"}"></i> ${esc(t)}</span>`
}

// one message row; `when` overrides the default "<ago> ago" label (used for messages sent from the compose box)
const messageRow = (m) => `
    <div class="d-flex gap-3 mb-3">
      <div class="avatar avatar-lg face align-self-start"><img src="${face(m.face)}" alt=""></div>
      <div class="flex-grow-1">
        <div class="d-flex justify-content-between"><strong>${esc(m.name)}</strong><small class="text-muted">${esc(m.when ?? `${m.ago} ago`)}</small></div>
        <small class="text-muted">${esc(m.text)}</small>
      </div>
    </div>`

// 1200 -> "1.2K", 945 -> "945", 756000 -> "756K", 1210000 -> "1.2M"
const compact = (n) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e5 ? `${Math.round(n / 1e3)}K` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : String(n)
// region bars are drawn at percent x BAR_SCALE of the track, so the top region fills about half of it
const BAR_SCALE = 1.4

function renderLists(data) {
  fill("stats", data.stats, (s, i) => `
    <div class="col-12 col-sm-6 col-xl-3">
      <div class="card depth stat-card" style="--d: ${[20, 60, 35, 75][i % 4]}px">
        <div class="card-body px-3">
          <div class="d-flex align-items-center gap-2 mb-3">
            <div class="stats-icon ${esc(s.color)}"><i class="iconly-bold${esc(s.icon)}"></i></div>
            <h6 class="text-muted mb-0 flex-grow-1">${esc(s.label)}</h6>
          </div>
          <div class="d-flex align-items-center flex-wrap gap-2">
            <h5 class="mb-0">${s.value.toLocaleString("en-US")}</h5>
            ${trend(s.trend)}
          </div>
        </div>
        <div class="spark"></div>
      </div>
    </div>`)

  fill("regions", data.regions, (r) => `
    <div class="region-row">
      <img class="flag" src="assets/static/images/flags/${esc(r.flag)}.svg" alt="">
      <span>${esc(r.name)}</span>
      <div class="region-track"><div style="width:${Math.min(r.percent * BAR_SCALE, 100)}%;background:${esc(r.color)}"></div></div>
      <strong>${r.percent.toFixed(1)}%</strong>
      <span class="text-muted region-count">${compact(r.visits)}</span>
    </div>`)

  // visitors profile: centred total, legend with share and count, and the trend panel
  const v = data.visitors
  const visitorTotal = v.values.reduce((sum, n) => sum + n, 0)
  document.getElementById("visitors-total").textContent = compact(visitorTotal)
  // the ring is a CSS conic-gradient built from the shares, so it always fits the card
  let from = 0
  const ringStops = v.values.map((n, i) => {
    const to = from + (n / visitorTotal) * 100
    const stop = `${v.colors[i]} ${from}% ${to}%`
    from = to
    return stop
  })
  document.getElementById("visitors-donut").style.background = `conic-gradient(${ringStops.join(", ")})`
  fill("visitors-legend", v.labels, (label, i) => `
    <div class="legend-row">
      <span class="legend-dot" style="background:${esc(v.colors[i])}"></span>
      <span class="flex-grow-1">${esc(label)}</span>
      <strong>${((v.values[i] / visitorTotal) * 100).toFixed(1)}%</strong>
      <span class="text-muted legend-count">${compact(v.values[i])}</span>
    </div>`)
  const visitorsDown = String(v.trend.value).trim().startsWith("-")
  document.getElementById("visitors-trend").innerHTML = `
    <div class="fw-bold ${visitorsDown ? "text-danger" : "text-success"}"><i class="bi bi-graph-${visitorsDown ? "down" : "up"}-arrow"></i> ${esc(v.trend.value)}</div>
    <small class="text-muted">${esc(v.trend.label)}</small>`

  fill("comments", data.comments, (c) => `
    <div class="d-flex align-items-center gap-3 py-2 border-bottom">
      <div class="avatar avatar-md"><img src="${face(c.face)}" alt=""></div>
      <div class="flex-grow-1"><strong>${esc(c.name)}</strong><div class="small text-muted">${esc(c.text)}</div></div>
      <span class="badge bg-light-${esc(c.tone)}">${esc(c.status)}</span>
    </div>`)

  fill("user", [data.user], (u) => `
    <div class="d-flex align-items-center gap-3 mb-3">
      <div class="avatar avatar-lg face"><img src="${face(u.face)}" alt="${esc(u.name)}"></div>
      <div>
        <h5 class="mb-0">${esc(u.name)} <i class="bi bi-patch-check-fill text-primary"></i></h5>
        <small class="text-muted">${esc(u.handle)}</small>
      </div>
    </div>
    <a href="#" class="btn btn-sm btn-outline-secondary rounded-pill w-100">View Profile <i class="bi bi-arrow-right"></i></a>`)

  fill("messages", data.messages, messageRow)

  fill("top-content", data.topContent, (c) => `
    <div class="d-flex align-items-center gap-3 py-2">
      <div class="thumb" style="background:linear-gradient(135deg,${esc(c.thumb[0])},${esc(c.thumb[1])})"></div>
      <div class="flex-grow-1">
        <strong class="d-block">${esc(c.title)}</strong>
        <small class="text-muted">${esc(c.views)} views • ${esc(c.date)}</small>
      </div>
      ${trend(c.trend)}
      <div class="spark-mini"></div>
    </div>`)

  fill("quick-actions", data.quickActions, (a) => `
    <button type="button" class="quick-tile">
      <i class="bi bi-${esc(a.icon)}" style="color:${esc(a.color)}"></i>
      <span>${esc(a.label)}</span>
    </button>`)
}

// greeting, welcome name and header avatar come from data.viewer
function renderHeader(data) {
  const h = new Date().getHours()
  const greet = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"
  document.getElementById("greeting").textContent = `${greet} 👋`
  document.getElementById("welcome-name").textContent = `${data.viewer.first}!`
  document.getElementById("viewer-face").src = face(data.viewer.face)
}

// Cmd/Ctrl + K focuses the search box (skipped on pages without it)
const isMac = /Mac|iPhone|iPad/.test(navigator.platform)
const searchHint = document.getElementById("search-hint")
if (searchHint) searchHint.textContent = isMac ? "⌘K" : "Ctrl K"
document.addEventListener("keydown", (e) => {
  const box = document.getElementById("global-search")
  if (box && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault()
    box.focus()
  }
})

function renderCharts(data) {
  document.querySelectorAll(".spark").forEach((el, i) => {
    const s = data.stats[i]
    new ApexCharts(el, {
      chart: { type: "area", height: 44, sparkline: { enabled: true } },
      series: [{ name: s.label, data: s.spark }],
      colors: [sparkColors[s.color]],
      stroke: { curve: "smooth", width: 2 },
      fill: area,
      tooltip: { enabled: false },
    }).render()
  })

  document.querySelectorAll(".spark-mini").forEach((el, i) => {
    new ApexCharts(el, {
      chart: { type: "area", height: 36, width: 90, sparkline: { enabled: true } },
      series: [{ name: "Views", data: data.topContent[i].spark }],
      colors: ["#6366f1"],
      stroke: { curve: "smooth", width: 2 },
      fill: area,
      tooltip: { enabled: false },
    }).render()
  })

  const series = (r) => [
    { name: "Views", data: r.now },
    { name: "Visitors", data: r.prev },
  ]
  // tooltip title shows the year only for the 12-month view ("Jul 2026")
  let yearSuffix = ` ${new Date().getFullYear()}`
  const visit = new ApexCharts(document.querySelector("#chart-visit"), {
    ...base,
    chart: { ...base.chart, type: "area", height: 300 },
    series: series(data.visits["12M"]),
    xaxis: {
      categories: data.visits["12M"].labels,
      crosshairs: { stroke: { color: "#8b5cf6", dashArray: 4 } },
    },
    yaxis: { min: 0, labels: { formatter: (v) => `${+v.toFixed(1)}k` } },
    colors: ["#8b5cf6", "#38bdf8"],
    stroke: { curve: "smooth", width: [3, 2], dashArray: [0, 6] },
    fill: area,
    markers: { size: 0, strokeColors: "#0b0b14", hover: { size: 5 } },
    legend: { position: "bottom", markers: { shape: "circle" } },
    grid: { borderColor: "rgba(128,128,160,.25)", strokeDashArray: 4 },
    tooltip: {
      theme: "dark",
      x: { formatter: (_, o) => `${o.w.globals.categoryLabels?.[o.dataPointIndex] ?? o.w.globals.labels?.[o.dataPointIndex] ?? ""}${yearSuffix}` },
      y: { formatter: (v) => Math.round(v * 1000).toLocaleString("en-US") },
    },
  })
  visit.render()

  document.querySelectorAll("#range button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelector("#range .active").classList.remove("active")
      btn.classList.add("active")
      yearSuffix = btn.dataset.range === "12M" ? ` ${new Date().getFullYear()}` : ""
      const r = data.visits[btn.dataset.range]
      visit.updateOptions({ series: series(r), xaxis: { categories: r.labels } })
    })
  })

  new ApexCharts(document.getElementById("visitors-spark"), {
    chart: { type: "area", height: 44, width: 90, sparkline: { enabled: true } },
    series: [{ name: "Visitors", data: data.visitors.trend.spark }],
    colors: ["#8b5cf6"],
    stroke: { curve: "smooth", width: 2 },
    fill: area,
    tooltip: { enabled: false },
  }).render()
}

// search, bell dropdown and compose box all work on the data already loaded from data.json (no server)
function wireInteractions(data) {
  // search: filters messages, comments and top content as you type; Esc clears it
  const box = document.getElementById("global-search")
  const status = document.getElementById("search-status")
  const lists = ["messages", "comments", "top-content"].map((id) => document.getElementById(id))
  const runSearch = () => {
    const raw = box.value.trim()
    const q = raw.toLowerCase()
    let shown = 0
    lists.forEach((list) => {
      Array.from(list.children).forEach((row) => {
        const hide = q !== "" && !row.textContent.toLowerCase().includes(q)
        row.classList.toggle("d-none", hide)
        if (!hide) shown++
      })
    })
    status.textContent = q === "" ? "" : shown ? `${shown} result${shown === 1 ? "" : "s"} for "${raw}"` : `No results for "${raw}"`
  }
  box.addEventListener("input", runSearch)
  box.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      box.value = ""
      runSearch()
    }
  })

  // bell: dropdown of notifications; opening it clears the red dot
  const bell = document.getElementById("bell")
  const menu = document.getElementById("notif-menu")
  menu.innerHTML =
    `<div class="px-2 pt-1 pb-2 small fw-bold">Notifications</div>` +
    data.notifications.map((n) => `
      <div class="notif-item">
        <i class="bi bi-${esc(n.icon)}" style="color:${esc(n.color)}"></i>
        <div><div class="small">${esc(n.text)}</div><small class="text-muted">${esc(n.ago)} ago</small></div>
      </div>`).join("")
  const closeMenu = () => {
    menu.classList.add("d-none")
    bell.setAttribute("aria-expanded", "false")
  }
  bell.addEventListener("click", (e) => {
    e.stopPropagation()
    const open = menu.classList.toggle("d-none") === false
    bell.setAttribute("aria-expanded", String(open))
    if (open) bell.classList.add("read")
  })
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) closeMenu()
  })
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu()
  })

  // Start Conversation: opens a small form; sending adds the message to the top of the list
  const chat = document.getElementById("start-chat")
  const form = document.getElementById("compose")
  const to = document.getElementById("compose-to")
  const text = document.getElementById("compose-text")
  data.messages.forEach((m) => to.add(new Option(m.name, m.name)))
  chat.addEventListener("click", () => {
    form.classList.toggle("d-none")
    if (!form.classList.contains("d-none")) text.focus()
  })
  form.addEventListener("submit", (e) => {
    e.preventDefault()
    const msg = text.value.trim()
    if (!msg) return
    document.getElementById("messages").insertAdjacentHTML(
      "afterbegin",
      messageRow({ name: `You → ${to.value}`, face: data.viewer.face, when: "just now", text: msg })
    )
    text.value = ""
    form.classList.add("d-none")
  })
}

async function loadDashboard() {
  // other layout pages also load this file but have no dashboard markup, so do nothing there
  if (!document.getElementById("stats")) return
  try {
    const res = await fetch(DATA_URL)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    renderHeader(data)
    renderLists(data)
    renderCharts(data)
    wireInteractions(data)
  } catch (err) {
    console.error(err)
    const box = document.getElementById("load-error")
    box.textContent = `Failed to load dashboard data (${err.message}). Check ${DATA_URL}.`
    box.classList.remove("d-none")
  }
}

loadDashboard()
