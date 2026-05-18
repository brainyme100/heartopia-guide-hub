const guides = [
  {
    title: "Best first 30 minutes in Heartopia",
    type: "starter",
    intent: "new player route",
    text: "A compact opening loop for tutorials, town checks, and early hobby unlocks without turning the game into homework.",
    freshness: "Update weekly"
  },
  {
    title: "Fishing starter route by time block",
    type: "hobby",
    intent: "fishing guide",
    text: "A beginner-friendly path for checking water spots, recording catches, and building a repeatable daily habit.",
    freshness: "High SEO value"
  },
  {
    title: "Small home layout ideas for week one",
    type: "home",
    intent: "house design",
    text: "Tiny layouts for players who want a good-looking starter home before they have a large furniture collection.",
    freshness: "Image-heavy page"
  },
  {
    title: "Gardening checklist for relaxed players",
    type: "hobby",
    intent: "gardening",
    text: "A low-pressure checklist for planting, harvesting, and tracking useful materials in short play sessions.",
    freshness: "Evergreen"
  },
  {
    title: "Daily social route for town residents",
    type: "starter",
    intent: "npc route",
    text: "A route template for players who want warm connection progress without missing core hobby tasks.",
    freshness: "Needs community data"
  },
  {
    title: "Photo spots and cozy screenshots",
    type: "home",
    intent: "aesthetic guide",
    text: "Screenshot locations, house corners, and time-of-day ideas that can travel well on TikTok and Pinterest.",
    freshness: "Social traffic"
  }
];

const routes = {
  casual: ["Check mailbox and daily notices", "Run Town Square pickup loop", "Do one hobby block", "Save one material note"],
  builder: ["Collect home materials", "Check furniture sources", "Update one room corner", "Take a before-after screenshot"],
  collector: ["Review missing catches", "Visit Harbor and Garden Slope", "Log rare finds", "Submit one missing location"]
};

const zones = {
  Harbor: {
    text: "Early fishing, daily pickup loops, and screenshot-friendly routes for new players.",
    tasks: ["Track fish by time block", "Mark vendor and dock positions", "Add beginner gear notes"]
  },
  "Town Square": {
    text: "The best place for daily checks, social tasks, event notes, and update summaries.",
    tasks: ["Record event NPCs", "Summarize daily notices", "Link beginner quest pages"]
  },
  "Garden Slope": {
    text: "A collection area for relaxed gardening, resource routes, and seasonal material pages.",
    tasks: ["List crop timers", "Map nearby pickups", "Compare short-session loops"]
  },
  "Home Plot": {
    text: "House layout ideas, furniture lists, and room templates that can support paid planner features.",
    tasks: ["Save layout screenshots", "Tag furniture sources", "Publish weekly room builds"]
  }
};

const seedReports = [
  {
    type: "Guide request",
    title: "Where should a new player fish first?",
    details: "Need a simple route with time blocks and beginner gear.",
    votes: 12
  },
  {
    type: "Map correction",
    title: "Add Garden Slope pickup markers",
    details: "Players keep asking where to start collecting materials.",
    votes: 8
  }
];

const guideList = document.querySelector("#guideList");
const searchInput = document.querySelector("#guideSearch");
const routeList = document.querySelector("#routeList");
const playStyle = document.querySelector("#playStyle");
const copyRoute = document.querySelector("#copyRoute");
const copyStatus = document.querySelector("#copyStatus");
const reportForm = document.querySelector("#reportForm");
const reportList = document.querySelector("#reportList");
const clearReports = document.querySelector("#clearReports");
const waitlistForm = document.querySelector("#waitlistForm");
const waitlistStatus = document.querySelector("#waitlistStatus");
let activeFilter = "all";

