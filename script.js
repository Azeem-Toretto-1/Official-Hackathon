(function () {
  const KEYS = {
    assets: "miq_assets",
    issues: "miq_issues",
    history: "miq_history",
    assetSeq: "miq_asset_seq",
    issueSeq: "miq_issue_seq",
    logSeq: "miq_log_seq",
    users: "miq_users",
    session: "miq_session",
  };

  function saveData(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error("MaintainIQ: failed to save", key, e);
    }
  }
  function loadData(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.error("MaintainIQ: failed to load", key, e);
      return null;
    }
  }

  /* ---------------------------------------------------------------------
   2. DEMO DATA (used to seed localStorage on first run / reset)
--------------------------------------------------------------------- */
  function demoAssets() {
    return [
      {
        assetCode: "HVAC-101",
        name: "Main Hall AC Unit",
        category: "Appliance",
        location: "Auditorium",
        condition: "Good",
        status: "Operational",
        lastServiceDate: "2023-10-01",
        nextServiceDate: "2024-10-01",
        publicUrl: "?view=public&asset=HVAC-101",
      },
      {
        assetCode: "PROJ-202",
        name: "Classroom Projector 01",
        category: "Electronics",
        location: "Room 304",
        condition: "Fair",
        status: "Issue Reported",
        lastServiceDate: "2023-12-15",
        nextServiceDate: "2024-06-15",
        publicUrl: "?view=public&asset=PROJ-202",
      },
      {
        assetCode: "GEN-303",
        name: "Backup Generator A",
        category: "Heavy Machinery",
        location: "Basement",
        condition: "Excellent",
        status: "Operational",
        lastServiceDate: "2024-01-10",
        nextServiceDate: "2024-07-10",
        publicUrl: "?view=public&asset=GEN-303",
      },
      {
        assetCode: "LAB-404",
        name: "3D Printer",
        category: "Lab Equipment",
        location: "Innovation Lab",
        condition: "Poor",
        status: "Out of Service",
        lastServiceDate: "2023-08-20",
        nextServiceDate: "2024-02-20",
        publicUrl: "?view=public&asset=LAB-404",
      },
      {
        assetCode: "LIFT-505",
        name: "Passenger Elevator 1",
        category: "Infrastructure",
        location: "West Wing",
        condition: "Good",
        status: "Under Maintenance",
        lastServiceDate: "2024-03-01",
        nextServiceDate: "2024-09-01",
        publicUrl: "?view=public&asset=LIFT-505",
      },
    ];
  }
  function demoIssues() {
    return [
      {
        issueId: "ISS-001",
        assetCode: "PROJ-202",
        title: "Display flickering",
        description:
          "The projector display is flickering and sometimes does not detect HDMI.",
        priority: "High",
        category: "Hardware/Display",
        reporterName: "Jordan Lee",
        status: "Reported",
        maintenanceNotes: "",
        reportDate: "2024-05-10T10:00:00Z",
        assignee: "",
      },
      {
        issueId: "ISS-002",
        assetCode: "LIFT-505",
        title: "Strange grinding noise",
        description:
          "The elevator makes a loud grinding noise when moving between floors 2 and 3.",
        priority: "Critical",
        category: "Mechanical",
        reporterName: "Jordan Lee",
        status: "Assigned",
        maintenanceNotes: "",
        reportDate: "2024-05-11T14:30:00Z",
        assignee: "Sam Okafor",
      },
    ];
  }
  function demoHistory() {
    return [
      {
        logId: "LOG-001",
        assetCode: "PROJ-202",
        date: "2024-05-10T10:00:00Z",
        actor: "System",
        action: "Issue Reported",
        details: "Issue ISS-001 created: Display flickering",
      },
      {
        logId: "LOG-002",
        assetCode: "LIFT-505",
        date: "2024-05-11T14:30:00Z",
        actor: "System",
        action: "Issue Reported",
        details: "Issue ISS-002 created: Strange grinding noise",
      },
      {
        logId: "LOG-003",
        assetCode: "LIFT-505",
        date: "2024-05-11T15:00:00Z",
        actor: "Alex Rivera",
        action: "Issue Assigned",
        details: "ISS-002 assigned to Sam Okafor",
      },
    ];
  }
  function demoUsers() {
    return [
      {
        id: "USR-001",
        name: "Alex Rivera",
        email: "admin@maintainiq.demo",
        password: "admin123",
        role: "Admin",
        createdAt: "2024-01-05T09:00:00Z",
      },
      {
        id: "USR-002",
        name: "Sam Okafor",
        email: "tech@maintainiq.demo",
        password: "tech123",
        role: "Technician",
        createdAt: "2024-01-06T09:00:00Z",
      },
      {
        id: "USR-003",
        name: "Jordan Lee",
        email: "user@maintainiq.demo",
        password: "user123",
        role: "User",
        createdAt: "2024-01-07T09:00:00Z",
      },
    ];
  }

  function seedIfEmpty() {
    if (!loadData(KEYS.assets)) {
      saveData(KEYS.assets, demoAssets());
      saveData(KEYS.issues, demoIssues());
      saveData(KEYS.history, demoHistory());
      saveData(KEYS.assetSeq, 1006);
      saveData(KEYS.issueSeq, 3);
      saveData(KEYS.logSeq, 4);
    }
    if (!loadData(KEYS.users)) {
      saveData(KEYS.users, demoUsers());
    }
  }
  function resetDemoData() {
    localStorage.removeItem(KEYS.assets);
    localStorage.removeItem(KEYS.issues);
    localStorage.removeItem(KEYS.history);
    localStorage.removeItem(KEYS.assetSeq);
    localStorage.removeItem(KEYS.issueSeq);
    localStorage.removeItem(KEYS.logSeq);
    seedIfEmpty();
    showToast("Demo data reset.");
    renderAll();
  }

  /* ---------------------------------------------------------------------
   3. ID GENERATION
--------------------------------------------------------------------- */
  function nextAssetCode() {
    const assets = loadData(KEYS.assets) || [];
    let seq = loadData(KEYS.assetSeq) || 1001;
    let code;
    do {
      code = "AST-" + seq;
      seq++;
    } while (assets.some((a) => a.assetCode === code));
    saveData(KEYS.assetSeq, seq);
    return code;
  }
  function nextIssueId() {
    const issues = loadData(KEYS.issues) || [];
    let seq = loadData(KEYS.issueSeq) || 2;
    let id;
    do {
      id = "ISS-" + String(seq).padStart(3, "0");
      seq++;
    } while (issues.some((i) => i.issueId === id));
    saveData(KEYS.issueSeq, seq);
    return id;
  }
  function nextLogId() {
    let seq = loadData(KEYS.logSeq) || 2;
    const id = "LOG-" + String(seq).padStart(3, "0");
    saveData(KEYS.logSeq, seq + 1);
    return id;
  }

  function addHistory(assetCode, actor, action, details) {
    const history = loadData(KEYS.history) || [];
    history.push({
      logId: nextLogId(),
      assetCode,
      date: new Date().toISOString(),
      actor,
      action,
      details,
    });
    saveData(KEYS.history, history);
  }

  /* ---------------------------------------------------------------------
   4. HELPERS
--------------------------------------------------------------------- */
  function getAssets() {
    return loadData(KEYS.assets) || [];
  }
  function getIssues() {
    return loadData(KEYS.issues) || [];
  }
  function getHistory() {
    return loadData(KEYS.history) || [];
  }
  function findAsset(code) {
    return getAssets().find((a) => a.assetCode === code);
  }
  function updateAsset(code, patch) {
    const assets = getAssets();
    const idx = assets.findIndex((a) => a.assetCode === code);
    if (idx === -1) return;
    assets[idx] = Object.assign(assets[idx], patch);
    saveData(KEYS.assets, assets);
  }
  function updateIssue(id, patch) {
    const issues = getIssues();
    const idx = issues.findIndex((i) => i.issueId === id);
    if (idx === -1) return;
    issues[idx] = Object.assign(issues[idx], patch);
    saveData(KEYS.issues, issues);
  }
  function fmtDate(d) {
    if (!d) return "—";
    const dt = new Date(d);
    if (isNaN(dt)) return d;
    return (
      dt.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }) +
      " · " +
      dt.toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  }
  function esc(str) {
    return String(str == null ? "" : str).replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[m],
    );
  }
  function publicUrlFor(code) {
    return "?view=public&asset=" + encodeURIComponent(code);
  }
  function absolutePublicUrl(code) {
    return location.origin + location.pathname + publicUrlFor(code);
  }
  let toastTimer = null;
  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ---------------------------------------------------------------------
   4b. AUTH & SESSION
   Demo-only authentication: accounts and passwords are stored in plain
   text in localStorage. This is a frontend prototype, not real security.
