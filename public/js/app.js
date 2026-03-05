const form = document.getElementById("itemForm");
const itemsDiv = document.getElementById("items");
let currentFilter = "All";
let allItems = [];
let isAdmin = false;

// ==========================
// CHECK ADMIN SESSION
// ==========================
function checkAdmin() {
  isAdmin = sessionStorage.getItem("isAdmin") === "true";
  const adminBtn = document.getElementById("admin-login-btn");
  const logoutBtn = document.getElementById("logout-btn");
  const adminBadge = document.getElementById("admin-badge");
  if (isAdmin) {
    if (adminBtn) adminBtn.style.display = "none";
    if (logoutBtn) logoutBtn.style.display = "inline-block";
    if (adminBadge) adminBadge.style.display = "inline-block";
  } else {
    if (adminBtn) adminBtn.style.display = "inline-block";
    if (logoutBtn) logoutBtn.style.display = "none";
    if (adminBadge) adminBadge.style.display = "none";
  }
}

// ==========================
// ADMIN LOGIN MODAL
// ==========================
function showAdminLogin() {
  const overlay = document.createElement("div");
  overlay.id = "login-modal";
  overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:9999;";

  const box = document.createElement("div");
  box.style.cssText = "background:#fff;border-radius:12px;padding:32px;max-width:380px;width:90%;text-align:center;";

  const heading = document.createElement("h2");
  heading.textContent = "Admin Login";
  heading.style.marginBottom = "20px";

  const userInput = document.createElement("input");
  userInput.type = "text";
  userInput.placeholder = "Username";
  userInput.id = "admin-username";
  userInput.style.cssText = "width:100%;padding:12px;border-radius:8px;border:1px solid #ddd;font-size:15px;margin-bottom:12px;box-sizing:border-box;";

  const passInput = document.createElement("input");
  passInput.type = "password";
  passInput.placeholder = "Password";
  passInput.id = "admin-password";
  passInput.style.cssText = "width:100%;padding:12px;border-radius:8px;border:1px solid #ddd;font-size:15px;margin-bottom:20px;box-sizing:border-box;";

  const errMsg = document.createElement("p");
  errMsg.id = "login-error";
  errMsg.style.cssText = "color:red;font-size:13px;margin-bottom:12px;display:none;";
  errMsg.textContent = "Invalid username or password.";

  const btnRow = document.createElement("div");
  btnRow.style.cssText = "display:flex;gap:10px;";

  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Cancel";
  cancelBtn.style.cssText = "flex:1;padding:12px;background:#eee;border:none;border-radius:8px;font-size:15px;cursor:pointer;";
  cancelBtn.addEventListener("click", function() { overlay.remove(); });

  const loginBtn = document.createElement("button");
  loginBtn.textContent = "Login";
  loginBtn.style.cssText = "flex:1;padding:12px;background:#6a0dad;color:#fff;border:none;border-radius:8px;font-size:15px;cursor:pointer;";
  loginBtn.addEventListener("click", function() {
    const username = document.getElementById("admin-username").value;
    const password = document.getElementById("admin-password").value;
    if (username === "admin" && password === "admin123") {
      sessionStorage.setItem("isAdmin", "true");
      isAdmin = true;
      overlay.remove();
      checkAdmin();
      fetchAndRender();
      alert("Welcome, Admin!");
    } else {
      document.getElementById("login-error").style.display = "block";
    }
  });

  btnRow.appendChild(cancelBtn);
  btnRow.appendChild(loginBtn);
  box.appendChild(heading);
  box.appendChild(userInput);
  box.appendChild(passInput);
  box.appendChild(errMsg);
  box.appendChild(btnRow);
  overlay.appendChild(box);
  document.body.appendChild(overlay);

  overlay.addEventListener("click", function(e) {
    if (e.target === overlay) overlay.remove();
  });
}

// ==========================
// LOGOUT
// ==========================
function logout() {
  sessionStorage.removeItem("isAdmin");
  isAdmin = false;
  checkAdmin();
  fetchAndRender();
  alert("Logged out successfully.");
}

