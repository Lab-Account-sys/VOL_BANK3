// Demo data for the Vol Bank UI only - no real backend.
// Admin credentials (change these to whatever you want).
const ADMIN_ID = "ADMIN";
const ADMIN_PASSWORD = "administrator";

const state = {
  user: {
    name: "Alex Vol",
  },
  role: "user",
  currentUserId: null,
  users: [
    {
      id: "2025",
      password: "2022",
      name: "Alex Vol",
      vols: 0,
    },
  ],
  // Start with no bank accounts; admin can create Checking/Savings accounts.
  accounts: [],
  // Start with no transactions; they appear as users transfer or admin credits/open accounts.
  transactions: [],
  // Track failed login attempts (for wrong password reporting).
  failedLogins: [],
};

const userNameEl = document.getElementById("userName");
const accountsListEl = document.getElementById("accountsList");
const transactionsBodyEl = document.getElementById("transactionsBody");
const fromAccountEl = document.getElementById("fromAccount");
const toAccountEl = document.getElementById("toAccount");
const transferFormEl = document.getElementById("transferForm");
const userSendFormEl = document.getElementById("userSendForm");
const userSendToEl = document.getElementById("userSendTo");
const userSendAmountEl = document.getElementById("userSendAmount");
const userVolBalanceEl = document.getElementById("userVolBalance");
const toastEl = document.getElementById("toast");
const logoutBtnEl = document.getElementById("logoutBtn");

const loginScreenEl = document.getElementById("loginScreen");
const appShellEl = document.getElementById("appShell");
const loginFormEl = document.getElementById("loginForm");
const loginUserIdEl = document.getElementById("loginUserId");
const loginPasswordEl = document.getElementById("loginPassword");
const loginErrorEl = document.getElementById("loginError");
const adminFormEl = document.getElementById("adminForm");
const adminAccountEl = document.getElementById("adminAccount");
const adminAmountEl = document.getElementById("adminAmount");
const createUserFormEl = document.getElementById("createUserForm");
const newUserIdEl = document.getElementById("newUserId");
const newUserPasswordEl = document.getElementById("newUserPassword");
const newUserNameEl = document.getElementById("newUserName");
const createAccountFormEl = document.getElementById("createAccountForm");
const newAccountTypeEl = document.getElementById("newAccountType");
const newAccountNameEl = document.getElementById("newAccountName");
const newAccountLast4El = document.getElementById("newAccountLast4");
const newAccountBalanceEl = document.getElementById("newAccountBalance");
const userTransferFormEl = document.getElementById("userTransferForm");
const userTransferFromEl = document.getElementById("userTransferFrom");
const userTransferToEl = document.getElementById("userTransferTo");
const userTransferAmountEl = document.getElementById("userTransferAmount");
const adminNavBtn = document.getElementById("adminNav");
const adminTransactionsBodyEl = document.getElementById("adminTransactionsBody");
const adminAccountsBodyEl = document.getElementById("adminAccountsBody");
const adminUsersBodyEl = document.getElementById("adminUsersBody");
const adminTxAccountFilterEl = document.getElementById("adminTxAccountFilter");

const navButtons = document.querySelectorAll(".nav-btn");
const sections = document.querySelectorAll(".page-section");

const USERS_STORAGE_KEY = "volbank_users";
const FAILED_LOGINS_STORAGE_KEY = "volbank_failed_logins";
const ACCOUNTS_STORAGE_KEY = "volbank_accounts";
const TRANSACTIONS_STORAGE_KEY = "volbank_transactions";

function saveUsersToStorage() {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(state.users));
  } catch (e) {
    // ignore storage errors in demo
  }
}

function loadUsersFromStorage() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      // persist default user list on first load
      saveUsersToStorage();
      return;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length) {
      // Ensure each user object has a vols balance.
      state.users = parsed.map((u) => ({
        vols: 0,
        ...u,
        vols: typeof u.vols === "number" ? u.vols : 0,
      }));
    }
  } catch (e) {
    // ignore parse errors and keep defaults
  }
}

