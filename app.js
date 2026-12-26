const projects = [
  { id: 1, title: "Repair pothole outside 12th Main", area: "Indiranagar", target: 30000, raised: 22400, supporters: 44, status: "funding", distance: "0.8 km", icon: "construction" },
  { id: 2, title: "Repaint footbridge at 80 Feet Road", area: "Koramangala", target: 20000, raised: 20000, supporters: 36, status: "submitted", distance: "1.6 km", icon: "paintbrush" },
  { id: 3, title: "Replace broken bus-stop bench", area: "Jayanagar", target: 12000, raised: 12000, supporters: 29, status: "completed", distance: "2.1 km", icon: "armchair" },
  { id: 4, title: "Add street lighting near park gate", area: "Indiranagar", target: 45000, raised: 18150, supporters: 31, status: "funding", distance: "2.4 km", icon: "lightbulb" },
  { id: 5, title: "Fix damaged drainage cover", area: "Jayanagar", target: 8000, raised: 8000, supporters: 18, status: "submitted", distance: "3.0 km", icon: "wrench" },
  { id: 6, title: "Clear waterlogging on 5th Cross", area: "Koramangala", target: 24000, raised: 24000, supporters: 52, status: "completed", distance: "3.8 km", icon: "waves" }
];

let activeStatus = "all";
let activeArea = "all";
let selectedProject = null;
let selectedAmount = 500;

const grid = document.getElementById("projectGrid");
const drawer = document.getElementById("contributionDrawer");

function formatRupees(value) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function statusLabel(status) {
  return { funding: "Collecting", submitted: "With department", completed: "Completed" }[status];
}

function statusIcon(status) {
  return { funding: "clock-3", submitted: "send", completed: "circle-check" }[status];
}

function renderProjects() {
  const filtered = projects.filter(project => {
    const matchesStatus = activeStatus === "all" || project.status === activeStatus;
    const matchesArea = activeArea === "all" || project.area === activeArea;
    return matchesStatus && matchesArea;
  });

  if (!filtered.length) {
    grid.innerHTML = '<div class="empty">No projects match this view.</div>';
  } else {
    grid.innerHTML = filtered.map(project => {
      const percentage = Math.min(100, Math.round(project.raised / project.target * 100));
      const people = ["AM", "RK", "SN"];
      return `
        <article class="project-card">
          <div class="project-image ${project.status}">
            <span class="status-badge"><i data-lucide="${statusIcon(project.status)}"></i>${statusLabel(project.status)}</span>
          </div>
          <div class="project-body">
            <div class="location"><i data-lucide="map-pin"></i>${project.area} · ${project.distance}</div>
            <h3>${project.title}</h3>
            <div class="progress-row"><strong>${formatRupees(project.raised)}</strong><span>${percentage}% of ${formatRupees(project.target)}</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${percentage}%"></div></div>
            <div class="project-footer">
              <div class="supporters"><div class="face-stack">${people.map(person => `<span class="face">${person}</span>`).join("")}</div>${project.supporters} supporters</div>
              <button class="contribute-btn" data-project="${project.id}" ${project.status === "completed" ? "disabled" : ""}>${project.status === "completed" ? "Completed" : "View & contribute"}</button>
            </div>
          </div>
        </article>`;
    }).join("");
  }

  document.querySelectorAll("[data-project]").forEach(button => {
    button.addEventListener("click", () => openDrawer(Number(button.dataset.project)));
  });
  refreshIcons();
}