// ==========================
// SUBMIT FORM
// ==========================
form.addEventListener("submit", async function(e) {
  e.preventDefault();
  const data = {
    title: document.getElementById("title").value,
    description: document.getElementById("description").value,
    category: document.getElementById("category").value,
    location: document.getElementById("location").value,
    date: document.getElementById("date").value,
    contact: document.getElementById("contact").value,
  };
  try {
    const res = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (res.ok) {
      alert("Item submitted successfully!");
      form.reset();
      await fetchAndRender();
    } else {
      alert("Error: " + result.message);
    }
  } catch (err) {
    alert("Failed to connect to server.");
  }
});

// ==========================
// FETCH ALL ITEMS
// ==========================
async function fetchAndRender() {
  try {
    const res = await fetch("/api/items");
    allItems = await res.json();
    renderItems(currentFilter);
  } catch (err) {
    itemsDiv.innerHTML = "<p style='color:red;'>Failed to load items.</p>";
  }
}

// ==========================
// RENDER ITEMS
// ==========================
function renderItems(filter) {
  currentFilter = filter;

  document.querySelectorAll(".filter-btn").forEach(function(btn) {
    btn.style.opacity = "0.5";
    btn.style.transform = "scale(1)";
  });
  var activeBtn = document.getElementById("btn-" + filter);
  if (activeBtn) {
    activeBtn.style.opacity = "1";
    activeBtn.style.transform = "scale(1.08)";
  }

  var filtered = filter === "All"
    ? allItems
    : allItems.filter(function(item) { return item.category === filter; });

  var countEl = document.getElementById("filter-count");
  if (countEl) {
    countEl.textContent = "Showing " + filtered.length + (filter === "All" ? "" : " " + filter) + " item" + (filtered.length !== 1 ? "s" : "");
  }

  itemsDiv.innerHTML = "";

  if (filtered.length === 0) {
    var msg = document.createElement("p");
    msg.style.cssText = "text-align:center;color:#888;margin-top:20px;";
    msg.textContent = "No " + filter + " items found.";
    itemsDiv.appendChild(msg);
    return;
  }

  filtered.forEach(function(item) {
    var statusColor = item.status === "Active" ? "#e67e22" : item.status === "Claimed" ? "#27ae60" : "#7f8c8d";

    var card = document.createElement("div");
    card.className = "card";

    var title = document.createElement("h3");
    title.textContent = item.title;

    var cat = document.createElement("p");
    cat.innerHTML = "<strong>Category:</strong> " + item.category;

    var loc = document.createElement("p");
    loc.innerHTML = "<strong>Location:</strong> " + item.location;

    var dt = document.createElement("p");
    dt.innerHTML = "<strong>Date:</strong> " + item.date.substring(0, 10);

    var st = document.createElement("p");
    var span = document.createElement("span");
    span.style.color = statusColor;
    span.style.fontWeight = "bold";
    span.textContent = item.status;
    st.innerHTML = "<strong>Status:</strong> ";
    st.appendChild(span);

    var actions = document.createElement("div");
    actions.className = "card-actions";

    // View Details — available to everyone
    var btnView = document.createElement("button");
    btnView.className = "btn-view";
    btnView.textContent = "View Details";
    btnView.addEventListener("click", function() { viewDetails(item.id); });
    actions.appendChild(btnView);

    // Update & Delete — admin only
    if (isAdmin) {
      var btnUpdate = document.createElement("button");
      btnUpdate.className = "btn-update";
      btnUpdate.textContent = "Update Status";
      btnUpdate.addEventListener("click", function() { updateStatus(item.id, item.status); });
      actions.appendChild(btnUpdate);

      var btnDelete = document.createElement("button");
      btnDelete.className = "btn-delete";
      btnDelete.textContent = "Delete";
      btnDelete.addEventListener("click", function() { deleteItem(item.id); });
      actions.appendChild(btnDelete);
    }

    card.appendChild(title);
    card.appendChild(cat);
    card.appendChild(loc);
    card.appendChild(dt);
    card.appendChild(st);
    card.appendChild(actions);
    itemsDiv.appendChild(card);
  });
}

