/** Delivery details kept in the buyer's own browser, so a return visit starts with the form filled in. Nothing here is sent to us. */
const KEY = 'fqfx-details-v1';
const OFF = 'off';
const names = ['name', 'phone', 'email', 'address', 'city', 'state', 'pin'];

export function readDetails(): { remember: boolean; values: Record<string, string> } {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === OFF) return { remember: false, values: {} };
    const saved = JSON.parse(raw || '{}');
    return { remember: true, values: Object.fromEntries(names.filter((n) => typeof saved?.[n] === 'string').map((n) => [n, saved[n]])) };
  } catch { return { remember: true, values: {} }; } // on the server, in private mode, or unreadable
}
export function saveDetails(customer: Record<string, string>) {
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(names.map((n) => [n, customer[n]])))); } catch { /* private mode */ }
}
/** Deletes saved details and remembers that the buyer does not want them kept. */
export function forgetDetails() {
  try { localStorage.setItem(KEY, OFF); } catch { /* private mode */ }
}