function openDrawer(projectId) {
  selectedProject = projects.find(project => project.id === projectId);
  if (!selectedProject) return;
  selectedAmount = 500;
  document.getElementById("drawerTitle").textContent = selectedProject.title;

  const remaining = Math.max(0, selectedProject.target - selectedProject.raised);
  const timeline = getTimeline(selectedProject);

  document.getElementById("drawerContent").innerHTML = `
    <div class="project-summary">
      <div class="summary-icon"><i data-lucide="${selectedProject.icon}"></i></div>
      <div class="summary-copy"><span>${selectedProject.area} · ${selectedProject.distance}</span><strong>${formatRupees(selectedProject.raised)}</strong><span>of ${formatRupees(selectedProject.target)} committed</span></div>
    </div>
    ${selectedProject.status === "funding" ? `
      <p class="eyebrow">Choose contribution</p>
      <div class="amount-options">
        ${[500, 1000, 2000, remaining].filter((amount, index, all) => amount > 0 && all.indexOf(amount) === index).slice(0, 4).map(amount => `<button class="amount-option ${amount === selectedAmount ? "active" : ""}" data-amount="${amount}">${amount === remaining ? "All" : formatRupees(amount)}</button>`).join("")}
      </div>
      <input class="custom-amount" id="customAmount" type="number" min="100" step="100" placeholder="Or enter another amount" aria-label="Custom contribution amount" />
      <div class="contribution-note">This prototype records a voluntary community contribution. It does not replace or pay an official traffic fine. No payment is processed in this demo.</div>
      <button class="pay-btn" id="payButton">Commit ${formatRupees(selectedAmount)}</button>
    ` : ""}
    <div class="timeline">${timeline}</div>`;

  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  document.querySelectorAll("[data-amount]").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-amount]").forEach(option => option.classList.remove("active"));
      button.classList.add("active");
      selectedAmount = Number(button.dataset.amount);
      document.getElementById("customAmount").value = "";
      updatePayButton();
    });
  });

  const customAmount = document.getElementById("customAmount");
  if (customAmount) {
    customAmount.addEventListener("input", () => {
      selectedAmount = Math.max(100, Number(customAmount.value || 100));
      document.querySelectorAll("[data-amount]").forEach(option => option.classList.remove("active"));
      updatePayButton();
    });
  }

  const payButton = document.getElementById("payButton");
  if (payButton) payButton.addEventListener("click", commitContribution);
  refreshIcons();
}

function updatePayButton() {
  const payButton = document.getElementById("payButton");
  if (payButton) payButton.textContent = `Commit ${formatRupees(selectedAmount)}`;
}

function commitContribution() {
  if (!selectedProject) return;
  selectedProject.raised = Math.min(selectedProject.target, selectedProject.raised + selectedAmount);
  selectedProject.supporters += 1;

  if (selectedProject.raised >= selectedProject.target) {
    selectedProject.status = "submitted";
  }

  const activity = JSON.parse(localStorage.getItem("saathiActivity") || "[]");
  activity.unshift({ projectId: selectedProject.id, title: selectedProject.title, amount: selectedAmount, date: new Date().toISOString() });
  localStorage.setItem("saathiActivity", JSON.stringify(activity));

  closeDrawer();
  renderProjects();
  showToast(selectedProject.status === "submitted" ? "Target reached. Department handoff is queued." : `${formatRupees(selectedAmount)} committed successfully.`);
}

function getTimeline(project) {
  const fundingDone = project.raised >= project.target;
  const submittedDone = project.status !== "funding";
  const completed = project.status === "completed";
  const items = [
    { done: true, icon: "circle-check", title: "Project verified", detail: "Location and estimate reviewed" },
    { done: fundingDone, pending: project.status === "funding", icon: fundingDone ? "circle-check" : "coins", title: "Community target", detail: fundingDone ? `${formatRupees(project.target)} committed` : `${formatRupees(project.target - project.raised)} remaining` },
    { done: submittedDone, pending: project.status === "funding", icon: submittedDone ? "send" : "clock-3", title: "Notify PWD department", detail: submittedDone ? "Message sent with project details" : "Triggers when target is reached" },
    { done: completed, pending: project.status === "submitted", icon: completed ? "circle-check" : "calendar-clock", title: completed ? "Repair completed" : "Awaiting action", detail: completed ? "Evidence uploaded and verified" : "Escalation triggers after 10 days without action" }
  ];
  return items.map(item => `<div class="timeline-item ${item.done ? "done" : ""} ${item.pending ? "pending" : ""}"><div class="timeline-node"><i data-lucide="${item.icon}"></i></div><div class="timeline-copy"><strong>${item.title}</strong><span>${item.detail}</span></div></div>`).join("");
}

function closeDrawer() {
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 3200);
}

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons({ strokeWidth: 1.7 });
}

window.addEventListener("DOMContentLoaded", () => {
  refreshIcons();
  renderProjects();

  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(item => item.classList.remove("active"));
      tab.classList.add("active");
      activeStatus = tab.dataset.status;
      renderProjects();
    });
  });

  document.getElementById("areaFilter").addEventListener("change", event => {
    activeArea = event.target.value;
    renderProjects();
  });

  document.querySelectorAll("[data-close-drawer]").forEach(element => element.addEventListener("click", closeDrawer));
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeDrawer(); });

  document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", () => {
      if (item.dataset.view === "activity") {
        const activity = JSON.parse(localStorage.getItem("saathiActivity") || "[]");
        showToast(activity.length ? `${activity.length} community commitment(s) recorded` : "No commitments yet");
      } else {
        showToast("Projects view");
      }
    });
  });
});