--------------------------------------------------------------------- */
  function getUsers() {
    return loadData(KEYS.users) || [];
  }
  function nextUserId() {
    const users = getUsers();
    let n = users.length + 1;
    let id;
    do {
      id = "USR-" + String(n).padStart(3, "0");
      n++;
    } while (users.some((u) => u.id === id));
    return id;
  }
  function findUserByEmail(email) {
    return getUsers().find(
      (u) => u.email.toLowerCase() === String(email || "").toLowerCase(),
    );
  }
  function getSession() {
    return loadData(KEYS.session);
  }
  function setSession(user) {
    saveData(KEYS.session, {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }
  function clearSession() {
    localStorage.removeItem(KEYS.session);
  }

  function signupUser(name, email, password, role) {
    if (findUserByEmail(email)) {
      return {
        ok: false,
        error: "An account with that email already exists.",
      };
    }
    const user = {
      id: nextUserId(),
      name,
      email,
      password,
      role,
      createdAt: new Date().toISOString(),
    };
    const users = getUsers();
    users.push(user);
    saveData(KEYS.users, users);
    setSession(user);
    return { ok: true, user };
  }
  function loginUser(email, password, role) {
    const user = findUserByEmail(email);
    if (!user || user.password !== password) {
      return { ok: false, error: "Email or password is incorrect." };
    }
    if (user.role !== role) {
      return {
        ok: false,
        error:
          "That account is registered as " +
          user.role +
          ", not " +
          role +
          ". Select the " +
          user.role +
          " tab to log in.",
      };
    }
    setSession(user);
    return { ok: true, user };
  }

  /* ---------------------------------------------------------------------
   5. MOCK AI TRIAGE
   Keyword-based classifier that simulates an async AI call.
--------------------------------------------------------------------- */
  function mockAiTriage(complaintText, cb) {
    const text = (complaintText || "").toLowerCase();
    setTimeout(function () {
      let result;
      if (/(leak|water|drip|flood)/.test(text)) {
        result = {
          title: "Water leak detected",
          category: "Plumbing / Water Damage",
          priority: "High",
          checks: [
            "Shut off nearest water supply valve if accessible",
            "Place containment (bucket/towels) under the leak",
            "Check for water reaching electrical outlets or panels",
          ],
        };
      } else if (/(flicker|screen|display|hdmi|projector|monitor)/.test(text)) {
        result = {
          title: "Display or screen malfunction",
          category: "Electronics / Display",
          priority: "Medium",
          checks: [
            "Power-cycle the device and reseat cable connections",
            "Test with an alternate input source",
            "Note whether issue is constant or intermittent",
          ],
        };
      } else if (/(spark|smoke|burn|fire|shock)/.test(text)) {
        result = {
          title: "Electrical hazard reported",
          category: "Electrical Safety",
          priority: "Critical",
          checks: [
            "Cut power at the breaker if it is safe to do so",
            "Evacuate the immediate area and rope it off",
            "Do not attempt to operate the asset until inspected",
          ],
        };
      } else if (/(noise|loud|rattl|vibrat|grind)/.test(text)) {
        result = {
          title: "Unusual noise or vibration",
          category: "Mechanical",
          priority: "Medium",
          checks: [
            "Note when the noise occurs (startup, load, idle)",
            "Check for loose panels or visible obstructions",
            "Reduce load on the asset until inspected",
          ],
        };
      } else if (/(broken|crack|shatter|snap|jam|stuck|jammed)/.test(text)) {
        result = {
          title: "Physical damage or jam",
          category: "Hardware",
          priority: "High",
          checks: [
            "Stop using the asset to prevent further damage",
            "Photograph the visible damage if possible",
            "Cordon off the area if debris is present",
          ],
        };
      } else if (/(slow|lag|freeze|crash|error|software|glitch)/.test(text)) {
        result = {
          title: "Software or performance issue",
          category: "Software",
          priority: "Low",
          checks: [
            "Restart the application or device",
            "Confirm the issue is reproducible",
            "Note any error messages shown on screen",
          ],
        };
      } else {
        result = {
          title: "General maintenance issue",
          category: "General",
          priority: "Medium",
          checks: [
            "Confirm the asset is safe to leave as-is until inspected",
            "Note the exact location and time first observed",
            "Avoid attempting repairs without authorization",
          ],
        };
      }
      cb(result);
    }, 1500);
  }

  /* ---------------------------------------------------------------------
   6. ROUTING
--------------------------------------------------------------------- */
  let currentAdminView = "dashboard";
  let APP_MODE = "auth"; // 'auth' | 'console' | 'portal' | 'public'
  let selectedAuthRole = "Admin";
  let authMode = "login"; // 'login' | 'signup'

  function boot() {
    seedIfEmpty();
    const params = new URLSearchParams(location.search);

    if (params.get("view") === "public") {
      APP_MODE = "public";
      renderPublicApp(params.get("asset"));
      bindGlobalModalClosers();
      return;
    }

    const session = getSession();
    if (session) {
      enterApp(session);
    } else {
      renderAuthView();
    }
    bindGlobalModalClosers();
  }

  /* -------- Auth gate -------- */
  function renderAuthView() {
    APP_MODE = "auth";
    document.getElementById("authView").classList.add("active");
    setAuthRole("Admin");
    setAuthMode("login");

    document.querySelectorAll(".role-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        setAuthRole(tab.dataset.role);
      });
    });
    document
      .getElementById("mode-login")
      .addEventListener("click", function () {
        setAuthMode("login");
      });
    document
      .getElementById("mode-signup")
      .addEventListener("click", function () {
        setAuthMode("signup");
      });
    document
      .getElementById("login-form")
      .addEventListener("submit", handleLoginSubmit);
    document
      .getElementById("signup-form")
      .addEventListener("submit", handleSignupSubmit);
  }
  function setAuthRole(role) {
    selectedAuthRole = role;
    document.querySelectorAll(".role-tab").forEach(function (tab) {
      tab.classList.toggle("active", tab.dataset.role === role);
    });
    document.getElementById("login-submit").textContent = "Log in as " + role;
    document.getElementById("signup-submit").textContent =
      "Create " + role + " account";
    hideAuthError();
  }
  function setAuthMode(mode) {
    authMode = mode;
    document
      .getElementById("mode-login")
      .classList.toggle("active", mode === "login");
    document
      .getElementById("mode-signup")
      .classList.toggle("active", mode === "signup");
    document
      .getElementById("login-form")
      .classList.toggle("hidden", mode !== "login");
    document
      .getElementById("signup-form")
      .classList.toggle("hidden", mode !== "signup");
    hideAuthError();
  }
  function showAuthError(msg) {
    const el = document.getElementById("auth-error");
    el.textContent = msg;
    el.classList.remove("hidden");
  }
  function hideAuthError() {
    document.getElementById("auth-error").classList.add("hidden");
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;
    const result = loginUser(email, password, selectedAuthRole);
    if (!result.ok) {
      showAuthError(result.error);
      return;
    }
    document.getElementById("authView").classList.remove("active");
    enterApp(result.user);
  }
  function handleSignupSubmit(e) {
    e.preventDefault();
    const name = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const password = document.getElementById("signup-password").value;
    if (!name || !email || password.length < 4) {
      showAuthError(
        "Please fill in your name, email, and a password of at least 4 characters.",
      );
      return;
    }
    const result = signupUser(name, email, password, selectedAuthRole);
    if (!result.ok) {
      showAuthError(result.error);
      return;
    }
    document.getElementById("authView").classList.remove("active");
    enterApp(result.user);
  }

  /* -------- Dispatch to role dashboard -------- */
  function enterApp(session) {
    if (session.role === "User") {
      APP_MODE = "portal";
      document.getElementById("userPortal").classList.add("active");
      initUserPortal(session);
    } else {
      APP_MODE = "console";
      document.getElementById("adminApp").classList.add("active");
      initAdminNav(session);
      applyRoleUI(session.role);
      renderAll();
    }
  }
  function logout() {
    clearSession();
    location.href = location.pathname;
  }

  function applyRoleUI(role) {
    const isAdmin = role === "Admin";
    document.getElementById("nav-users").classList.toggle("hidden", !isAdmin);
    document
      .getElementById("btn-new-asset")
      .classList.toggle("hidden", !isAdmin);
    document
      .getElementById("btn-reset-demo")
      .classList.toggle("hidden", !isAdmin);
    document.getElementById("console-subtitle").textContent = isAdmin
      ? "Asset Ops Console"
      : "Technician Workspace";
  }

  function initAdminNav(session) {
    document.getElementById("console-name").textContent = session.name;
    document.getElementById("console-role").textContent = session.role;
    document.getElementById("console-avatar").textContent = session.name
      .charAt(0)
      .toUpperCase();
    document
      .getElementById("btn-logout-console")
      .addEventListener("click", logout);

    document.querySelectorAll(".nav-link").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setAdminView(btn.dataset.nav);
      });
    });
    setAdminView("dashboard");
  }
  function setAdminView(view) {
    currentAdminView = view;
    document
      .querySelectorAll(".view")
      .forEach((v) => v.classList.add("hidden"));
    document.getElementById("view-" + view).classList.remove("hidden");
    document.querySelectorAll(".nav-link").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.nav === view);
    });
    if (view === "users") renderUsersTable();
  }

  function renderAll() {
    renderDashboard();
    renderAssetsTable();
    renderIssuesList();
  }

  /* -------- Users view (admin only) -------- */
  function renderUsersTable() {
    const tbody = document.getElementById("user-table-body");
    const users = getUsers()
      .slice()
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    const session = getSession();
    if (users.length === 0) {
      tbody.innerHTML =
        '<tr class="empty-row"><td colspan="5">No accounts yet.</td></tr>';
      return;
    }
    tbody.innerHTML = users
      .map(function (u) {
        const isSelf = session && session.id === u.id;
        return (
          "<tr>" +
          '<td style="padding-left:24px;">' +
          esc(u.name) +
          (isSelf
            ? ' <span class="mono" style="color:var(--text-soft); font-size:11px;">(you)</span>'
            : "") +
          "</td>" +
          "<td>" +
          esc(u.email) +
          "</td>" +
          '<td><span class="badge" data-status="' +
          (u.role === "Admin"
            ? "Operational"
            : u.role === "Technician"
              ? "Under Maintenance"
              : "Under Inspection") +
          '">' +
          esc(u.role) +
          "</span></td>" +
          "<td>" +
          fmtDate(u.createdAt) +
          "</td>" +
          "<td>" +
          (isSelf
            ? ""
            : '<button class="row-link" data-remove-user="' +
              esc(u.id) +
              '" style="color:var(--danger);">Remove</button>') +
          "</td>" +
          "</tr>"
        );
      })
      .join("");
    tbody.querySelectorAll("[data-remove-user]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (
          !confirm(
            "Remove this account? They will need to sign up again to regain access.",
          )
        )
          return;
        const users2 = getUsers().filter(
          (u) => u.id !== btn.dataset.removeUser,
        );
        saveData(KEYS.users, users2);
        showToast("Account removed.");
        renderUsersTable();
      });
    });
  }

  /* -------- User portal (role: User) -------- */
  function initUserPortal(session) {
    document.getElementById("portal-name").textContent = session.name;
    document.getElementById("portal-role").textContent = session.role;
    document
      .getElementById("btn-logout-portal")
      .addEventListener("click", logout);
    document
      .getElementById("portal-search")
      .addEventListener("input", function () {
        renderPortalAssetList(session);
      });
    renderPortalAssetList(session);
    renderPortalMyIssues(session);
  }
  function renderPortalAssetList(session) {
    const wrap = document.getElementById("portal-asset-list");
    const search = (
      document.getElementById("portal-search").value || ""
    ).toLowerCase();
    let assets = getAssets();
    if (search)
      assets = assets.filter((a) =>
        (a.name + a.assetCode + a.location).toLowerCase().includes(search),
      );

    if (assets.length === 0) {
      wrap.innerHTML = '<p class="feed-empty">No assets match your search.</p>';
      return;
    }
    wrap.innerHTML = assets
      .map(function (a) {
        return (
          '<div class="asset-browse-row">' +
          '<div class="asset-browse-info">' +
          '<div class="asset-browse-name">' +
          esc(a.name) +
          "</div>" +
          '<div class="asset-browse-meta"><span class="mono">' +
          esc(a.assetCode) +
          "</span> · " +
          esc(a.location) +
          "</div>" +
          "</div>" +
          '<span class="badge" data-status="' +
          esc(a.status) +
          '">' +
          esc(a.status) +
          "</span>" +
          '<button class="btn btn-outline btn-sm" data-report-asset="' +
          esc(a.assetCode) +
          '">Report issue</button>' +
          "</div>"
        );
      })
      .join("");
    wrap.querySelectorAll("[data-report-asset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openReportForm(btn.dataset.reportAsset, session.name);
      });
    });
  }
  function renderPortalMyIssues(session) {
    const wrap = document.getElementById("portal-my-issues");
    const mine = getIssues()
      .filter((i) => i.reporterName === session.name)
      .sort((a, b) => new Date(b.reportDate) - new Date(a.reportDate));
    if (mine.length === 0) {
      wrap.innerHTML =
        '<p class="feed-empty">You haven\'t reported any issues yet.</p>';
      return;
    }
    wrap.innerHTML = mine
      .map(function (i) {
        const asset = findAsset(i.assetCode);
        return (
          '<div class="my-issue-row">' +
          '<div class="my-issue-row-head">' +
          '<span style="font-weight:600; font-size:13.5px;">' +
          esc(i.title) +
          "</span>" +
          '<span class="badge" data-status="' +
          esc(i.status) +
          '">' +
          esc(i.status) +
          "</span>" +
          "</div>" +
          '<div class="mini-issue-id mono">' +
          esc(i.issueId) +
          " · " +
          esc(i.assetCode) +
          (asset ? " — " + esc(asset.name) : "") +
          " · " +
          fmtDate(i.reportDate) +
          "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  /* ---------------------------------------------------------------------
   7. DASHBOARD VIEW
--------------------------------------------------------------------- */
  function renderDashboard() {
    const assets = getAssets(),
      issues = getIssues(),
      history = getHistory();
    document.getElementById("stat-total").textContent = assets.length;
    document.getElementById("stat-active").textContent = issues.filter(
      (i) => !["Resolved", "Closed"].includes(i.status),
    ).length;
    document.getElementById("stat-oos").textContent = assets.filter(
      (a) => a.status === "Out of Service",
    ).length;

    const feed = document.getElementById("activity-feed");
    const recent = history
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);
    if (recent.length === 0) {
      feed.innerHTML = '<li class="feed-empty">No activity yet.</li>';
      return;
    }
    feed.innerHTML = recent
      .map(function (h) {
        return (
          '<li class="feed-item"><div class="feed-dot"></div><div class="feed-body">' +
          '<div class="feed-title">' +
          esc(h.action) +
          "</div>" +
          '<div class="feed-meta"><span class="code mono">' +
          esc(h.assetCode) +
          "</span> · " +
          esc(h.actor) +
          " · " +
          fmtDate(h.date) +
          "</div>" +
          (h.details
            ? '<div class="feed-meta">' + esc(h.details) + "</div>"
            : "") +
          "</div></li>"
        );
      })
      .join("");
  }

  /* ---------------------------------------------------------------------
   8. ASSETS VIEW
--------------------------------------------------------------------- */
  function renderAssetsTable() {
    const tbody = document.getElementById("asset-table-body");
    const search = (
      document.getElementById("asset-search").value || ""
    ).toLowerCase();
    const statusFilter = document.getElementById("asset-status-filter").value;
    let assets = getAssets();

    if (search) {
      assets = assets.filter((a) =>
        (a.name + a.assetCode + a.location).toLowerCase().includes(search),
      );
    }
    if (statusFilter) {
      assets = assets.filter((a) => a.status === statusFilter);
    }

    if (assets.length === 0) {
      tbody.innerHTML =
        '<tr class="empty-row"><td colspan="7">No assets match your filters.</td></tr>';
      return;
    }

    tbody.innerHTML = assets
      .map(function (a) {
        return (
          "<tr>" +
          '<td style="padding-left:24px;" class="asset-code-cell">' +
          esc(a.assetCode) +
          "</td>" +
          "<td>" +
          esc(a.name) +
          "</td>" +
          "<td>" +
          esc(a.category) +
          "</td>" +
          "<td>" +
          esc(a.location) +
          "</td>" +
          "<td>" +
          esc(a.condition) +
          "</td>" +
          '<td><span class="badge" data-status="' +
          esc(a.status) +
          '">' +
          esc(a.status) +
          "</span></td>" +
          '<td><button class="row-link" data-open-asset="' +
          esc(a.assetCode) +
          '">View →</button></td>' +
          "</tr>"
        );
      })
      .join("");

    tbody.querySelectorAll("[data-open-asset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openAssetDetail(btn.dataset.openAsset);
      });
    });
  }

  function openAssetForm() {
    document.getElementById("asset-form").reset();
    document.getElementById("asset-form-error").classList.add("hidden");
    openModal("modal-asset-form");
  }

  function handleAssetFormSubmit(e) {
    e.preventDefault();
    const name = document.getElementById("f-name").value.trim();
    const location_ = document.getElementById("f-location").value.trim();
    const category = document.getElementById("f-category").value;
    const condition = document.getElementById("f-condition").value;
    const errEl = document.getElementById("asset-form-error");

    if (!name || !location_) {
      errEl.textContent = "Name and location are required.";
      errEl.classList.remove("hidden");
      return;
    }
    const code = nextAssetCode();
    const assets = getAssets();
    if (assets.some((a) => a.assetCode === code)) {
      errEl.textContent =
        "Generated asset code already exists — please try again.";
      errEl.classList.remove("hidden");
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    assets.push({
      assetCode: code,
      name,
      category,
      location: location_,
      condition,
      status: "Operational",
      lastServiceDate: today,
      nextServiceDate: "",
      publicUrl: publicUrlFor(code),
    });
    saveData(KEYS.assets, assets);
    addHistory(
      code,
      "Admin",
      "Asset Registered",
      name + " added to the registry",
    );
    closeModal("modal-asset-form");
    showToast("Asset " + code + " registered.");
    renderAll();
    openAssetDetail(code);
  }

  /* ---------------------------------------------------------------------
   9. ASSET DETAIL MODAL (history timeline, QR, linked issues)
--------------------------------------------------------------------- */
  function openAssetDetail(code) {
    const asset = findAsset(code);
    if (!asset) return;
    document.getElementById("detail-title").textContent =
      asset.name + " — " + asset.assetCode;
    document.getElementById("detail-body").innerHTML =
      renderAssetDetailBody(asset);
    openModal("modal-asset-detail");

    const qrWrap = document.getElementById("qr-target");
    if (qrWrap && window.QRCode) {
      qrWrap.innerHTML = "";
      new QRCode(qrWrap, {
        text: absolutePublicUrl(asset.assetCode),
        width: 128,
        height: 128,
        colorDark: "#0F1E38",
        colorLight: "#ffffff",
      });
    }

    const statusSel = document.getElementById("admin-status-select");
    if (statusSel) {
      statusSel.addEventListener("change", function () {
        const newStatus = statusSel.value;
        updateAsset(asset.assetCode, { status: newStatus });
        addHistory(
          asset.assetCode,
          "Admin",
          "Status Changed",
          'Status manually set to "' + newStatus + '"',
        );
        showToast("Asset status updated.");
        renderAll();
        openAssetDetail(asset.assetCode);
      });
    }
  }

  function renderAssetDetailBody(asset) {
    const issues = getIssues()
      .filter((i) => i.assetCode === asset.assetCode)
      .sort((a, b) => new Date(b.reportDate) - new Date(a.reportDate));
    const history = getHistory()
      .filter((h) => h.assetCode === asset.assetCode)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    const statuses = [
      "Operational",
      "Issue Reported",
      "Under Inspection",
      "Under Maintenance",
      "Out of Service",
      "Retired",
    ];

    let html = '<div class="detail-grid">';
    html += "<div>";
    html += '<div class="detail-facts">';
    html += fact("Category", asset.category);
    html += fact("Location", asset.location);
    html += fact("Condition", asset.condition);
    html += fact(
      "Current status",
      '<span class="badge" data-status="' +
        esc(asset.status) +
        '">' +
        esc(asset.status) +
        "</span>",
    );
    html += fact("Last service", fmtDate(asset.lastServiceDate));
    html += fact(
      "Next service",
      asset.nextServiceDate ? fmtDate(asset.nextServiceDate) : "—",
    );
    html += "</div>";

    html +=
      '<div class="fact" style="margin-bottom:18px;"><label>Override status</label>';
    html +=
      '<div class="status-editor"><select class="select-input" id="admin-status-select">' +
      statuses
        .map(
          (s) =>
            '<option value="' +
            s +
            '"' +
            (s === asset.status ? " selected" : "") +
            ">" +
            s +
            "</option>",
        )
        .join("") +
      "</select></div></div>";

    html +=
      '<div class="section-title">Reported issues (' +
      issues.length +
      ")</div>";
    if (issues.length === 0) {
      html += '<p class="feed-empty">No issues logged for this asset.</p>';
    } else {
      issues.forEach(function (i) {
        html +=
          '<div class="mini-issue"><div class="mini-issue-head">' +
          '<span class="mini-issue-title">' +
          esc(i.title) +
          "</span>" +
          '<span class="badge" data-status="' +
          esc(i.status) +
          '">' +
          esc(i.status) +
          "</span></div>" +
          '<div class="mini-issue-id mono">' +
          esc(i.issueId) +
          " · " +
          esc(i.priority) +
          " priority · " +
          fmtDate(i.reportDate) +
          "</div></div>";
      });
    }
    html += "</div>"; // end left col

    html += "<div>";
    html += '<div class="qr-card">';
    html += '<div class="qr-canvas-wrap" id="qr-target"></div>';
    html += '<div class="qr-code-label">' + esc(asset.assetCode) + "</div>";
    html +=
      '<a class="qr-link" target="_blank" href="' +
      esc(publicUrlFor(asset.assetCode)) +
      '">Open public page →</a>';
    html += "</div>";

    html += '<div class="section-title">History timeline</div>';
    if (history.length === 0) {
      html += '<p class="feed-empty">No history yet.</p>';
    } else {
      html +=
        '<ul class="timeline">' +
        history
          .map(function (h) {
            return (
              '<li><div class="tl-action">' +
              esc(h.action) +
              "</div>" +
              '<div class="tl-meta">' +
              esc(h.actor) +
              " · " +
              fmtDate(h.date) +
              "</div>" +
              (h.details
                ? '<div class="tl-details">' + esc(h.details) + "</div>"
                : "") +
              "</li>"
            );
          })
          .join("") +
        "</ul>";
    }
    html += "</div>"; // end right col
    html += "</div>"; // end detail-grid
    return html;
  }
  function fact(label, val) {
    return (
      '<div class="fact"><label>' +
      esc(label) +
      "</label><div>" +
      val +
      "</div></div>"
    );
  }

  /* ---------------------------------------------------------------------
   10. ISSUES VIEW (issue management / resolution workflow)
--------------------------------------------------------------------- */
  const ISSUE_STATUSES = [
    "Reported",
    "Assigned",
    "Inspection Started",
    "Maintenance In Progress",
    "Resolved",
    "Closed",
  ];

  function renderIssuesList() {
    const wrap = document.getElementById("issue-list");
    const statusFilter = document.getElementById("issue-status-filter").value;
    const session = getSession();
    const isAdmin = session && session.role === "Admin";

    let issues = getIssues()
      .slice()
      .sort((a, b) => new Date(b.reportDate) - new Date(a.reportDate));

    if (session && session.role === "Technician") {
      issues = issues.filter((i) => i.assignee === session.name);
    }

    if (statusFilter) issues = issues.filter((i) => i.status === statusFilter);

    if (issues.length === 0) {
      wrap.innerHTML =
        '<div class="panel"><p class="feed-empty">' +
        (session && session.role === "Technician"
          ? "You have no assigned issues."
          : "No issues match this filter.") +
        "</p></div>";
      return;
    }

    const techs = getUsers().filter((u) => u.role === "Technician");

    wrap.innerHTML = issues
      .map(function (i) {
        const asset = findAsset(i.assetCode);

        let assigneeHtml = "";
        if (isAdmin) {
          assigneeHtml =
            '<select class="select-input issue-assignee-select" data-issue="' +
            esc(i.issueId) +
            '">' +
            '<option value="">Unassigned</option>' +
            techs
              .map(
                (t) =>
                  '<option value="' +
                  esc(t.name) +
                  '"' +
                  (t.name === i.assignee ? " selected" : "") +
                  ">" +
                  esc(t.name) +
                  "</option>",
              )
              .join("") +
            "</select>";
        } else {
          assigneeHtml =
            '<div style="padding-top:10px; font-size:13.5px;">' +
            (i.assignee ? esc(i.assignee) : "Unassigned") +
            "</div>";
        }

        return (
          '<div class="panel" style="margin-bottom:14px;">' +
          '<div class="mini-issue-head" style="margin-bottom:10px;">' +
          "<div>" +
          '<div style="font-size:15px; font-weight:700;">' +
          esc(i.title) +
          "</div>" +
          '<div class="mini-issue-id mono" style="margin-top:3px;">' +
          esc(i.issueId) +
          " · " +
          esc(i.assetCode) +
          (asset ? " — " + esc(asset.name) : "") +
          " · Reported by " +
          esc(i.reporterName || "Anonymous") +
          "</div>" +
          "</div>" +
          '<span class="pri" data-pri="' +
          esc(i.priority) +
          '">' +
          esc(i.priority) +
          "</span>" +
          "</div>" +
          '<p style="font-size:13.5px; color:var(--text-soft); margin-bottom:14px;">' +
          esc(i.description) +
          "</p>" +
          '<div class="form-grid">' +
          '<div class="field"><label>Status</label>' +
          '<select class="select-input issue-status-select" data-issue="' +
          esc(i.issueId) +
          '">' +
          ISSUE_STATUSES.map(
            (s) =>
              '<option value="' +
              s +
              '"' +
              (s === i.status ? " selected" : "") +
              ">" +
              s +
              "</option>",
          ).join("") +
          "</select>" +
          "</div>" +
          '<div class="field"><label>Assigned to</label>' +
          assigneeHtml +
          "</div>" +
          '<div class="field full"><label>Technician notes / parts used</label>' +
          '<textarea class="issue-notes" data-issue="' +
          esc(i.issueId) +
          '" placeholder="e.g. Replaced HDMI cable, cleaned dust filter">' +
          esc(i.maintenanceNotes) +
          "</textarea>" +
          "</div>" +
          "</div>" +
          '<div class="form-actions">' +
          '<button class="btn btn-primary btn-sm btn-save-issue" data-issue="' +
          esc(i.issueId) +
          '">Save update</button>' +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    wrap.querySelectorAll(".btn-save-issue").forEach(function (btn) {
      btn.addEventListener("click", function () {
        saveIssueUpdate(btn.dataset.issue);
      });
    });
  }

  function saveIssueUpdate(issueId) {
    const statusSel = document.querySelector(
      '.issue-status-select[data-issue="' + issueId + '"]',
    );
    const notesEl = document.querySelector(
      '.issue-notes[data-issue="' + issueId + '"]',
    );
    const assigneeSel = document.querySelector(
      '.issue-assignee-select[data-issue="' + issueId + '"]',
    );

    const issue = getIssues().find((i) => i.issueId === issueId);
    if (!issue) return;

    let newStatus = statusSel.value;
    const notes = notesEl.value;
    const newAssignee = assigneeSel ? assigneeSel.value : issue.assignee;

    const statusChanged = newStatus !== issue.status;
    const assigneeChanged = newAssignee !== issue.assignee;

    // Auto-update to Assigned if it was Reported and an assignee is set
    if (newStatus === "Reported" && newAssignee && assigneeChanged) {
      newStatus = "Assigned";
    }

    updateIssue(issueId, {
      status: newStatus,
      maintenanceNotes: notes,
      assignee: newAssignee,
    });

    const sessionName = getSession() ? getSession().name : "System";

    if (assigneeChanged) {
      addHistory(
        issue.assetCode,
        sessionName,
        "Issue Assigned",
        issue.issueId + " assigned to " + (newAssignee || "Unassigned"),
      );
    }
    if (newStatus !== issue.status) {
      addHistory(
        issue.assetCode,
        sessionName,
        "Issue Status Changed",
        issue.issueId + ' moved to "' + newStatus + '"',
      );
    } else if (!assigneeChanged && notes !== issue.maintenanceNotes) {
      addHistory(
        issue.assetCode,
        sessionName,
        "Maintenance Notes Updated",
        "Notes updated on " + issue.issueId,
      );
    }

    // Workflow rule: propagate issue status to parent asset status + history
    const assetStatusMap = {
      Reported: "Issue Reported",
      Assigned: "Issue Reported",
      "Inspection Started": "Under Inspection",
      "Maintenance In Progress": "Under Maintenance",
    };

    const asset = findAsset(issue.assetCode);
    if (asset) {
      if (assetStatusMap[newStatus]) {
        updateAsset(asset.assetCode, {
          status: assetStatusMap[newStatus],
        });
        addHistory(
          asset.assetCode,
          "System",
          "Asset Status Synced",
          'Asset status set to "' +
            assetStatusMap[newStatus] +
            '" from issue ' +
            issueId,
        );
      } else if (newStatus === "Resolved" || newStatus === "Closed") {
        const stillOpen = getIssues().some(
          (i) =>
            i.assetCode === asset.assetCode &&
            i.issueId !== issueId &&
            !["Resolved", "Closed"].includes(i.status),
        );
        if (!stillOpen) {
          updateAsset(asset.assetCode, {
            status: "Operational",
            lastServiceDate: new Date().toISOString().slice(0, 10),
          });
          addHistory(
            asset.assetCode,
            "System",
            "Asset Status Synced",
            "All issues cleared — asset marked Operational",
          );
        }
      }
    }

    showToast("Issue " + issueId + " updated.");
    renderAll();
  }

  /* ---------------------------------------------------------------------
   11. PUBLIC ASSET PAGE
--------------------------------------------------------------------- */
  function renderPublicApp(code) {
    document.getElementById("publicApp").classList.add("active");
    const content = document.getElementById("public-content");
    const asset = findAsset(code);

    if (!asset) {
      content.innerHTML =
        '<div class="tag-card"><div class="punch"></div>' +
        '<div class="tag-eyebrow">Not found</div>' +
        '<h2 class="tag-name">Asset record unavailable</h2>' +
        '<p class="public-note">We could not find an asset matching "' +
        esc(code || "") +
        '". Check the tag and try scanning again.</p></div>';
      return;
    }

    content.innerHTML =
      '<div class="tag-card"><div class="punch"></div>' +
      '<div class="tag-eyebrow">Asset record</div>' +
      '<h2 class="tag-name">' +
      esc(asset.name) +
      "</h2>" +
      '<div class="tag-code">' +
      esc(asset.assetCode) +
      "</div>" +
      '<div class="tag-status"><span class="badge" data-status="' +
      esc(asset.status) +
      '">' +
      esc(asset.status) +
      "</span></div>" +
      '<div class="tag-divider"></div>' +
      '<div class="tag-facts">' +
      tagFact("Location", asset.location) +
      tagFact("Category", asset.category) +
      tagFact("Condition", asset.condition) +
      tagFact("Asset code", asset.assetCode) +
      "</div>" +
      "</div>" +
      '<button class="report-cta" id="btn-report-issue">Report an issue with this asset</button>' +
      '<p class="public-note">Maintenance history and internal notes are only visible to facilities staff.</p>';

    document
      .getElementById("btn-report-issue")
      .addEventListener("click", function () {
        openReportForm(asset.assetCode);
      });
  }
  function tagFact(label, val) {
    return (
      '<div class="tag-fact"><label>' +
      esc(label) +
      "</label><div>" +
      esc(val) +
      "</div></div>"
    );
  }

  /* Issue reporting form + Mock AI Triage (used from public page) */
  let pendingTriage = null;

  function openReportForm(assetCode, prefillName) {
    const wrap = document.getElementById("report-form-wrap");
    wrap.innerHTML =
      '<div class="field full"><label>Reported by</label><input type="text" id="r-name" value="' +
      esc(prefillName || "") +
      '" placeholder="Your name (optional)"></div>' +
      '<div class="field full" style="margin-top:14px;"><label>Describe the problem</label>' +
      '<textarea id="r-complaint" placeholder="e.g. The AC unit is leaking water near the vent"></textarea></div>' +
      '<button type="button" class="btn btn-outline" id="btn-run-ai" style="margin-top:12px;">✨ Run mock AI triage</button>' +
      '<div id="ai-result-wrap"></div>' +
      '<div class="form-actions">' +
      '<button type="button" class="btn btn-outline" data-close-modal>Cancel</button>' +
      '<button type="button" class="btn btn-primary" id="btn-submit-issue">Submit report</button>' +
      "</div>";

    pendingTriage = null;
    openModal("modal-report-issue");

    document
      .getElementById("btn-run-ai")
      .addEventListener("click", function () {
        const text = document.getElementById("r-complaint").value.trim();
        if (!text) {
          showToast("Describe the problem first.");
          return;
        }
        const resultWrap = document.getElementById("ai-result-wrap");
        resultWrap.innerHTML =
          '<div class="ai-box"><div class="ai-loading"><div class="spinner"></div>Analyzing complaint…</div></div>';
        mockAiTriage(text, function (result) {
          pendingTriage = result;
          resultWrap.innerHTML =
            '<div class="ai-box"><div class="ai-box-head"><div class="ai-dot"></div><span>AI triage result — editable</span></div>' +
            '<div class="field full"><label>Suggested title</label><input type="text" id="ai-title" value="' +
            esc(result.title) +
            '"></div>' +
            '<div class="form-grid" style="margin-top:12px;">' +
            '<div class="field"><label>Category</label><input type="text" id="ai-category" value="' +
            esc(result.category) +
            '"></div>' +
            '<div class="field"><label>Priority</label><select id="ai-priority">' +
            ["Low", "Medium", "High", "Critical"]
              .map(
                (p) =>
                  "<option" +
                  (p === result.priority ? " selected" : "") +
                  ">" +
                  p +
                  "</option>",
              )
              .join("") +
            "</select></div>" +
            "</div>" +
            '<div class="field full" style="margin-top:12px;"><label>Suggested initial checks</label>' +
            '<textarea id="ai-checks" rows="3">' +
            esc(result.checks.join("\\n")) +
            "</textarea></div>" +
            "</div>";
        });
      });

    document
      .getElementById("btn-submit-issue")
      .addEventListener("click", function () {
        submitIssueReport(assetCode);
      });
  }

  function submitIssueReport(assetCode) {
    const complaint = document.getElementById("r-complaint").value.trim();
    if (!complaint) {
      showToast("Please describe the problem before submitting.");
      return;
    }
    const name = document.getElementById("r-name").value.trim() || "Anonymous";

    let title, category, priority, checks;
    const titleEl = document.getElementById("ai-title");
    if (titleEl) {
      title = titleEl.value.trim();
      category = document.getElementById("ai-category").value.trim();
      priority = document.getElementById("ai-priority").value;
      checks = document.getElementById("ai-checks").value;
    } else {
      title = complaint.length > 60 ? complaint.slice(0, 57) + "…" : complaint;
      category = "General";
      priority = "Medium";
      checks = "";
    }

    const issues = getIssues();
    const issueId = nextIssueId();
    const fullDescription =
      complaint + (checks ? "\\n\\nSuggested initial checks:\\n" + checks : "");

    issues.push({
      issueId,
      assetCode,
      title: title || "Reported issue",
      description: fullDescription,
      priority,
      category,
      reporterName: name,
      status: "Reported",
      maintenanceNotes: "",
      reportDate: new Date().toISOString(),
    });
    saveData(KEYS.issues, issues);

    const asset = findAsset(assetCode);
    if (asset && asset.status === "Operational") {
      updateAsset(assetCode, { status: "Issue Reported" });
    }
    addHistory(
      assetCode,
      name,
      "Issue Reported",
      issueId + " created: " + (title || complaint.slice(0, 40)),
    );

    closeModal("modal-report-issue");
    showToast("Issue reported. Thanks — a technician has been notified.");

    if (APP_MODE === "portal") {
      const session = getSession();
      renderPortalAssetList(session);
      renderPortalMyIssues(session);
    } else {
      renderPublicApp(assetCode);
    }
  }

  /* ---------------------------------------------------------------------
   12. MODAL HELPERS
--------------------------------------------------------------------- */
  function openModal(id) {
    document.getElementById(id).classList.add("active");
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove("active");
  }
  function bindGlobalModalClosers() {
    document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const overlay = btn.closest(".modal-overlay");
        if (overlay) closeModal(overlay.id);
      });
    });
    document.querySelectorAll(".modal-overlay").forEach(function (overlay) {
      overlay.addEventListener("click", function (e) {
        if (e.target === overlay) closeModal(overlay.id);
      });
    });
  }

  /* ---------------------------------------------------------------------
   13. EVENT WIRING (admin-only controls)
--------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    boot();

    document
      .getElementById("btn-new-asset")
      .addEventListener("click", openAssetForm);
    document
      .getElementById("asset-form")
      .addEventListener("submit", handleAssetFormSubmit);
    document
      .getElementById("btn-reset-demo")
      .addEventListener("click", function () {
        if (
          confirm(
            "This will erase all current assets, issues, and history, and restore the original demo data. Continue?",
          )
        ) {
          resetDemoData();
        }
      });
    document
      .getElementById("asset-search")
      .addEventListener("input", renderAssetsTable);
    document
      .getElementById("asset-status-filter")
      .addEventListener("change", renderAssetsTable);
    document
      .getElementById("issue-status-filter")
      .addEventListener("change", renderIssuesList);
  });
})();
