const SALT = "p9ja-wrapped-2026";
const BASE_URL = "https://raw.githubusercontent.com/NewGenesis04/Python-9ja-Wrapped-2026/main/dist_data";

/**
 * Normalize Nigerian phone numbers to 234XXXXXXXXXX format
 */
export function normalizePhone(raw) {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = "234" + digits.slice(1);
  } else if (digits.length === 14 && digits.startsWith("2340")) {
    digits = "234" + digits.slice(4);
  }
  return digits;
}

/**
 * Compute SHA-256 hash of phone number with salt
 */
export async function phoneToHash(rawPhone, salt = SALT) {
  const digits = normalizePhone(rawPhone);
  const data = new TextEncoder().encode(`${salt}:${digits}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Fetch global data (community stats)
 */
let yoyCache = null;
async function fetchYoYData() {
  if (yoyCache !== null) return yoyCache;
  try {
    let res = await fetch(`${BASE_URL}/yoy.json`);
    if (!res.ok) res = await fetch("/yoy.json");
    yoyCache = res.ok ? await res.json() : null;
  } catch {
    yoyCache = null;
  }
  return yoyCache;
}

export async function fetchGlobalData() {
  const res = await fetch(`${BASE_URL}/global.json`);
  if (!res.ok) {
    console.error("Failed to fetch global data");
    throw new Error("Network error");
  }
  const data = await res.json();
  const yoyMap = await fetchYoYData();
  if (yoyMap && yoyMap.__community) data.__lyCommunity = yoyMap.__community;
  return data;
}

/**
 * Fetch member data by hash
 */
export async function fetchMemberData(hash) {
  const res = await fetch(`${BASE_URL}/members/${hash}.json`);
  if (res.status === 404) {
    return null; // Silent observer case
  }
  if (!res.ok) {
    console.error("Failed to fetch member data");
    throw new Error("Network error");
  }
  const data = await res.json();
  const yoyMap = await fetchYoYData();
  if (yoyMap) data.yoy = yoyMap[hash] || null;
  return data;
}
