const postcards = [
  {
    id: "triathlon",
    category: "Movement",
    title: "My first full triathlon",
    photo: "triathlon.jpg",
    alt: "A triathlete running toward a finish on the Spanish coast",
    date: "2027 · Abroad",
    note: "“I raced sprint triathlons in the summers of 2023 and 2024, then tore my ACL in late 2024. Today, while studying abroad, I finished my first full triathlon. It was my first triathlon since the injury.”",
    step: "Find races that fit my study abroad dates and see what it would take to be ready."
  },
  {
    id: "internship",
    category: "Work",
    title: "My data science internship",
    photo: "data-science.jpg",
    alt: "A laptop showing a forecast chart beside a notebook of hand-drawn graphs",
    date: "Summer 2027",
    note: "“I landed a summer data science internship. In the interview, I showed a Python model I built to predict March Madness games. My favorite part was finding the matchups where the model was too confident.”",
    step: "Build a model from past college basketball results. Test it on a later tournament and see whether it beats picking the higher seed."
  },
  {
    id: "barcelona",
    category: "Friendship",
    title: "New friends in Barcelona",
    photo: "barcelona.jpg",
    alt: "Friends walking together down a sunny Barcelona street",
    date: "Spring 2027 · Barcelona",
    note: "“My friend and I came to Barcelona together. This afternoon I met up with two people we met at orientation, and we walked around Gràcia until someone suggested dinner.”",
    step: "Go to an orientation meetup in my first week and invite someone new to grab coffee afterward."
  },
  {
    id: "travel",
    category: "Travel",
    title: "15 new countries",
    photo: "travel.jpg",
    alt: "A travel notebook and weekender bag beside a train window",
    date: "End of spring semester · 2027",
    note: "“I hit my goal of visiting 15 new countries in one semester. I keep thinking about that first weekend away, watching the sun come up from a train window.”",
    step: "Mark my free weekends and school breaks, set a travel budget, and group nearby countries into trips from Barcelona."
  },
  {
    id: "music",
    category: "Music",
    title: "A whole song on the flute",
    photo: "flute.jpg",
    alt: "Hands playing a silver flute in afternoon light",
    date: "November 2027",
    note: "“I played flute from fifth through twelfth grade, then put it down when I got to college. Today I made it through a whole song again. The opening still felt familiar.”",
    step: "Pick an old favorite and spend ten minutes playing the opening bars."
  },
  {
    id: "spanish",
    category: "Spanish",
    title: "A conversation at the market",
    photo: "spanish.jpg",
    alt: "A customer receiving a paper bag from a Barcelona market vendor",
    date: "Spring 2027 · Barcelona",
    note: "“I asked the fruit seller what was in season and understood her answer. We talked for another minute in Spanish. I used to rehearse just the greeting.”",
    step: "Find a weekly language exchange in Barcelona and try one new phrase on every market visit."
  }
];

const scene = document.querySelector(".scene");
const balcony = document.querySelector(".balcony");
const desk = document.querySelector(".desk");
const table = document.querySelector(".letters");
const envelope = document.querySelector("#envelope");
const dialog = document.querySelector("dialog");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const opened = new Set();
let currentLetter;

function setTableView(showTable) {
  scene.classList.toggle("at-table", showTable);
  balcony.inert = showTable;
  desk.inert = !showTable;
  const destination = showTable ? table.firstElementChild : balcony.querySelector("button");
  destination.focus({ preventScroll: true });
}

function updateLetters() {
  let count = 0;
  postcards.forEach((card, index) => {
    const button = table.children[index];
    const read = opened.has(card.id);
    if (read) count++;
    button.classList.toggle("read", read);
    button.setAttribute("aria-label", card.category + (read ? ", read again" : ", sealed"));
  });
  desk.querySelector(".count").textContent = count + " of " + postcards.length + " opened";
}

function openLetter(button, card) {
  if (currentLetter) return;
  currentLetter = button;
  const rect = button.getBoundingClientRect();
  dialog.style.setProperty("--origin-x", rect.left + rect.width / 2 - innerWidth / 2 + "px");
  dialog.style.setProperty("--origin-y", rect.top + rect.height / 2 - innerHeight / 2 + "px");
  dialog.querySelector(".dateline").textContent = card.date;
  dialog.querySelector("h2").textContent = card.title;
  dialog.querySelector("blockquote").textContent = card.note;
  dialog.querySelector(".step p").textContent = card.step;
  const stamp = dialog.querySelector("img");
  stamp.src = card.photo;
  stamp.alt = card.alt;

  button.classList.add("opening");
  opened.add(card.id);
  updateLetters();
  dialog.showModal();
  dialog.scrollTop = 0;
}

function returnToTable() {
  if (!dialog.open || dialog.classList.contains("closing")) return;
  dialog.classList.add("closing");
  currentLetter.classList.remove("opening");
  setTimeout(() => {
    dialog.close();
    dialog.classList.remove("closing");
    currentLetter.focus({ preventScroll: true });
    currentLetter = null;
  }, motion.matches ? 0 : 380);
}

for (const card of postcards) {
  const button = envelope.content.firstElementChild.cloneNode(true);
  button.querySelector(".label").textContent = card.category;
  button.addEventListener("click", () => openLetter(button, card));
  table.append(button);
}
updateLetters();

window.addEventListener("pageshow", event => {
  if (!event.persisted) return;
  returnToTable();
  opened.clear();
  updateLetters();
});

dialog.addEventListener("click", returnToTable);
dialog.addEventListener("cancel", event => {
  event.preventDefault();
  returnToTable();
});
desk.querySelector(".up").addEventListener("click", () => setTableView(false));
balcony.querySelector(".enter").addEventListener("click", () => setTableView(true));
document.addEventListener("keydown", event => {
  if (event.key !== "Enter" || event.isComposing) return;
  if (event.repeat || !balcony.inert) event.preventDefault();
  if (!event.repeat && !balcony.inert) setTableView(true);
});
