const STORAGE_KEY = "SMARTPAY_APP_DB_V2";
const SESSION_KEY = "SMARTPAY_DEVICE_SESSION_V2";
const FIREBASE_DB_URL = "https://smartpay-44ebc-default-rtdb.firebaseio.com";
const FIREBASE_NODE_URL = `${FIREBASE_DB_URL}/smartpay_db.json`;

const INDIAN_BANKS = [
  "State Bank of India (SBI)",
  "HDFC Bank",
  "ICICI Bank",
  "Punjab National Bank (PNB)",
  "Axis Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Union Bank of India",
  "Bank of India",
  "Indian Bank",
  "Central Bank of India",
  "Indian Overseas Bank",
  "UCO Bank",
  "Bank of Maharashtra",
  "Punjab & Sind Bank",
  "Kotak Mahindra Bank",
  "IndusInd Bank",
  "Yes Bank",
  "IDFC FIRST Bank",
  "Federal Bank",
  "Bandhan Bank",
  "RBL Bank",
  "South Indian Bank",
  "Karnataka Bank",
  "Karur Vysya Bank",
  "City Union Bank",
  "Tamilnad Mercantile Bank",
  "DCB Bank",
  "CSB Bank",
  "Dhanlaxmi Bank",
  "Jammu & Kashmir Bank",
  "Nainital Bank",
  "IDBI Bank",
  "AU Small Finance Bank",
  "Equitas Small Finance Bank",
  "Ujjivan Small Finance Bank",
  "Jana Small Finance Bank",
  "Suryoday Small Finance Bank",
  "Utkarsh Small Finance Bank",
  "ESAF Small Finance Bank",
  "Fincare Small Finance Bank",
  "North East Small Finance Bank",
  "Capital Small Finance Bank",
  "Shivalik Small Finance Bank",
  "Unity Small Finance Bank",
  "Airtel Payments Bank",
  "India Post Payments Bank (IPPB)",
  "Paytm Payments Bank",
  "Fino Payments Bank",
  "Jio Payments Bank",
  "NSDL Payments Bank",
  "Saraswat Co-operative Bank",
  "Cosmos Co-operative Bank",
  "Shamrao Vithal Co-operative Bank (SVC)",
  "Abhyudaya Co-operative Bank",
  "Bharat Co-operative Bank",
  "TJSB Sahakari Bank",
  "Janata Sahakari Bank",
  "Kalupur Commercial Co-operative Bank",
  "Mehsana Urban Co-operative Bank",
  "Andhra Pragathi Grameena Bank",
  "Andhra Pradesh Grameena Vikas Bank",
  "Baroda Gujarat Gramin Bank",
  "Baroda Rajasthan Kshetriya Gramin Bank",
  "Baroda UP Bank",
  "Chhattisgarh Rajya Gramin Bank",
  "Dakshin Bihar Gramin Bank",
  "Himachal Pradesh Gramin Bank",
  "Karnataka Gramin Bank",
  "Karnataka Vikas Grameena Bank",
  "Kerala Gramin Bank",
  "Madhya Pradesh Gramin Bank",
  "Maharashtra Gramin Bank",
  "Odisha Gramya Bank",
  "Prathama UP Gramin Bank",
  "Punjab Gramin Bank",
  "Rajasthan Marudhara Gramin Bank",
  "Sarva Haryana Gramin Bank",
  "Tamil Nadu Grama Bank",
  "Telangana Grameena Bank",
  "Uttar Bihar Gramin Bank",
  "Uttarakhand Gramin Bank",
  "Bangiya Gramin Vikash Bank",
  "Standard Chartered Bank India",
  "HSBC India",
  "Citibank India",
  "Deutsche Bank India",
  "DBS Bank India"
];

function createEmptyAccountState(user) {
  return {
    agentId: user.agentId,
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    password: user.password,
    walletBalance: 0,
    totalCredit: 0,
    totalDebit: 0,
    commissionEarned: 0,
    banks: [],
    deposits: [],
    withdrawals: [],
    queries: [],
    commissionLogs: []
  };
}