function saveFailedLoginsToStorage() {
  try {
    localStorage.setItem(
      FAILED_LOGINS_STORAGE_KEY,
      JSON.stringify(state.failedLogins)
    );
  } catch (e) {
    // ignore storage errors in demo
  }
}

function loadFailedLoginsFromStorage() {
  try {
    const raw = localStorage.getItem(FAILED_LOGINS_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      state.failedLogins = parsed;
    }
  } catch (e) {
    // ignore parse errors
  }
}

function saveAccountsToStorage() {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(state.accounts));
  } catch (e) {
    // ignore storage errors
  }
}

function loadAccountsFromStorage() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      state.accounts = parsed;
    }
  } catch (e) {
    // ignore parse errors
  }
}

function saveTransactionsToStorage() {
  try {
    localStorage.setItem(
      TRANSACTIONS_STORAGE_KEY,
      JSON.stringify(state.transactions)
    );
  } catch (e) {
    // ignore storage errors
  }
}

function loadTransactionsFromStorage() {
  try {
    const raw = localStorage.getItem(TRANSACTIONS_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      state.transactions = parsed;
    }
  } catch (e) {
    // ignore parse errors
  }
}

function formatVols(amount) {
  return amount.toLocaleString("en-US", {
    maximumFractionDigits: 0,
  });
}

function renderUser() {
  userNameEl.textContent = state.user.name;
}

function renderCurrentUserVols() {
  if (!userVolBalanceEl || !userSendToEl) return;

  const currentId = state.currentUserId;
  if (!currentId) {
    userVolBalanceEl.textContent = "0";
    userSendToEl.innerHTML = "";
    return;
  }

  const me = state.users.find((u) => u.id === currentId);
  const myBalance = me && typeof me.vols === "number" ? me.vols : 0;
  userVolBalanceEl.textContent = formatVols(myBalance);

  userSendToEl.innerHTML = "";
  state.users.forEach((u) => {
    if (u.id === currentId) return;
    const opt = document.createElement("option");
    opt.value = u.id;
    opt.textContent = `${u.id} - ${u.name}`;
    userSendToEl.appendChild(opt);
  });
}

function renderAccounts() {
  accountsListEl.innerHTML = "";

  state.accounts.forEach((acct) => {
    const row = document.createElement("div");
    row.className = "account-row";

    const main = document.createElement("div");
    main.className = "account-main";

    const name = document.createElement("div");
    name.className = "account-name";
    name.textContent = acct.name;

    const meta = document.createElement("div");
    meta.className = "account-meta";
    meta.textContent = `${acct.type} \u00b7 \u00b7 \u00b7 ${acct.last4}`;

    main.appendChild(name);
    main.appendChild(meta);

    const bal = document.createElement("div");
    bal.className = "account-balance";
    bal.innerHTML = `<div class="amount">${formatVols(acct.balance)}</div><div class="currency">VOLs</div>`;

    row.appendChild(main);
    row.appendChild(bal);

    accountsListEl.appendChild(row);
  });
}

function renderTransactionsTable(tbodyEl, accountIdFilter) {
  if (!tbodyEl) return;
  tbodyEl.innerHTML = "";

  state.transactions
    .slice()
    .filter((tx) => !accountIdFilter || tx.accountId === accountIdFilter)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .forEach((tx) => {
      const acct = state.accounts.find((a) => a.id === tx.accountId);
      const tr = document.createElement("tr");

      const amountClass = tx.amount >= 0 ? "amount-pos" : "amount-neg";

      tr.innerHTML = `
        <td>${tx.date}</td>
        <td>${tx.description}</td>
        <td>${acct ? acct.name : ""}</td>
        <td class="align-right ${amountClass}">${
          tx.amount >= 0 ? "+" : ""
        }${formatVols(tx.amount)}</td>
        <td class="align-right">${formatVols(tx.balanceAfter)}</td>
      `;

      tbodyEl.appendChild(tr);
    });
}

