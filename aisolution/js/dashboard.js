document.getElementById("year").textContent = new Date().getFullYear();

/* Sidebar nav */
document.querySelectorAll(".nav-link[data-jump]").forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const target = a.dataset.jump;
    ["dash", "inq", "fb"].forEach((id) => {
      document.getElementById(id).style.display =
        id === target ? (id === "dash" ? "grid" : "block") : "none";
    });
    document
      .querySelectorAll(".nav-link[data-jump]")
      .forEach((x) => x.classList.toggle("active", x === a));
  });
});

/* Logout confirm */
document.getElementById("logoutLink").addEventListener("click", function (e) {
  if (!confirm("Are you sure you want to logout?")) {
    e.preventDefault();
  }
});

/* DATA LOAD */
let _inq = [],
  _fb = [],
  _chart;

async function loadAll() {
  const [inq, fb] = await Promise.all([
    fetch("backend/get_inquiries.php", { credentials: "same-origin" })
      .then((r) => r.json())
      .catch(() => []),
    fetch("backend/get_feedback.php", { credentials: "same-origin" })
      .then((r) => r.json())
      .catch(() => []),
  ]);
  _inq = Array.isArray(inq) ? inq : [];
  _fb = Array.isArray(fb) ? fb : [];

  // KPIs
  document.getElementById("kpiInq").textContent = _inq.length;
  document.getElementById("kpiFb").textContent = _fb.length;

  // pending heuristic (no levels required)
  const pending = _inq.filter(
    (i) => !(i.company || "").trim() || !(i.job_title || "").trim(),
  ).length;
  document.getElementById("kpiPending").textContent = pending;

  // recent
  const recent = [
    ..._inq.map((x) => ({ ...x, _type: "Inquiry" })),
    ..._fb.map((x) => ({ ...x, _type: "Feedback" })),
  ]
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, 6);
  renderRecentTable(recent);

  renderInquiryTable();
  renderFeedbackTable();
  draw7DayChart();
}
loadAll();

/* Search (inquiries) */
document.getElementById("searchBox").addEventListener("input", function () {
  const q = this.value.toLowerCase();
  document
    .querySelectorAll("#inquiryTable tr")
    .forEach(
      (tr) =>
        (tr.style.display = tr.innerText.toLowerCase().includes(q)
          ? ""
          : "none"),
    );
});

/* Clear all inquiries */
document.getElementById("clearAll").addEventListener("click", () => {
  if (!confirm("Delete ALL inquiries? This cannot be undone.")) return;
  fetch("backend/clear_inquiries.php", { credentials: "same-origin" })
    .then((r) => r.text())
    .then((t) => {
      if (t.includes("success")) loadAll();
    });
});

/* Helpers */
function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (m) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        m
      ],
  );
}
function stars(n) {
  const x = Math.max(0, Math.min(5, Number(n) || 0));
  const on = '<i class="bi bi-star-fill star-on"></i>';
  const off = '<i class="bi bi-star star-off"></i>';
  return on.repeat(x) + off.repeat(5 - x);
}

/* Recent table */
function renderRecentTable(arr) {
  const tb = document.getElementById("recentTable");
  tb.innerHTML = "";
  arr.forEach((x) => {
    const label =
      x._type === "Inquiry"
        ? `<span class="badge bg-success-subtle text-success fw-semibold px-2 py-1">Inquiry</span>`
        : `<span class="badge bg-info-subtle text-info fw-semibold px-2 py-1">Feedback</span>`;
    const name = esc(x.name || (x._type === "Inquiry" ? x.email : x.email));
    const date = esc(x.created_at || "");
    tb.insertAdjacentHTML(
      "beforeend",
      `
      <tr>
        <td><strong>${name}</strong><div class="text-muted small">${esc(x._type === "Inquiry" ? x.job_title || "" : x.comment || "").slice(0, 60)}</div></td>
        <td>${label}</td>
        <td>${date}</td>
        <td class="text-end">
          ${x._type === "Inquiry" ? `<button class="btn btn-sm btn-outline-success" onclick="jumpInquiries()">Open</button>` : `<span class="text-muted">—</span>`}
        </td>
      </tr>
    `,
    );
  });
}
window.jumpInquiries = function () {
  document.querySelector('.nav-link[data-jump="inq"]').click();
};

/* Inquiries table */
function renderInquiryTable() {
  const tb = document.getElementById("inquiryTable");
  tb.innerHTML = "";
  _inq.forEach((r) => {
    tb.insertAdjacentHTML(
      "beforeend",
      `<tr>
      <td>${esc(r.name || "")}</td><td>${esc(r.email || "")}</td><td>${esc(r.phone || "")}</td><td>${esc(r.company || "")}</td>
      <td>${esc(r.country || "")}</td><td>${esc(r.job_title || "")}</td><td>${esc(r.job_details || "")}</td>
      <td>${esc(r.created_at || "")}</td>
      <td class="text-end"><button class="btn btn-sm btn-danger" onclick="delInq(${r.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`,
    );
  });
}