function renderGuides() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = guides.filter((guide) => {
    const matchesFilter = activeFilter === "all" || guide.type === activeFilter;
    const matchesQuery = [guide.title, guide.intent, guide.text].join(" ").toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });

  guideList.innerHTML = filtered
    .map(
      (guide) => `
        <article class="guide-card">
          <header>
            <div>
              <span class="tag">${guide.type}</span>
              <h3>${guide.title}</h3>
            </div>
            <i data-lucide="book-open" aria-hidden="true"></i>
          </header>
          <p>${guide.text}</p>
          <footer>
            <i data-lucide="target" aria-hidden="true"></i>
            <span>${guide.intent} · ${guide.freshness}</span>
          </footer>
        </article>
      `
    )
    .join("");

  if (!filtered.length) {
    guideList.innerHTML = `<article class="guide-card"><h3>No guides found</h3><p>Try a broader keyword or submit a request below.</p></article>`;
  }

  refreshIcons();
}

function renderRoute() {
  routeList.innerHTML = routes[playStyle.value].map((item) => `<li>${item}</li>`).join("");
}

function getReports() {
  const stored = localStorage.getItem("heartopiaReports");
  return stored ? JSON.parse(stored) : seedReports;
}

function saveReports(reports) {
  localStorage.setItem("heartopiaReports", JSON.stringify(reports));
}

function renderReports() {
  const reports = getReports().sort((a, b) => b.votes - a.votes);
  reportList.innerHTML = reports
    .map(
      (report, index) => `
        <article class="report-card">
          <header>
            <span class="tag">${report.type}</span>
            <button class="vote-button" type="button" data-vote="${index}" aria-label="Vote for ${report.title}">
              <i data-lucide="arrow-up" aria-hidden="true"></i>
              ${report.votes}
            </button>
          </header>
          <h3>${report.title}</h3>
          <p>${report.details}</p>
        </article>
      `
    )
    .join("");
  refreshIcons();
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((item) => item.classList.toggle("active", item === button));
    renderGuides();
  });
});

document.querySelectorAll(".map-pin").forEach((pin) => {
  pin.addEventListener("click", () => {
    const zone = zones[pin.dataset.zone];
    document.querySelectorAll(".map-pin").forEach((item) => item.classList.toggle("active", item === pin));
    document.querySelector("#zoneName").textContent = pin.dataset.zone;
    document.querySelector("#zoneText").textContent = zone.text;
    document.querySelector("#zoneTasks").innerHTML = zone.tasks.map((task) => `<li>${task}</li>`).join("");
  });
});

searchInput.addEventListener("input", renderGuides);
playStyle.addEventListener("change", renderRoute);

document.querySelector("#randomGuide").addEventListener("click", () => {
  const guide = guides[Math.floor(Math.random() * guides.length)];
  searchInput.value = guide.intent;
  renderGuides();
  document.querySelector("#guides").scrollIntoView({ behavior: "smooth" });
});

copyRoute.addEventListener("click", async () => {
  const text = routes[playStyle.value].map((item, index) => `${index + 1}. ${item}`).join("\n");
  try {
    await navigator.clipboard.writeText(text);
    copyStatus.textContent = "Route copied.";
  } catch {
    copyStatus.textContent = "Copy failed; select the route manually.";
  }
});

reportForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(reportForm);
  const reports = getReports();
  reports.push({
    type: formData.get("type"),
    title: formData.get("title"),
    details: formData.get("details"),
    votes: 1
  });
  saveReports(reports);
  reportForm.reset();
  renderReports();
});

reportList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-vote]");
  if (!button) return;
  const reports = getReports().sort((a, b) => b.votes - a.votes);
  reports[Number(button.dataset.vote)].votes += 1;
  saveReports(reports);
  renderReports();
});

clearReports.addEventListener("click", () => {
  localStorage.removeItem("heartopiaReports");
  renderReports();
});

waitlistForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = new FormData(waitlistForm).get("email");
  const waitlist = JSON.parse(localStorage.getItem("heartopiaWaitlist") || "[]");
  if (!waitlist.includes(email)) {
    waitlist.push(email);
    localStorage.setItem("heartopiaWaitlist", JSON.stringify(waitlist));
  }
  waitlistForm.reset();
  waitlistStatus.textContent = `Saved locally. Waitlist interest: ${waitlist.length}`;
});

renderGuides();
renderRoute();
document.querySelector("#zoneTasks").innerHTML = zones.Harbor.tasks.map((task) => `<li>${task}</li>`).join("");
renderReports();
refreshIcons();