const DEFAULT_DB = {
  isLoggedIn: false,
  currentUser: null,
  users: [],
  networkAddresses: {
    TRC20: "TX9kLmP7vQ2rN8wJ4cB6yH3zF5sD1aE9pW",
    BEP20: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    MATIC: "0x9B3a54D092f1e88B72c4A19f3E4C8910aB21D90E",
    ARBITRUM: "0x4F2e89A1cD73b6109E82a4C55B19d03F7e12A84C",
    SOLANA: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
    TON: "UQD4v9K2mP8xR7wL1nC6yH3zF5sD1aE9pW2qT8vB4kM"
  },
  banks: [],
  deposits: [],
  withdrawals: [],
  queries: [],
  commissionLogs: []
};

const USDT_INR_RATE = 88.50;
let selectedDepositPlan = "Saving";
let selectedDepositUsdt = 90;

function readDeviceSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return { isLoggedIn: false, agentId: null };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { isLoggedIn: false, agentId: null };
    return {
      isLoggedIn: Boolean(parsed.isLoggedIn && parsed.agentId),
      agentId: parsed.agentId || null
    };
  } catch (err) {
    return { isLoggedIn: false, agentId: null };
  }
}

function writeDeviceSession(isLoggedIn, agentId) {
  try {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        isLoggedIn: Boolean(isLoggedIn && agentId),
        agentId: isLoggedIn && agentId ? agentId : null
      })
    );
  } catch (err) {
    console.warn("Session save error:", err);
  }
}

function applyDeviceSessionToState(db) {
  const session = readDeviceSession();
  if (!session.isLoggedIn || !session.agentId) {
    db.isLoggedIn = false;
    db.currentUser = null;
    db.walletBalance = 0;
    db.totalCredit = 0;
    db.totalDebit = 0;
    db.commissionEarned = 0;
    db.commissionLogs = [];
    return db;
  }

  const found = db.users.find((u) => u.agentId === session.agentId);
  if (!found) {
    writeDeviceSession(false, null);
    db.isLoggedIn = false;
    db.currentUser = null;
    db.walletBalance = 0;
    db.totalCredit = 0;
    db.totalDebit = 0;
    db.commissionEarned = 0;
    db.commissionLogs = [];
    return db;
  }

  db.isLoggedIn = true;
  db.currentUser = found;
  db.walletBalance = Number(found.walletBalance || 0);
  db.totalCredit = Number(found.totalCredit || 0);
  db.totalDebit = Number(found.totalDebit || 0);
  db.commissionEarned = Number(found.commissionEarned || 0);
  db.commissionLogs = Array.isArray(found.commissionLogs) ? found.commissionLogs : [];
  return db;
}

function normalizeDB(parsed) {
  const base = JSON.parse(JSON.stringify(DEFAULT_DB));
  if (!parsed || typeof parsed !== "object") return applyDeviceSessionToState(base);
  const merged = {
    ...base,
    ...parsed,
    networkAddresses: {
      ...base.networkAddresses,
      ...(parsed.networkAddresses && typeof parsed.networkAddresses === "object" ? parsed.networkAddresses : {})
    }
  };
  if (!Array.isArray(merged.users)) merged.users = [];
  if (!Array.isArray(merged.banks)) merged.banks = [];
  if (!Array.isArray(merged.deposits)) merged.deposits = [];
  if (!Array.isArray(merged.withdrawals)) merged.withdrawals = [];
  if (!Array.isArray(merged.queries)) merged.queries = [];
  if (!Array.isArray(merged.commissionLogs)) merged.commissionLogs = [];
  return applyDeviceSessionToState(merged);
}

function loadDB() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      const initial = applyDeviceSessionToState(JSON.parse(JSON.stringify(DEFAULT_DB)));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return normalizeDB(JSON.parse(saved));
  } catch (err) {
    const fallback = applyDeviceSessionToState(JSON.parse(JSON.stringify(DEFAULT_DB)));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    } catch (e) {}
    return fallback;
  }
}

function saveDB(db) {
  const normalized = normalizeDB(db);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch (err) {
    console.warn("Storage save error:", err);
  }
  pushDBToFirebase(normalized);
}

async function pushDBToFirebase(db) {
  try {
    const sharedPayload = {
      ...normalizeDB(db),
      isLoggedIn: false,
      currentUser: null
    };
    await fetch(FIREBASE_NODE_URL, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sharedPayload)
    });
  } catch (err) {
    console.warn("Firebase save error:", err);
  }
}