function renderTransactions() {
  renderTransactionsTable(transactionsBodyEl);
}

function renderAdminTransactions() {
  const accountFilter = adminTxAccountFilterEl ? adminTxAccountFilterEl.value : "";
  renderTransactionsTable(adminTransactionsBodyEl, accountFilter || undefined);
}

function renderAdminAccounts() {
  if (!adminAccountsBodyEl) return;
  adminAccountsBodyEl.innerHTML = "";

  state.accounts.forEach((acct) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${acct.name}</td>
      <td>${acct.type}</td>
      <td>${acct.last4}</td>
      <td class="align-right">${formatVols(acct.balance)}</td>
    `;
    adminAccountsBodyEl.appendChild(tr);
  });
}

function renderAdminUsers() {
  if (!adminUsersBodyEl) return;
  adminUsersBodyEl.innerHTML = "";

  state.users.forEach((u) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${u.id}</td>
      <td>${u.name}</td>
      <td class="align-right">${formatVols(u.vols || 0)}</td>
    `;
    adminUsersBodyEl.appendChild(tr);
  });

  // Also refresh options for user-to-user transfer.
  if (userTransferFromEl && userTransferToEl) {
    userTransferFromEl.innerHTML = "";
    userTransferToEl.innerHTML = "";

    state.users.forEach((u) => {
      const optFrom = document.createElement("option");
      optFrom.value = u.id;
      optFrom.textContent = `${u.id} - ${u.name}`;

      const optTo = optFrom.cloneNode(true);

      userTransferFromEl.appendChild(optFrom);
      userTransferToEl.appendChild(optTo);
    });
  }
}

function renderTransferOptions() {
  fromAccountEl.innerHTML = "";
  toAccountEl.innerHTML = "";

  state.accounts.forEach((acct) => {
    const optFrom = document.createElement("option");
    optFrom.value = acct.id;
    optFrom.textContent = `${acct.name} (•••${acct.last4})`;

    const optTo = optFrom.cloneNode(true);

    fromAccountEl.appendChild(optFrom);
    toAccountEl.appendChild(optTo);
  });

  // Avoid defaulting to the same account in both dropdowns.
  if (toAccountEl.options.length > 1) {
    toAccountEl.selectedIndex = 1;
  }
}

function renderAdminOptions() {
  if (adminAccountEl) {
    adminAccountEl.innerHTML = "";

    state.accounts.forEach((acct) => {
      const opt = document.createElement("option");
      opt.value = acct.id;
      opt.textContent = `${acct.name} (•••${acct.last4})`;
      adminAccountEl.appendChild(opt);
    });
  }

  if (adminTxAccountFilterEl) {
    adminTxAccountFilterEl.innerHTML = "";

    const allOpt = document.createElement("option");
    allOpt.value = "";
    allOpt.textContent = "All accounts";
    adminTxAccountFilterEl.appendChild(allOpt);

    state.accounts.forEach((acct) => {
      const opt = document.createElement("option");
      opt.value = acct.id;
      opt.textContent = `${acct.name} (•••${acct.last4})`;
      adminTxAccountFilterEl.appendChild(opt);
    });
  }
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("visible");

  setTimeout(() => {
    toastEl.classList.remove("visible");
  }, 2800);
}