// ==========================
// VIEW DETAILS MODAL
// ==========================
function viewDetails(id) {
  fetch("/api/items/" + id)
    .then(function(res) { return res.json(); })
    .then(function(item) {
      var statusColor = item.status === "Active" ? "#e67e22" : item.status === "Claimed" ? "#27ae60" : "#7f8c8d";
      var overlay = document.createElement("div");
      overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:9999;";

      var box = document.createElement("div");
      box.style.cssText = "background:#fff;border-radius:12px;padding:32px;max-width:500px;width:90%;box-shadow:0 8px 32px rgba(0,0,0,0.2);";

      var heading = document.createElement("h2");
      heading.textContent = "Item Details";
      heading.style.marginBottom = "16px";

      var rows = [
        ["ID", "#" + item.id],
        ["Title", item.title],
        ["Description", item.description],
        ["Category", item.category],
        ["Location", item.location],
        ["Date", item.date.substring(0, 10)],
        ["Contact", item.contact],
        ["Status", item.status],
        ["Reported At", new Date(item.created_at).toLocaleString()]
      ];

      var table = document.createElement("table");
      table.style.cssText = "width:100%;border-collapse:collapse;font-size:15px;";
      rows.forEach(function(row) {
        var tr = document.createElement("tr");
        var td1 = document.createElement("td");
        td1.style.cssText = "padding:8px;color:#666;width:40%;";
        td1.innerHTML = "<strong>" + row[0] + "</strong>";
        var td2 = document.createElement("td");
        td2.style.padding = "8px";
        if (row[0] === "Status") { td2.style.color = statusColor; td2.style.fontWeight = "bold"; }
        td2.textContent = row[1];
        tr.appendChild(td1);
        tr.appendChild(td2);
        table.appendChild(tr);
      });

      var closeBtn = document.createElement("button");
      closeBtn.textContent = "Close";
      closeBtn.style.cssText = "margin-top:20px;width:100%;padding:12px;background:#6a0dad;color:#fff;border:none;border-radius:8px;font-size:15px;cursor:pointer;";
      closeBtn.addEventListener("click", function() { overlay.remove(); });

      box.appendChild(heading);
      box.appendChild(table);
      box.appendChild(closeBtn);
      overlay.appendChild(box);
      document.body.appendChild(overlay);
      overlay.addEventListener("click", function(e) { if (e.target === overlay) overlay.remove(); });
    });
}

// ==========================
// UPDATE STATUS MODAL
// ==========================
function updateStatus(id, currentStatus) {
  var overlay = document.createElement("div");
  overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:9999;";

  var box = document.createElement("div");
  box.style.cssText = "background:#fff;border-radius:12px;padding:32px;max-width:380px;width:90%;text-align:center;";

  var heading = document.createElement("h2");
  heading.textContent = "Update Status";
  heading.style.marginBottom = "8px";

  var current = document.createElement("p");
  current.style.cssText = "color:#666;margin-bottom:20px;";
  current.innerHTML = "Current: <strong>" + currentStatus + "</strong>";

  var select = document.createElement("select");
  select.style.cssText = "width:100%;padding:12px;border-radius:8px;border:1px solid #ddd;font-size:15px;margin-bottom:20px;";
  ["Active", "Claimed", "Resolved"].forEach(function(s) {
    var opt = document.createElement("option");
    opt.value = s;
    opt.textContent = s;
    if (s === currentStatus) opt.selected = true;
    select.appendChild(opt);
  });

  var btnRow = document.createElement("div");
  btnRow.style.cssText = "display:flex;gap:10px;";

  var cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Cancel";
  cancelBtn.style.cssText = "flex:1;padding:12px;background:#eee;border:none;border-radius:8px;font-size:15px;cursor:pointer;";
  cancelBtn.addEventListener("click", function() { overlay.remove(); });

  var saveBtn = document.createElement("button");
  saveBtn.textContent = "Save";
  saveBtn.style.cssText = "flex:1;padding:12px;background:#6a0dad;color:#fff;border:none;border-radius:8px;font-size:15px;cursor:pointer;";
  saveBtn.addEventListener("click", function() {
    fetch("/api/items/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: select.value }),
    }).then(function(res) {
      if (res.ok) {
        overlay.remove();
        alert("Status updated to " + select.value);
        fetchAndRender();
      } else {
        alert("Failed to update status.");
      }
    });
  });

  btnRow.appendChild(cancelBtn);
  btnRow.appendChild(saveBtn);
  box.appendChild(heading);
  box.appendChild(current);
  box.appendChild(select);
  box.appendChild(btnRow);
  overlay.appendChild(box);
  document.body.appendChild(overlay);
  overlay.addEventListener("click", function(e) { if (e.target === overlay) overlay.remove(); });
}

// ==========================
// DELETE ITEM
// ==========================
function deleteItem(id) {
  if (!confirm("Are you sure you want to delete this report?")) return;
  fetch("/api/items/" + id, { method: "DELETE" })
    .then(function(res) {
      if (res.ok) { fetchAndRender(); }
      else { alert("Failed to delete."); }
    });
}

