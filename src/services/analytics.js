const STORAGE_KEY = 'chai-analytics-events';

export function trackEvent(name, properties = {}) {
  try {
    const events = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    events.push({ name, properties, timestamp: new Date().toISOString() });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events.slice(-200)));
  } catch {
    // Analytics must never interrupt the shopping experience.
  }
}