async function syncFromFirebase() {
  try {
    const res = await fetch(`${FIREBASE_NODE_URL}?t=${Date.now()}`, {
      method: "GET",
      cache: "no-store"
    });
    if (!res.ok) return;
    const remoteData = await res.json();
    if (remoteData && typeof remoteData === "object") {
      const wasLoggedIn = state.isLoggedIn;
      state = normalizeDB(remoteData);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {}
      updateDepositAddress();
      if (state.isLoggedIn && state.currentUser) {
        if (!wasLoggedIn) {
          enterAppAfterAuth();
        } else {
          refreshUI();
        }
      } else {
        if (wasLoggedIn) {
          document.getElementById("headerAgentBadge").style.display = "none";
          document.getElementById("bottomNavBar").style.display = "none";
          document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
          document.getElementById("authScreen").classList.add("active");
        }
        refreshUI();
      }
    } else if (remoteData === null) {
      await pushDBToFirebase(state);
    }
  } catch (err) {
    console.warn("Firebase load error:", err);
  }
}

let state = loadDB();

window.addEventListener("storage", function (e) {
  if (e.key === STORAGE_KEY || e.key === SESSION_KEY) {
    const wasLoggedIn = state.isLoggedIn;
    state = loadDB();
    updateDepositAddress();
    if (state.isLoggedIn && state.currentUser) {
      if (!wasLoggedIn) enterAppAfterAuth();
      else refreshUI();
    } else {
      if (wasLoggedIn) {
        document.getElementById("headerAgentBadge").style.display = "none";
        document.getElementById("bottomNavBar").style.display = "none";
        document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
        document.getElementById("authScreen").classList.add("active");
      }
      refreshUI();
    }
  }
});

function formatINR(num) {
  return "₹" + Number(num).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function showToast(msg) {
  const toast = document.getElementById("appToast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2700);
}

// ================= AUTH (REGISTER & SLIDE LOGIN) =================
function switchAuthTab(mode, index) {
  document.querySelectorAll(".auth-tab").forEach((t) => t.classList.remove("active"));
  document.querySelectorAll(".auth-form").forEach((f) => f.classList.remove("active"));

  const pill = document.getElementById("authSliderPill");
  pill.style.transform = `translateX(${index * 100}%)`;

  if (mode === "register") {
    document.getElementById("tabRegisterBtn").classList.add("active");
    document.getElementById("registerForm").classList.add("active");
  } else {
    document.getElementById("tabLoginBtn").classList.add("active");
    document.getElementById("loginForm").classList.add("active");
  }
}

document.getElementById("registerForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const fullName = document.getElementById("regFullName").value.trim();
  const code = document.getElementById("regCountryCode").value;
  const mobile = document.getElementById("regMobile").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const password = document.getElementById("regPassword").value;

  const newAgentId = "SP-" + Math.floor(10000 + Math.random() * 90000);
  const newUser = createEmptyAccountState({
    agentId: newAgentId,
    name: fullName,
    email,
    mobile: `${code} ${mobile}`,
    password
  });

  writeDeviceSession(true, newAgentId);
  state.users.push(newUser);
  state.currentUser = newUser;
  state.walletBalance = 0;
  state.totalCredit = 0;
  state.totalDebit = 0;
  state.commissionEarned = 0;
  state.banks = [];
  state.deposits = [];
  state.withdrawals = [];
  state.queries = [];
  state.commissionLogs = [];
  state.isLoggedIn = true;
  saveDB(state);

  this.reset();
  enterAppAfterAuth();
  showToast(`Account Created! Your Agent ID is ${newAgentId}`);
});

document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const identifier = document.getElementById("loginIdentifier").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;

  const found = state.users.find(
    (u) =>
      (u.email.toLowerCase() === identifier || u.agentId.toLowerCase() === identifier) &&
      u.password === password
  );

  if (!found) {
    showToast("Invalid Gmail ID / Agent ID or Password!");
    return;
  }

  writeDeviceSession(true, found.agentId);
  state.currentUser = found;
  state.walletBalance = Number(found.walletBalance || 0);
  state.totalCredit = Number(found.totalCredit || 0);
  state.totalDebit = Number(found.totalDebit || 0);
  state.commissionEarned = Number(found.commissionEarned || 0);
  state.banks = Array.isArray(found.banks) ? found.banks : [];
  state.deposits = Array.isArray(found.deposits) ? found.deposits : [];
  state.withdrawals = Array.isArray(found.withdrawals) ? found.withdrawals : [];
  state.queries = Array.isArray(found.queries) ? found.queries : [];
  state.commissionLogs = Array.isArray(found.commissionLogs) ? found.commissionLogs : [];
  state.isLoggedIn = true;
  saveDB(state);

  this.reset();
  enterAppAfterAuth();
  showToast(`Welcome back, ${found.name}!`);
});