function handleLoginSubmit(event) {
  event.preventDefault();

  const userId = loginUserIdEl.value.trim();
  const password = loginPasswordEl.value.trim();

  if (loginErrorEl) loginErrorEl.textContent = "";

  // Check dynamic user accounts first (non-admin users)
  const foundUser = state.users.find(
    (u) => u.id === userId && u.password === password
  );

  if (foundUser) {
    state.role = "user";
    state.user.name = foundUser.name;
    state.currentUserId = foundUser.id;
    renderUser();
    renderCurrentUserVols();

    if (adminNavBtn) {
      adminNavBtn.classList.add("hidden");
    }

    if (loginScreenEl) loginScreenEl.classList.add("hidden");
    if (appShellEl) appShellEl.classList.remove("hidden");

    navButtons.forEach((b) => b.classList.remove("active"));
    const dashBtn = document.querySelector('.nav-btn[data-section="dashboard"]');
    if (dashBtn) dashBtn.classList.add("active");
    sections.forEach((sec) => {
      sec.classList.toggle("visible", sec.id === "dashboard");
    });

    showToast("Signed in as user.");
  } else if (userId === ADMIN_ID && password === ADMIN_PASSWORD) {
    state.role = "admin";
    state.user.name = "Admin";
    state.currentUserId = null;
    renderUser();
    renderCurrentUserVols();

    if (loginScreenEl) loginScreenEl.classList.add("hidden");
    if (appShellEl) appShellEl.classList.remove("hidden");

    if (adminNavBtn) {
      adminNavBtn.classList.remove("hidden");
    }

    navButtons.forEach((b) => b.classList.remove("active"));
    if (adminNavBtn) {
      adminNavBtn.classList.add("active");
    }
    sections.forEach((sec) => {
      sec.classList.toggle("visible", sec.id === "admin");
    });

    renderAdminOptions();
    showToast("Signed in as admin.");
  } else {
    // Record wrong password attempt
    state.failedLogins.push({
      userId,
      time: new Date().toISOString(),
    });
    saveFailedLoginsToStorage();

    if (loginErrorEl) {
      loginErrorEl.textContent = "Wrong user ID or password";
    }
    showToast("Incorrect User ID or password.");
    loginPasswordEl.value = "";
    loginPasswordEl.focus();
  }
}

function handleTransferSubmit(event) {
  event.preventDefault();

  const fromId = fromAccountEl.value;
  const toId = toAccountEl.value;
  const amount = Number(document.getElementById("amount").value);

  if (!fromId || !toId || !amount) return;
  if (fromId === toId) {
    showToast("Choose two different accounts.");
    return;
  }

  const from = state.accounts.find((a) => a.id === fromId);
  const to = state.accounts.find((a) => a.id === toId);

  if (!from || !to) return;
  if (from.balance < amount) {
    showToast("Not enough VOLs in the from account.");
    return;
  }

  from.balance -= amount;
  to.balance += amount;

  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);

  const fromTx = {
    id: Date.now(),
    date: dateStr,
    description: `Transfer to ${to.name}`,
    accountId: from.id,
    amount: -amount,
    balanceAfter: from.balance,
  };

  const toTx = {
    id: Date.now() + 1,
    date: dateStr,
    description: `Transfer from ${from.name}`,
    accountId: to.id,
    amount,
    balanceAfter: to.balance,
  };

  state.transactions.push(fromTx, toTx);
  saveAccountsToStorage();
  saveTransactionsToStorage();

  renderAccounts();
  renderTransactions();

  transferFormEl.reset();
  renderTransferOptions();

  showToast(`Moved ${formatVols(amount)} VOLs.`);
}

function handleAdminSubmit(event) {
  event.preventDefault();
  if (!adminAccountEl || !adminAmountEl) return;

  const accountId = adminAccountEl.value;
  const amount = Number(adminAmountEl.value);

  if (!accountId || !amount || amount <= 0) {
    showToast("Enter a positive amount.");
    return;
  }

  const acct = state.accounts.find((a) => a.id === accountId);
  if (!acct) return;

  acct.balance += amount;

  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);

  const tx = {
    id: Date.now(),
    date: dateStr,
    description: "Admin credit",
    accountId: acct.id,
    amount,
    balanceAfter: acct.balance,
  };

  state.transactions.push(tx);
  saveAccountsToStorage();
  saveTransactionsToStorage();

  renderAccounts();
  renderTransactions();
  renderTransferOptions();
  renderAdminOptions();
  renderAdminTransactions();

  if (adminFormEl) {
    adminFormEl.reset();
  }

  showToast(`Added ${formatVols(amount)} VOLs to ${acct.name}.`);
}

