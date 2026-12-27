// Counts visits anonymously. The browser makes a random ID; no name, account, or page is sent.
(() => {
  const config = window.PARKSMART_SUPABASE_CONFIG;
  const isLocalCopy = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);
  // Skip link checkers, crawlers, and other automated browsers.
  const isAutomated = navigator.webdriver
    || /bot|crawl|spider|headless|lighthouse|preview/i.test(navigator.userAgent);
  if (isLocalCopy || isAutomated || !config?.url || !config?.anonKey) return;

  const storageKey = "parksmart.visitor-id.v1";
  let visitorId;
  try {
    visitorId = window.localStorage.getItem(storageKey);
    if (!visitorId) {
      visitorId = window.crypto.randomUUID();
      window.localStorage.setItem(storageKey, visitorId);
    }
  } catch (error) {
    // Without storage every page would look like a new visitor, so do not count it.
    return;
  }

  fetch(`${config.url}/rest/v1/rpc/record_site_visit`, {
    method: "POST",
    headers: { apikey: config.anonKey, "Content-Type": "application/json" },
    body: JSON.stringify({ p_visitor_id: visitorId }),
    keepalive: true
  }).then((response) => {
    if (!response.ok) console.warn(`ParkSmart could not count this visit (status ${response.status}).`);
  }).catch((error) => console.warn("ParkSmart could not count this visit.", error));
})();