function syncCurrentUserToUsersList() {
  if (!state.currentUser) return;
  const idx = state.users.findIndex((u) => u.agentId === state.currentUser.agentId);
  const updatedUser = {
    ...state.currentUser,
    walletBalance: state.walletBalance,
    totalCredit: state.totalCredit,
    totalDebit: state.totalDebit,
    commissionEarned: state.commissionEarned,
    banks: state.banks,
    deposits: state.deposits,
    withdrawals: state.withdrawals,
    queries: state.queries,
    commissionLogs: state.commissionLogs
  };
  state.currentUser = updatedUser;
  if (idx !== -1) {
    state.users[idx] = updatedUser;
  }
}

function enterAppAfterAuth() {
  document.getElementById("headerAgentBadge").style.display = "block";
  document.getElementById("bottomNavBar").style.display = "flex";
  switchTab("home");
  refreshUI();
}

function logoutAgent() {
  syncCurrentUserToUsersList();
  writeDeviceSession(false, null);
  state.isLoggedIn = false;
  state.currentUser = null;
  saveDB(state);
  document.getElementById("headerAgentBadge").style.display = "none";
  document.getElementById("bottomNavBar").style.display = "none";
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById("authScreen").classList.add("active");
  showToast("Logged out successfully.");
}

// ================= BANK SEARCH DROPDOWN =================
function renderBankDropdownOptions(filterText = "") {
  const listEl = document.getElementById("bankOptionsList");
  const query = filterText.trim().toLowerCase();
  const filtered = INDIAN_BANKS.filter((b) => b.toLowerCase().includes(query));

  let html = filtered
    .map(
      (bank) => `<div class="bank-option-item" onclick="selectBankOption('${bank.replace(/'/g, "\\'")}')">${bank}</div>`
    )
    .join("");

  html += `<div class="bank-option-item bank-option-other" onclick="selectBankOption('Other')">+ Other Bank</div>`;
  listEl.innerHTML = html;
}

function toggleBankDropdown() {
  const panel = document.getElementById("bankDropdownPanel");
  panel.classList.toggle("open");
  if (panel.classList.contains("open")) {
    const searchInput = document.getElementById("bankSearchInput");
    searchInput.value = "";
    renderBankDropdownOptions("");
    searchInput.focus();
  }
}

function filterBankList() {
  renderBankDropdownOptions(document.getElementById("bankSearchInput").value);
}

function selectBankOption(bankName) {
  document.getElementById("selectedBankText").textContent = bankName;
  document.getElementById("accBank").value = bankName;
  document.getElementById("bankDropdownPanel").classList.remove("open");

  const otherWrap = document.getElementById("otherBankInputWrap");
  const otherInput = document.getElementById("otherBankName");
  if (bankName === "Other") {
    otherWrap.style.display = "block";
    otherInput.required = true;
  } else {
    otherWrap.style.display = "none";
    otherInput.required = false;
  }
}

document.addEventListener("click", function (e) {
  const wrapper = document.getElementById("bankDropdownWrapper");
  if (wrapper && !wrapper.contains(e.target)) {
    document.getElementById("bankDropdownPanel").classList.remove("open");
  }
});

// ================= NAVIGATION =================
function switchTab(tab) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));

  if (tab === "home") {
    document.getElementById("homeScreen").classList.add("active");
    document.getElementById("navHome").classList.add("active");
  } else {
    document.getElementById("menuScreen").classList.add("active");
    document.getElementById("navMenu").classList.add("active");
  }
}