/* Feedback moderation table */
function renderFeedbackTable() {
  const tb = document.getElementById("feedbackTable");
  tb.innerHTML = "";
  _fb.forEach((f) => {
    const isOn = String(f.published ?? "0") === "1";
    tb.insertAdjacentHTML(
      "beforeend",
      `<tr>
      <td>${esc(f.name || "")}</td>
      <td>${stars(f.rating)}</td>
      <td>${esc(f.comment || "")}</td>
      <td>
        <div class="form-check form-switch m-0">
          <input class="form-check-input" type="checkbox" ${isOn ? "checked" : ""}
                 onchange="togglePublish(${f.id}, this.checked)">
        </div>
      </td>
      <td>
        <div class="d-flex justify-content-between align-items-center">
          <span class="text-muted small">${esc(f.created_at || "")}</span>
          <button class="btn btn-sm btn-danger ms-2" onclick="delFb(${f.id})"><i class="bi bi-trash"></i></button>
        </div>
      </td>
    </tr>`,
    );
  });
}

/* Hardened publish/unpublish handler (shows real errors) */
window.togglePublish = function (id, next) {
  const msg = next ? "Publish this feedback?" : "Unpublish this feedback?";
  if (!confirm(msg)) return loadAll();

  const fd = new FormData();
  fd.append("id", id);
  fd.append("published", next ? 1 : 0);

  fetch("backend/set_feedback.php", {
    method: "POST",
    body: fd,
  })
    .then(async (r) => {
      if (r.status === 401) {
        alert("Your session expired. Please log in again.");
        location.href = "admin.html";
        throw new Error("unauthorized");
      }
      const ct = r.headers.get("content-type") || "";
      if (ct.includes("application/json")) {
        const j = await r.json();
        if (!j.ok) throw new Error(j.error || "Server returned ok=false");
        return j;
      } else {
        const t = await r.text();
        if (!r.ok) throw new Error(t || "HTTP " + r.status);
        if (/success/i.test(t)) return { ok: true };
        throw new Error(t || "Unexpected non-JSON response");
      }
    })
    .then(() => loadAll())
    .catch((err) => {
      console.error("togglePublish error:", err);
      alert(
        "Failed to update: " +
          (err && err.message ? err.message : "Unknown error"),
      );
      loadAll();
    });
};

/* Hardened delete handler */
window.delFb = function (id) {
  if (!confirm("Delete this feedback?")) return;
  const fd = new FormData();
  fd.append("id", id);
  fetch("backend/delete_feedback.php", {
    method: "POST",
    body: fd,
    credentials: "same-origin",
  })
    .then(async (r) => {
      if (r.status === 401) {
        alert("Your session expired. Please log in again.");
        location.href = "admin.html";
        throw new Error("unauthorized");
      }
      const ct = r.headers.get("content-type") || "";
      if (ct.includes("application/json")) {
        const j = await r.json();
        if (!j.ok) throw new Error(j.error || "Delete failed");
        return j;
      } else {
        const t = await r.text();
        if (!r.ok) throw new Error(t || "HTTP " + r.status);
        if (/success/i.test(t)) return { ok: true };
        throw new Error(t || "Unexpected non-JSON response");
      }
    })
    .then(() => loadAll())
    .catch((err) => {
      console.error("delFb error:", err);
      alert("Failed to delete: " + (err.message || "Unknown error"));
    });
};

/* Delete one inquiry */
window.delInq = function (id) {
  if (!confirm("Delete this inquiry?")) return;
  const fd = new FormData();
  fd.append("id", id);
  fetch("backend/delete_inquiry.php", {
    method: "POST",
    body: fd,
    credentials: "same-origin",
  })
    .then((r) => r.text())
    .then((t) => {
      if (t.includes("success")) loadAll();
      else alert("Error deleting.");
    });
};

/* Chart */
function last7() {
  const a = [],
    t = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(t);
    d.setDate(t.getDate() - i);
    a.push(d.toISOString().slice(0, 10));
  }
  return a;
}
function dayKey(d) {
  const t = new Date(d);
  return isNaN(t) ? "" : t.toISOString().slice(0, 10);
}

function draw7DayChart() {
  const labels = last7();
  const map = Object.fromEntries(labels.map((d) => [d, 0]));
  _inq.forEach((x) => {
    const k = dayKey(x.created_at);
    if (k in map) map[k]++;
  });
  _fb.forEach((x) => {
    const k = dayKey(x.created_at);
    if (k in map) map[k]++;
  });
  const data = labels.map((k) => map[k]);
  document.getElementById("kpi7d").textContent = data.reduce(
    (a, b) => a + b,
    0,
  );

  const ctx = document.getElementById("activityChart");
  if (_chart) _chart.destroy();
  _chart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          data,
          borderColor: "#86e3ff",
          backgroundColor: "rgba(134,227,255,.18)",
          borderWidth: 2,
          tension: 0.35,
          pointRadius: 3,
        },
      ],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: "#1a1f33" }, ticks: { color: "#9aa3b8" } },
        y: {
          grid: { color: "#1a1f33" },
          ticks: { color: "#9aa3b8", precision: 0 },
          beginAtZero: true,
        },
      },
    },
  });
}
