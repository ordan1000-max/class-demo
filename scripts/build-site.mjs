// בונה את האתר לתיקייה _site: מעתיק את הקבצים ויוצר cards.json מכל הכרטיסים
import { readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, rmSync } from "node:fs";

const OUT = "_site";
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const f of ["index.html", "style.css", "app.js"]) copyFileSync(f, OUT + "/" + f);

const cards = readdirSync("students")
  .filter(f => f.endsWith(".json"))
  .sort()
  .map(f => {
    const c = JSON.parse(readFileSync("students/" + f, "utf8").replace(/^\uFEFF/, ""));
    return { id: f.replace(/\.json$/, ""), name: c.name.trim(), profession: c.profession.trim() };
  });
const sentence = existsSync("class-sentence.txt") ? readFileSync("class-sentence.txt", "utf8").trim() : "";
writeFileSync(OUT + "/cards.json", JSON.stringify({ sentence, cards }, null, 2));
writeFileSync(OUT + "/.nojekyll", "");
console.log("נבנה האתר עם " + cards.length + " כרטיסים.");