function openSubScreen(screenId) {
  state = loadDB();
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");
  updateDepositAddress();
  refreshUI();
}

function goBackHome() {
  switchTab("home");
  refreshUI();
}

function getStatusClass(status) {
  if (status === "Approved" || status === "Resolved") return "status-approved";
  if (status === "Rejected") return "status-rejected";
  return "status-pending";
}

// ================= REFRESH UI =================
function refreshUI() {
  state = loadDB();
  const user = state.currentUser || {
    agentId: "",
    name: "",
    email: "",
    walletBalance: 0,
    totalCredit: 0,
    totalDebit: 0,
    commissionEarned: 0,
    banks: [],
    deposits: [],
    withdrawals: [],
    queries: [],
    commissionLogs: []
  };

  const userBanks = state.banks.filter((b) => b.agentId === user.agentId);
  const userDeposits = state.deposits.filter((d) => d.agentId === user.agentId);
  const userWithdrawals = state.withdrawals.filter((w) => w.agentId === user.agentId);
  const userQueries = state.queries.filter((q) => q.agentId === user.agentId);
  const userCommLogs = Array.isArray(user.commissionLogs) ? user.commissionLogs : [];

  document.getElementById("headerAgentId").textContent = user.agentId;
  document.getElementById("menuAgentId").textContent = "Agent ID: " + user.agentId;
  document.getElementById("menuUserName").textContent = user.name;
  document.getElementById("menuUserEmail").textContent = user.email;
  document.getElementById("editName").value = user.name;
  document.getElementById("editEmail").value = user.email;
  document.getElementById("editAgentId").value = user.agentId;

  const initials = (user.name || "")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  document.getElementById("profileAvatar").textContent = initials || "SP";

  document.getElementById("walletBalance").textContent = formatINR(state.walletBalance || 0);
  document.getElementById("totalCredit").textContent = "+ " + formatINR(state.totalCredit || 0);
  document.getElementById("totalDebit").textContent = "- " + formatINR(state.totalDebit || 0);
  document.getElementById("cardBankCount").textContent = `${userBanks.length} Account${userBanks.length === 1 ? "" : "s"} Linked`;
  document.getElementById("totalCommEarned").textContent = formatINR(state.commissionEarned || 0);
  document.getElementById("withdrawCommDisplay").textContent = formatINR(state.commissionEarned || 0);

  // Home Page Added Accounts
  const homeAccEl = document.getElementById("homeAddedAccounts");
  homeAccEl.innerHTML = userBanks
    .map(
      (b) => `
      <div class="home-acc-card">
        <div class="home-acc-info">
          <h5>${b.bank} (${b.accountType || "Saving"}) • ${b.holder}</h5>
          <p>A/C: ****${b.number.slice(-4)} | IFSC: ${b.ifsc}</p>
        </div>
        <span class="status-badge ${getStatusClass(b.status)}">${b.status}</span>
      </div>
    `
    )
    .join("");

  // Bank Details List Screen
  const bankListEl = document.getElementById("bankListContainer");
  bankListEl.innerHTML = userBanks
    .map(
      (b) => `
      <div class="bank-card-item">
        <div class="bank-card-top">
          <div>
            <h4>${b.bank} — ${b.holder}</h4>
            <p>Account Type: <strong>${b.accountType || "Saving"}</strong> | Account No: <strong>${b.number}</strong></p>
          </div>
          <span class="status-badge ${getStatusClass(b.status)}">${b.status}</span>
        </div>
        <p>IFSC: <strong>${b.ifsc}</strong></p>
        <p>Debit Card: <strong>${b.cardNumber}</strong> (Exp: ${b.cardExpiry})</p>
        ${b.upiId ? `<p>UPI ID: <strong>${b.upiId}</strong></p>` : ""}
        <p>Limits: Daily ₹${Number(b.dailyLimit).toLocaleString("en-IN")} | Monthly ₹${Number(b.monthlyLimit).toLocaleString("en-IN")} | Card ₹${Number(b.cardDailyLimit).toLocaleString("en-IN")}/day</p>
      </div>
    `
    )
    .join("");

  // Commission Logs
  const commListEl = document.getElementById("commissionHistory");
  commListEl.innerHTML = userCommLogs
    .map(
      (c) => `
      <div class="history-item">
        <span>${c.title}</span>
        <strong style="color:#16A34A;">+ ${formatINR(c.amount)}</strong>
      </div>
    `
    )
    .join("");

  // Deposit History (Shows nothing if none made yet)
  const depHistEl = document.getElementById("agentDepositHistory");
  if (depHistEl) {
    depHistEl.innerHTML = userDeposits
      .map(
        (d) => `
        <div class="history-item">
          <div>
            <strong>${d.plan} (${d.usdt} USDT)</strong><br>
            <small style="color:#64748B;">${d.network} • ${d.time || ""}</small>
          </div>
          <span class="status-badge ${getStatusClass(d.status)}">${d.status}</span>
        </div>
      `
      )
      .join("");
  }

  // Withdraw History (Shows nothing if none made yet)
  const wHistEl = document.getElementById("agentWithdrawHistory");
  if (wHistEl) {
    wHistEl.innerHTML = userWithdrawals
      .map(
        (w) => `
        <div class="history-item">
          <div>
            <strong>${w.method} — ₹${Number(w.amountInr).toLocaleString("en-IN")}</strong><br>
            <small style="color:#64748B;">Net: ₹${Number(w.netInr).toLocaleString("en-IN")} • ${w.time || ""}</small>
          </div>
          <span class="status-badge ${getStatusClass(w.status)}">${w.status}</span>
        </div>
      `
      )
      .join("");
  }

  // Agent Support Queries
  const queryListEl = document.getElementById("agentQueryList");
  if (queryListEl) {
    queryListEl.innerHTML = userQueries
      .map(
        (q) => `
        <div class="history-item" style="flex-direction:column; align-items:flex-start; gap:4px;">
          <div style="width:100%; display:flex; justify-content:space-between; align-items:center;">
            <strong>${q.subject}</strong>
            <span class="status-badge ${getStatusClass(q.status)}">${q.status}</span>
          </div>
          <span style="color:#475569;">${q.message}</span>
          ${q.adminReply ? `<span style="color:#16A34A; font-weight:700;">Admin Reply: ${q.adminReply}</span>` : ""}
        </div>
      `
      )
      .join("");
  }
}