// ==========================
// BUILD UI
// ==========================
function buildUI() {
  // Styles
  var style = document.createElement("style");
  style.textContent = [
    ".card{background:#fff;border-radius:12px;padding:20px;margin-bottom:16px;box-shadow:0 2px 12px rgba(0,0,0,0.08);}",
    ".card h3{margin:0 0 10px;font-size:18px;color:#6a0dad;}",
    ".card p{margin:4px 0;font-size:14px;color:#444;}",
    ".card-actions{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;}",
    ".btn-view,.btn-update,.btn-delete{padding:8px 16px;border:none;border-radius:8px;font-size:13px;cursor:pointer;font-weight:600;}",
    ".btn-view{background:#3498db;color:#fff;}",
    ".btn-update{background:#f39c12;color:#fff;}",
    ".btn-delete{background:#e74c3c;color:#fff;}",
    ".filter-btn{padding:10px 24px;border:none;border-radius:25px;font-size:14px;font-weight:700;cursor:pointer;transition:all 0.2s;}",
    "#admin-badge{background:#6a0dad;color:#fff;padding:6px 14px;border-radius:20px;font-size:12px;font-weight:700;display:none;box-shadow:0 2px 8px rgba(0,0,0,0.2);}",
    "#admin-login-btn{background:#6a0dad;color:#fff;padding:8px 18px;border:none;border-radius:20px;cursor:pointer;font-size:13px;font-weight:600;box-shadow:0 2px 8px rgba(0,0,0,0.2);}",
    "#admin-login-btn:hover{background:#4b0082;}",
    "#logout-btn{background:#e74c3c;color:#fff;padding:8px 18px;border:none;border-radius:20px;cursor:pointer;font-size:13px;font-weight:600;display:none;box-shadow:0 2px 8px rgba(0,0,0,0.2);}",
    "#logout-btn:hover{background:#c0392b;}"
  ].join("");
  document.head.appendChild(style);

  // Admin bar - fixed top right
  var adminBar = document.createElement("div");
  adminBar.id = "admin-bar";
  adminBar.style.cssText = "position:fixed;top:16px;right:20px;z-index:999;display:flex;align-items:center;gap:8px;";

  var badge = document.createElement("span");
  badge.id = "admin-badge";
  badge.textContent = "🛡 Admin Mode";

  var loginBtn = document.createElement("button");
  loginBtn.id = "admin-login-btn";
  loginBtn.textContent = "🔐 Admin Login";
  loginBtn.addEventListener("click", showAdminLogin);

  var logoutBtn = document.createElement("button");
  logoutBtn.id = "logout-btn";
  logoutBtn.textContent = "🚪 Logout";
  logoutBtn.addEventListener("click", logout);

  adminBar.appendChild(badge);
  adminBar.appendChild(loginBtn);
  adminBar.appendChild(logoutBtn);
  document.body.appendChild(adminBar);

  // Filter bar
  var bar = document.createElement("div");
  bar.style.cssText = "display:flex;gap:12px;margin:20px 0 6px;flex-wrap:wrap;justify-content:center;";

  var buttons = [
    { id: "btn-All",   label: "All Items", bg: "#6a0dad", filter: "All" },
    { id: "btn-Lost",  label: "Lost",      bg: "#e74c3c", filter: "Lost" },
    { id: "btn-Found", label: "Found",     bg: "#27ae60", filter: "Found" },
  ];
  buttons.forEach(function(b) {
    var btn = document.createElement("button");
    btn.id = b.id;
    btn.textContent = b.label;
    btn.className = "filter-btn";
    btn.style.background = b.bg;
    btn.style.color = "#fff";
    btn.style.opacity = b.filter === "All" ? "1" : "0.5";
    btn.addEventListener("click", function() { renderItems(b.filter); });
    bar.appendChild(btn);
  });

  var count = document.createElement("p");
  count.id = "filter-count";
  count.style.cssText = "font-size:15px;color:#000;margin:0 0 12px;text-align:center;";

  itemsDiv.insertAdjacentElement("beforebegin", count);
  itemsDiv.insertAdjacentElement("beforebegin", bar);
}

// ==========================
// INIT
// ==========================
buildUI();
checkAdmin();
fetchAndRender();