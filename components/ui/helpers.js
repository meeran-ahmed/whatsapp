export const NAMEBOOK = {
  "911234567890": "Demo User",
  "919876543210": "John Doe",
  "918765432109": "Jane Smith",
  // add more wa_id to name mappings here
};

export function initials(idOrName = "") {
  const s = (idOrName || "").toString();
  const name = NAMEBOOK[s] || s;
  const parts = name.split(/\s+/).slice(0, 2);
  return parts.map(p => p[0]?.toUpperCase() || "").join("");
}