// ================= DEPOSIT SCREEN LOGIC =================
function selectDepositTier(planName, usdtAmt, el) {
  document.querySelectorAll(".deposit-tier-box").forEach((box) => box.classList.remove("active"));
  el.classList.add("active");
  selectedDepositPlan = planName;
  selectedDepositUsdt = usdtAmt;
  document.getElementById("depositUsdtDisplay").value = `${planName} — ${usdtAmt} USDT (Full Refundable)`;
  document.getElementById("depositUsdtAmount").value = usdtAmt;
}

function updateDepositAddress() {
  state = loadDB();
  const net = document.getElementById("depositNetwork").value;
  document.getElementById("companyUsdtAddress").value = state.networkAddresses[net] || state.networkAddresses.TRC20;
}

function copyDepositAddress() {
  const addrInput = document.getElementById("companyUsdtAddress");
  addrInput.select();
  navigator.clipboard?.writeText(addrInput.value);
  showToast("USDT Deposit Address Copied!");
}

document.getElementById("depositForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const net = document.getElementById("depositNetwork").value;
  const txHash = document.getElementById("depositTxHash").value.trim();
  const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  state.deposits.unshift({
    id: Date.now(),
    agentId: state.currentUser.agentId,
    agentName: state.currentUser.name,
    mobile: state.currentUser.mobile,
    email: state.currentUser.email,
    plan: selectedDepositPlan,
    usdt: selectedDepositUsdt,
    network: net,
    txHash,
    time: nowTime,
    status: "Pending"
  });
  syncCurrentUserToUsersList();
  saveDB(state);

  document.getElementById("depositTxHash").value = "";
  refreshUI();
  showToast(`${selectedDepositPlan} Deposit (${selectedDepositUsdt} USDT) sent to Admin!`);
});

