// Dummy data, replace with an API or data.json later
const base = { chart: { foreColor: "#8b8ba7", toolbar: { show: false } }, dataLabels: { enabled: false } }
const area = { type: "gradient", gradient: { opacityFrom: 0.4, opacityTo: 0.02 } }

const sparkColors = { purple: "#a855f7", blue: "#3b82f6", green: "#10b981", red: "#f43f5e" }
document.querySelectorAll(".spark").forEach((el) => {
  new ApexCharts(el, {
    chart: { type: "area", height: 60, sparkline: { enabled: true } },
    series: [{ name: "Trend", data: [12, 18, 15, 26, 22, 24, 31] }],
    colors: [sparkColors[el.dataset.color]],
    stroke: { curve: "smooth", width: 2 },
    fill: area,
    tooltip: { enabled: false },
  }).render()
})

const ranges = {
  "12M": {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    now: [9, 20, 13, 15, 11, 18, 28, 22, 16, 20, 30, 24],
    prev: [6, 10, 7, 9, 8, 12, 18, 11, 15, 13, 18, 12],
  },
  "30D": {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    now: [6, 8, 7, 9],
    prev: [5, 6, 7, 6],
  },
  "7D": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    now: [1.1, 1.4, 1.2, 1.8, 1.6, 2.1, 1.9],
    prev: [0.9, 1.0, 1.3, 1.2, 1.4, 1.5, 1.3],
  },
}
const series = (r) => [
  { name: "Current (K)", data: r.now },
  { name: "Previous (K)", data: r.prev },
]

const visit = new ApexCharts(document.querySelector("#chart-visit"), {
  ...base,
  chart: { ...base.chart, type: "area", height: 300 },
  series: series(ranges["12M"]),
  xaxis: { categories: ranges["12M"].labels },
  colors: ["#6366f1", "#22d3ee"],
  stroke: { curve: "smooth", width: [3, 2], dashArray: [0, 6] },
  fill: area,
  grid: { borderColor: "#2a2a40", strokeDashArray: 4 },
  tooltip: { theme: "dark" },
})
visit.render()

document.querySelectorAll("#range button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector("#range .active").classList.remove("active")
    btn.classList.add("active")
    const r = ranges[btn.dataset.range]
    visit.updateOptions({ series: series(r), xaxis: { categories: r.labels } })
  })
})

new ApexCharts(document.getElementById("chart-visitors-profile"), {
  ...base,
  chart: { ...base.chart, type: "donut", height: 280 },
  series: [70, 30],
  labels: ["Male", "Female"],
  colors: ["#6366f1", "#22d3ee"],
  stroke: { width: 0 },
  legend: { position: "bottom" },
}).render()
