// LW12 — Same starting skills and XP as the static LW10 board.
const skills = [
  { name: "Embedded systems", status: "Planned", xp: 70 },
  { name: "Computer vision", status: "Planned", xp: 80 },
  { name: "SQL", status: "In Progress", xp: 40 },
  { name: "JavaScript", status: "In Progress", xp: 40 },
  { name: "Machine learning", status: "In Progress", xp: 70 },
  { name: "Python", status: "Completed", xp: 40 },
  { name: "C++", status: "Completed", xp: 30 },
  { name: "MATLAB", status: "Completed", xp: 30 }
];

const columns = {
  "Planned": "planned",
  "In Progress": "learning",
  "Completed": "completed"
};
const statuses = Object.keys(columns);
const storageKey = "ai-skill-statuses";

function loadStatuses() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved) return;
    for (const skill of skills) {
      if (statuses.includes(saved[skill.name])) skill.status = saved[skill.name];
    }
  } catch {
    const warning = document.getElementById("storage-warning");
    warning.textContent = "Could not read saved progress. Showing the starting skills.";
    warning.hidden = false;
  }
}

function saveStatuses() {
  const saved = {};
  for (const skill of skills) saved[skill.name] = skill.status;
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
    document.getElementById("storage-warning").hidden = true;
  } catch {
    const warning = document.getElementById("storage-warning");
    warning.textContent = "Could not save your changes. They will be lost on reload.";
    warning.hidden = false;
  }
}

function renderCards() {
  for (const id of Object.values(columns)) document.getElementById(id).textContent = "";

  for (const skill of skills) {
    const card = document.createElement("article");
    card.className = "skill-card";
    const title = document.createElement("h3");
    title.textContent = skill.name;
    const points = document.createElement("span");
    points.textContent = skill.xp + " XP";

    const select = document.createElement("select");
    select.setAttribute("aria-label", skill.name + " status");
    for (const status of statuses) select.add(new Option(status, status));
    select.value = skill.status;

    select.addEventListener("change", () => {
      skill.status = select.value;
      document.getElementById(columns[skill.status]).appendChild(card);
      select.focus();
      updateProgress();
      saveStatuses();
    });

    card.append(title, points, select);
    document.getElementById(columns[skill.status]).appendChild(card);
  }
}

function getLevel(xp) {
  if (xp < 50) return { number: 1, rank: "Beginner", start: 0, next: 50 };
  if (xp < 150) return { number: 2, rank: "Trainee", start: 50, next: 150 };
  if (xp < 300) return { number: 3, rank: "Specialist", start: 150, next: 300 };
  return { number: 4, rank: "Professional", start: 300, next: null };
}

function updateBar(xp, level) {
  let percent = 100;
  let message = "100% · Maximum level reached";
  if (level.next !== null) {
    percent = (xp - level.start) / (level.next - level.start) * 100;
    message = Math.round(percent) + "% · " + (level.next - xp) + " XP to Level " + (level.number + 1);
  }
  document.getElementById("fill").style.width = percent + "%";
  document.querySelector(".track").setAttribute("aria-valuenow", Math.round(percent));
  document.getElementById("next").textContent = message;
}

function updateProgress() {
  // Recount from the current statuses so moving a card back also removes XP.
  let xp = 0;
  let completed = 0;
  for (const skill of skills) {
    if (skill.status === "Completed") {
      xp += skill.xp;
      completed++;
    }
  }

  const level = getLevel(xp);
  document.getElementById("xp").textContent = xp;
  document.getElementById("level").textContent = level.number;
  document.getElementById("rank").textContent = level.rank;
  document.getElementById("total").textContent = skills.length;
  document.getElementById("done").textContent = completed;
  document.getElementById("percent").textContent = completed / skills.length * 100 + "%";
  updateBar(xp, level);
}

loadStatuses();
renderCards();
updateProgress();
