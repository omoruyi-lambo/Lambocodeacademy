/**
 * Conditionally join class names. Accepts strings, arrays, and objects
 * (keys with truthy values). A lightweight, dependency-free helper.
 * @param {...(string|number|Array|object|null|undefined|false)} inputs
 * @returns {string}
 */
export function cn(...inputs) {
  const out = [];
  for (const input of inputs) {
    if (!input) continue;
    if (typeof input === "string" || typeof input === "number") {
      out.push(String(input));
    } else if (Array.isArray(input)) {
      const inner = cn(...input);
      if (inner) out.push(inner);
    } else if (typeof input === "object") {
      for (const [key, value] of Object.entries(input)) {
        if (value) out.push(key);
      }
    }
  }
  return out.join(" ");
}
