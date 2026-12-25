// מציג את הכרטיסים מתוך cards.json (הקובץ נבנה אוטומטית ב-GitHub Actions)
fetch("cards.json", { cache: "no-store" })
  .then(r => r.json())
  .then(data => {
    document.getElementById("sentence").textContent = data.sentence || "";
    const grid = document.getElementById("grid");
    for (const c of data.cards) {
      const card = document.createElement("article");
      card.className = "card";
      const h = document.createElement("h2");
      h.textContent = c.name;
      const p = document.createElement("p");
      p.textContent = c.profession;
      card.append(h, p);
      grid.append(card);
    }
    document.getElementById("count").textContent = "בכיתה " + data.cards.length + " כרטיסים";
  })
  .catch(() => {
    document.getElementById("count").textContent = "לא הצלחנו לטעון את הכרטיסים.";
  });