function handleCreateAccountSubmit(event) {
  event.preventDefault();
  if (!newAccountTypeEl || !newAccountNameEl || !newAccountBalanceEl) return;

  const type = newAccountTypeEl.value;
  const name = newAccountNameEl.value.trim();
  const last4Raw = newAccountLast4El ? newAccountLast4El.value.trim() : "";
  const balanceValue = Number(newAccountBalanceEl.value);

  if (!type || !name || Number.isNaN(balanceValue) || balanceValue < 0) {
    showToast("Fill in account details correctly.");
    return;
  }

  let last4 = last4Raw.replace(/\D/g, "").slice(-4);
  if (!last4) {
    last4 = String(Math.floor(1000 + Math.random() * 9000));
  }

  const prefix = type === "Savings" ? "sav" : "chk";
  const id = `${prefix}-${Date.now()}`;
  const balance = Math.floor(balanceValue);

  const acct = {
    id,
    name,
    type,
    last4,
    balance,
  };

  state.accounts.push(acct);

  if (balance > 0) {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);

    state.transactions.push({
      id: Date.now(),
      date: dateStr,
      description: "Opening balance",
      accountId: id,
      amount: balance,
      balanceAfter: balance,
    });
  }

  saveAccountsToStorage();
  saveTransactionsToStorage();

  renderAccounts();
  renderTransactions();
  renderTransferOptions();
  renderAdminOptions();
  renderAdminAccounts();
  renderAdminTransactions();

  if (createAccountFormEl) {
    createAccountFormEl.reset();
  }
  if (newAccountBalanceEl) {
    newAccountBalanceEl.value = "0";
  }

  showToast(`Account '${name}' created.`);
}

function handleUserTransferSubmit(event) {
  event.preventDefault();
  if (!userTransferFromEl || !userTransferToEl || !userTransferAmountEl) return;

  const fromId = userTransferFromEl.value;
  const toId = userTransferToEl.value;
  const amount = Number(userTransferAmountEl.value);

  if (!fromId || !toId || !amount) return;
  if (fromId === toId) {
    showToast("Choose two different users.");
    return;
  }
  if (amount <= 0) {
    showToast("Enter a positive amount.");
    return;
  }

  const fromUser = state.users.find((u) => u.id === fromId);
  const toUser = state.users.find((u) => u.id === toId);

  if (!fromUser || !toUser) return;

  const fromBalance = typeof fromUser.vols === "number" ? fromUser.vols : 0;
  const toBalance = typeof toUser.vols === "number" ? toUser.vols : 0;

  if (fromBalance < amount) {
    showToast("Not enough VOLs for that user.");
    return;
  }

  fromUser.vols = fromBalance - amount;
  toUser.vols = toBalance + amount;

  saveUsersToStorage();
  renderAdminUsers();
  renderCurrentUserVols();

  if (userTransferFormEl) {
    userTransferFormEl.reset();
  }

  showToast(`Transferred ${formatVols(amount)} VOLs from ${fromId} to ${toId}.`);
}

function handleUserSendSubmit(event) {
  event.preventDefault();
  if (!userSendFormEl || !userSendToEl || !userSendAmountEl) return;

  const currentId = state.currentUserId;
  const toId = userSendToEl.value;
  const amount = Number(userSendAmountEl.value);

  if (!currentId || !toId || !amount) return;
  if (currentId === toId) {
    showToast("Choose another user.");
    return;
  }
  if (amount <= 0) {
    showToast("Enter a positive amount.");
    return;
  }

  const fromUser = state.users.find((u) => u.id === currentId);
  const toUser = state.users.find((u) => u.id === toId);
  if (!fromUser || !toUser) return;

  const fromBalance = typeof fromUser.vols === "number" ? fromUser.vols : 0;
  const toBalance = typeof toUser.vols === "number" ? toUser.vols : 0;

  if (fromBalance < amount) {
    showToast("Not enough VOLs.");
    return;
  }

  fromUser.vols = fromBalance - amount;
  toUser.vols = toBalance + amount;

  saveUsersToStorage();
  renderCurrentUserVols();
  renderAdminUsers();

  if (userSendFormEl) {
    userSendFormEl.reset();
  }

  showToast(`Sent ${formatVols(amount)} VOLs to ${toUser.id}.`);
}