// ================= WITHDRAW SCREEN LOGIC =================
function switchWithdrawMethod(method, index, btnEl) {
  document.querySelectorAll(".w-tab").forEach((t) => t.classList.remove("active"));
  btnEl.classList.add("active");

  const pill = document.getElementById("withdrawSliderPill");
  pill.style.transform = `translateX(${index * 100}%)`;

  document.querySelectorAll(".withdraw-method-form").forEach((f) => f.classList.remove("active"));
  if (method === "bank") {
    document.getElementById("withdrawBankForm").classList.add("active");
  } else if (method === "upi") {
    document.getElementById("withdrawUpiForm").classList.add("active");
  } else {
    document.getElementById("withdrawCryptoForm").classList.add("active");
  }
}

function calcFeePreview(inputId, noteId) {
  const amt = Number(document.getElementById(inputId).value) || 0;
  const fee = amt * 0.01;
  const net = Math.max(0, amt - fee);
  document.getElementById(noteId).textContent = `Withdraw Fees: 1% (₹${fee.toFixed(2)}) | Net Receivable: ₹${net.toFixed(2)}`;
}

function calcUsdtConversion() {
  const inrAmt = Number(document.getElementById("wCryptoInrAmount").value) || 0;
  const fee = inrAmt * 0.01;
  const netInr = Math.max(0, inrAmt - fee);
  const usdtOut = netInr / USDT_INR_RATE;

  document.getElementById("wUsdtReceiveDisplay").textContent = `${usdtOut.toFixed(2)} USDT`;
  document.getElementById("wCryptoFeeNote").textContent = `Withdraw Fees: 1% (₹${fee.toFixed(2)}) deducted before USDT conversion`;
}

function submitWithdrawRequest(amt, method, details, toastMsg) {
  if (amt <= 0) return false;
  if (amt > state.walletBalance) {
    showToast("Insufficient wallet balance!");
    return false;
  }
  const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  state.withdrawals.unshift({
    id: Date.now(),
    agentId: state.currentUser.agentId,
    agentName: state.currentUser.name,
    mobile: state.currentUser.mobile,
    email: state.currentUser.email,
    method,
    details,
    amountInr: amt,
    netInr: Number((amt - amt * 0.01).toFixed(2)),
    time: nowTime,
    status: "Pending"
  });
  syncCurrentUserToUsersList();
  saveDB(state);
  refreshUI();
  showToast(toastMsg);
  return true;
}

document.getElementById("withdrawBankForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const acc1 = document.getElementById("wAccNumber").value.trim();
  const acc2 = document.getElementById("wReAccNumber").value.trim();
  if (acc1 !== acc2) {
    showToast("Account numbers do not match!");
    return;
  }
  const amt = Number(document.getElementById("wBankAmount").value);
  const bank = document.getElementById("wBankName").value.trim();
  const ifsc = document.getElementById("wIfscCode").value.trim().toUpperCase();

  if (submitWithdrawRequest(amt, "Bank Transfer", `${bank} | A/C: ${acc1} | IFSC: ${ifsc}`, "Bank Withdrawal request sent to Admin!")) {
    this.reset();
    document.getElementById("wBankFeeNote").textContent = "Withdraw Fees: 1% | Net Receivable: ₹0.00";
  }
});

document.getElementById("withdrawUpiForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const amt = Number(document.getElementById("wUpiAmount").value);
  const upi = document.getElementById("wUpiId").value.trim();

  if (submitWithdrawRequest(amt, "UPI", `UPI ID: ${upi}`, "UPI Withdrawal request sent to Admin!")) {
    this.reset();
    document.getElementById("wUpiFeeNote").textContent = "Withdraw Fees: 1% | Net Receivable: ₹0.00";
  }
});

document.getElementById("withdrawCryptoForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const inrAmt = Number(document.getElementById("wCryptoInrAmount").value);
  const netInr = inrAmt - inrAmt * 0.01;
  const usdtVal = (netInr / USDT_INR_RATE).toFixed(2);
  const net = document.getElementById("wCryptoNetwork").value;
  const addr = document.getElementById("wCryptoAddress").value.trim();

  if (submitWithdrawRequest(inrAmt, `USDT (${net})`, `${usdtVal} USDT -> ${addr}`, "USDT Withdrawal request sent to Admin!")) {
    this.reset();
    document.getElementById("wUsdtReceiveDisplay").textContent = "0.00 USDT";
    document.getElementById("wCryptoFeeNote").textContent = "Withdraw Fees: 1% deducted before USDT conversion";
  }
});

