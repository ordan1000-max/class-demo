// בודק את כל כרטיסי התלמידים בתיקייה students/
// הרצה: node scripts/check-cards.mjs
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "students");

const FIELDS = [
  { key: "name", required: true, max: 20 },
  { key: "profession", required: true, max: 40 },
  { key: "fun_fact", required: false, max: 60 },
];

const FORBIDDEN = [
  { label: "כתובת מייל", regex: /[^\s@]+@[^\s@]+\.[^\s@]+/ },
  {
    label: "קישור",
    regex: /https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|il|io|co|me|dev|info|ai|app|ly)\b/i,
  },
  // 9 ספרות ומעלה, גם עם רווחים, מקפים, נקודות או סוגריים ביניהן
  { label: "מספר טלפון", regex: /\d(?:[\s\-.()]*\d){8,}/ },
];

const errors = [];

// כל המפתחות והערכים בקובץ, גם בתוך אובייקטים ומערכים
function* allTexts(value) {
  if (typeof value === "string" || typeof value === "number") {
    yield String(value);
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      yield key;
      yield* allTexts(child);
    }
  }
}

function checkCard(file) {
  const fail = (message) => errors.push(`students/${file}: ${message}`);

  if (!/^[a-z0-9-]+\.json$/.test(file)) {
    fail("שם הקובץ לא תקין. מותר רק אותיות קטנות באנגלית, מספרים ומקף, עם סיומת .json");
  }

  let card;
  try {
    card = JSON.parse(readFileSync(join(DIR, file), "utf8").replace(/^\uFEFF/, ""));
  } catch {
    fail("אי אפשר לקרוא את הקובץ כ-JSON תקין");
    return;
  }

  if (!card || typeof card !== "object" || Array.isArray(card)) {
    fail("הקובץ חייב להכיל אובייקט JSON, בתוך סוגריים מסולסלים {}");
    return;
  }

  for (const { key, required, max } of FIELDS) {
    const value = card[key];
    if (value === undefined) {
      if (required) fail(`חסר שדה חובה: ${key}`);
    } else if (typeof value !== "string") {
      fail(`השדה ${key} חייב להיות טקסט`);
    } else if (required && value.trim() === "") {
      fail(`שדה החובה ${key} ריק`);
    } else if ([...value].length > max) {
      fail(`השדה ${key} ארוך מדי: ${[...value].length} תווים, מותר עד ${max}`);
    }
  }

  const texts = [...allTexts(card)];
  for (const { label, regex } of FORBIDDEN) {
    if (texts.some((text) => regex.test(text))) {
      fail(`אסור לכלול ${label} בתוכן`);
    }
  }
}

let entries;
try {
  entries = readdirSync(DIR, { withFileTypes: true });
} catch {
  console.error("שגיאה: התיקייה students/ לא נמצאה");
  process.exit(1);
}

// קבצים נסתרים כמו .gitkeep לא נבדקים
const visible = entries.filter((entry) => !entry.name.startsWith("."));

for (const entry of visible) {
  if (entry.isFile()) checkCard(entry.name);
  else errors.push(`students/${entry.name}: מותרים רק קבצים, לא תיקיות`);
}

if (errors.length > 0) {
  console.error(`נמצאו ${errors.length} שגיאות:`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`הכול תקין. נבדקו ${visible.length} קבצים.`);
