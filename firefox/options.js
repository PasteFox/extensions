const $ = (id) => document.getElementById(id);

const DEFAULTS = {
  apiKey: "",
  instanceUrl: "https://pastefox.com",
  defaultVisibility: "UNLISTED",
  defaultExpiration: "never",
  openInNewTab: true,
  copyToClipboard: true,
  notifications: true,
};

// The API key is kept in storage.local only (PF-28): storage.sync would copy
// it to every browser profile signed into the same account and to the
// browser vendor's sync servers.
async function loadApiKey() {
  const { apiKey: localKey = "" } = await chrome.storage.local.get({ apiKey: "" });
  if (localKey) return localKey;
  const { apiKey: syncKey = "" } = await chrome.storage.sync.get({ apiKey: "" });
  if (syncKey) {
    await chrome.storage.local.set({ apiKey: syncKey });
    await chrome.storage.sync.remove("apiKey");
  }
  return syncKey;
}

async function load() {
  const settings = await chrome.storage.sync.get(DEFAULTS);
  settings.apiKey = await loadApiKey();
  $("apiKey").value = settings.apiKey;
  $("instanceUrl").value = settings.instanceUrl;
  $("defaultVisibility").value = settings.defaultVisibility;
  $("defaultExpiration").value = settings.defaultExpiration;
  $("openInNewTab").checked = settings.openInNewTab;
  $("copyToClipboard").checked = settings.copyToClipboard;
  $("notifications").checked = settings.notifications;
}

$("btn-save").addEventListener("click", async () => {
  await chrome.storage.local.set({ apiKey: $("apiKey").value.trim() });
  await chrome.storage.sync.remove("apiKey");
  await chrome.storage.sync.set({
    instanceUrl: ($("instanceUrl").value.trim() || DEFAULTS.instanceUrl).replace(/\/$/, ""),
    defaultVisibility: $("defaultVisibility").value,
    defaultExpiration: $("defaultExpiration").value,
    openInNewTab: $("openInNewTab").checked,
    copyToClipboard: $("copyToClipboard").checked,
    notifications: $("notifications").checked,
  });
  $("saved").classList.add("show");
  setTimeout(() => $("saved").classList.remove("show"), 2000);
});

$("btn-clear").addEventListener("click", async () => {
  $("apiKey").value = "";
  await chrome.storage.local.remove("apiKey");
  await chrome.storage.sync.remove("apiKey");
  $("saved").classList.add("show");
  setTimeout(() => $("saved").classList.remove("show"), 2000);
});

load();