// ================= ADD BANK FORM =================
document.getElementById("addBankForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const accountType = document.getElementById("accType").value;
  let selectedBank = document.getElementById("accBank").value;
  if (!selectedBank) {
    showToast("Please select a bank name first!");
    return;
  }
  if (selectedBank === "Other") {
    selectedBank = document.getElementById("otherBankName").value.trim() || "Other Bank";
  }

  const rawCard = document.getElementById("cardNumber").value.replace(/\s+/g, "");
  const maskedCard = rawCard.length >= 4 ? `XXXX XXXX XXXX ${rawCard.slice(-4)}` : rawCard;

  state.banks.unshift({
    id: Date.now(),
    agentId: state.currentUser.agentId,
    accountType,
    holder: document.getElementById("accHolder").value.trim(),
    bank: selectedBank,
    number: document.getElementById("accNum").value.trim(),
    ifsc: document.getElementById("accIfsc").value.trim().toUpperCase(),
    cardNumber: maskedCard,
    cardExpiry: document.getElementById("cardExpiry").value.trim(),
    upiId: document.getElementById("upiId").value.trim(),
    dailyLimit: Number(document.getElementById("dailyBankLimit").value),
    monthlyLimit: Number(document.getElementById("monthlyBankLimit").value),
    cardDailyLimit: Number(document.getElementById("cardDailyLimit").value),
    status: "Pending"
  });
  syncCurrentUserToUsersList();
  saveDB(state);

  this.reset();
  document.getElementById("accType").value = "Saving";
  document.getElementById("selectedBankText").textContent = "-- Select Indian Bank --";
  document.getElementById("accBank").value = "";
  document.getElementById("otherBankInputWrap").style.display = "none";

  refreshUI();
  showToast("Bank account saved! Status: Pending Admin Approval.");
  openSubScreen("bankDetailsScreen");
});

// ================= PROFILE & SUPPORT FORMS =================
document.getElementById("profileForm").addEventListener("submit", function (e) {
  e.preventDefault();
  state.currentUser.name = document.getElementById("editName").value.trim();
  state.currentUser.email = document.getElementById("editEmail").value.trim();
  syncCurrentUserToUsersList();
  saveDB(state);
  refreshUI();
  showToast("Profile updated successfully!");
  switchTab("menu");
});

document.getElementById("supportForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const subject = document.getElementById("supportSubject").value;
  const msg = document.getElementById("supportMsg").value.trim();

  state.queries.unshift({
    id: Date.now(),
    agentId: state.currentUser.agentId,
    agentName: state.currentUser.name,
    mobile: state.currentUser.mobile,
    email: state.currentUser.email,
    subject,
    message: msg,
    status: "Open",
    adminReply: ""
  });
  syncCurrentUserToUsersList();
  saveDB(state);

  this.reset();
  refreshUI();
  showToast("Query sent directly to Admin Panel!");
});

// Initialize App
renderBankDropdownOptions();
updateDepositAddress();
if (state.isLoggedIn && state.currentUser) {
  enterAppAfterAuth();
}
syncFromFirebase();
```[cite: 25]

### 2. `admin_5.html` (Fixed `getDB()` & `setDB()` safe `localStorage`)

`admin_5.html` mein `getDB()` aur `setDB()` ke andar `try/catch` add kiya gaya hai, baaki poora code waisa hi hai[cite: 20].

```javascript
    function getDB() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          const initial = normalizeAdminDB(DEFAULT_ADMIN_DB);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
          return initial;
        }
        return normalizeAdminDB(JSON.parse(raw));
      } catch (err) {
        const fallback = normalizeAdminDB(DEFAULT_ADMIN_DB);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
        } catch (e) {}
        return fallback;
      }
    }

    function setDB(db) {
      const normalized = normalizeAdminDB(db);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      } catch (err) {
        console.warn("Storage save error:", err);
      }
      pushAdminDBToFirebase(normalized);
      renderAdmin();
    }
```[cite: 20]