function handleCreateUserSubmit(event) {
  event.preventDefault();
  if (!newUserIdEl || !newUserPasswordEl || !newUserNameEl) return;

  const id = newUserIdEl.value.trim();
  const password = newUserPasswordEl.value.trim();
  const name = newUserNameEl.value.trim();

  if (!id || !password || !name) {
    showToast("Fill in ID, password and name.");
    return;
  }

  if (id.toLowerCase() === "admin") {
    showToast("User ID 'admin' is reserved.");
    return;
  }

  const existing = state.users.find((u) => u.id === id);
  if (existing) {
    showToast("That User ID already exists.");
    return;
  }

  state.users.push({ id, password, name, vols: 0 });
  saveUsersToStorage();
  renderAdminUsers();
  renderCurrentUserVols();

  if (createUserFormEl) {
    createUserFormEl.reset();
  }

  showToast(`User '${id}' created.`);
}

function handleLogout() {
  state.role = "user";
  state.user.name = "Alex Vol";
  state.currentUserId = null;
  renderUser();
  renderCurrentUserVols();

  if (adminNavBtn) {
    adminNavBtn.classList.add("hidden");
  }

  if (appShellEl) appShellEl.classList.add("hidden");
  if (loginScreenEl) loginScreenEl.classList.remove("hidden");

  if (loginFormEl) {
    loginFormEl.reset();
  }

  navButtons.forEach((b) => b.classList.remove("active"));
  const dashBtn = document.querySelector('.nav-btn[data-section="dashboard"]');
  if (dashBtn) dashBtn.classList.add("active");

  sections.forEach((sec) => {
    sec.classList.toggle("visible", sec.id === "dashboard");
  });

  showToast("You have been logged out.");
}

function setupNavigation() {
  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-section");

      navButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      sections.forEach((sec) => {
        sec.classList.toggle("visible", sec.id === targetId);
      });
    });
  });
}

function init() {
  // Load any saved users, accounts and failed login attempts from previous visits.
  loadUsersFromStorage();
  loadFailedLoginsFromStorage();
  loadAccountsFromStorage();
  loadTransactionsFromStorage();

  renderUser();
  renderAccounts();
  renderTransactions();
  renderAdminAccounts();
  renderAdminUsers();
  renderAdminTransactions();
  renderTransferOptions();
  setupNavigation();

  if (transferFormEl) {
    transferFormEl.addEventListener("submit", handleTransferSubmit);
  }
  if (loginFormEl) {
    loginFormEl.addEventListener("submit", handleLoginSubmit);
  }
  if (adminFormEl) {
    adminFormEl.addEventListener("submit", handleAdminSubmit);
  }
  if (createUserFormEl) {
    createUserFormEl.addEventListener("submit", handleCreateUserSubmit);
  }
  if (createAccountFormEl) {
    createAccountFormEl.addEventListener("submit", handleCreateAccountSubmit);
  }
  if (userTransferFormEl) {
    userTransferFormEl.addEventListener("submit", handleUserTransferSubmit);
  }
  if (userSendFormEl) {
    userSendFormEl.addEventListener("submit", handleUserSendSubmit);
  }
  if (logoutBtnEl) {
    logoutBtnEl.addEventListener("click", handleLogout);
  }
  if (adminTxAccountFilterEl) {
    adminTxAccountFilterEl.addEventListener("change", () => {
      renderAdminTransactions();
    });
  }

  renderAdminOptions();
  renderAdminAccounts();
  renderAdminUsers();
  renderAdminTransactions();
  renderCurrentUserVols();
}

window.addEventListener("DOMContentLoaded", init);
