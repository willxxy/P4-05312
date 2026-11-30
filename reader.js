const reader = document.querySelector(".reader");
const header = document.querySelector(".topbar");
const button = document.querySelector("#borrow-button");
const status = document.querySelector("#borrow-status");
const progress = document.querySelector("#reading-progress");
const outline = Array.from(document.querySelectorAll(".outline a"), (link) => ({
  link,
  section: document.querySelector(link.hash),
}));

let session = null;
let returnedSentence = null;
let currentSection = outline[0];
let frame = null;

function clearHighlight() {
  returnedSentence?.classList.remove("returned-to");
  returnedSentence = null;
}

function startBorrowing(key = null) {
  clearHighlight();
  session = {
    key,
    top: window.scrollY,
    left: window.scrollX,
    focus: document.activeElement,
    sentence: null,
  };

  reader.classList.add("is-borrowing");
  button.textContent = "Return to my place";
  status.textContent = key ? "Place saved · Release B to return" : "Place saved";
}

function returnToPlace() {
  if (!session) return;

  const { top, left, focus, sentence } = session;
  session = null;
  reader.classList.remove("is-borrowing");

  if (focus === document.body) {
    document.activeElement?.blur();
  } else {
    focus?.focus({ preventScroll: true });
  }
  window.scrollTo({ top, left, behavior: "instant" });

  returnedSentence = sentence;
  sentence?.classList.add("returned-to");
  button.textContent = "Start borrowing";
  status.textContent = "Back at your saved place";
}

button.addEventListener("click", () => {
  if (session) {
    returnToPlace();
  } else {
    startBorrowing();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && session) {
    event.preventDefault();
    returnToPlace();
    return;
  }

  if (event.key.toLowerCase() !== "b" || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  if (event.defaultPrevented || event.isComposing || event.target.closest("input, textarea, select, [contenteditable]")) return;

  if (!session && !event.repeat) {
    event.preventDefault();
    startBorrowing(event.code);
  }
});

document.addEventListener("keyup", (event) => {
  if (session?.key === event.code) returnToPlace();
});

function releaseLostKey() {
  if (session?.key) returnToPlace();
}

window.addEventListener("blur", releaseLostKey);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) releaseLostKey();
});

reader.addEventListener("click", (event) => {
  if (!session || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const link = event.target.closest('a[href^="#"]');
  if (!link) return;

  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;

  event.preventDefault();
  if (window.scrollY === session.top) {
    session.sentence = link.closest(".reference-sentence");
  }
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start", behavior: "instant" });
});

document.querySelector("#restart").addEventListener("click", () => {
  session = null;
  clearHighlight();
  reader.classList.remove("is-borrowing");
  button.textContent = "Start borrowing";
  status.textContent = "Ready to borrow";

  if (window.location.hash) {
    const url = new URL(window.location.href);
    url.hash = "";
    history.replaceState(history.state, "", url);
  }
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
});

function updateLocation() {
  frame = null;
  const page = document.documentElement;
  const travel = page.scrollHeight - page.clientHeight;
  const fraction = travel > 0 ? window.scrollY / travel : 0;
  progress.style.transform = `scaleX(${Math.max(0, Math.min(fraction, 1))})`;

  const readingLine = header.offsetHeight + 24;
  const entry = outline.findLast(({ section }) => section.getBoundingClientRect().top <= readingLine);
  const nextSection = fraction >= 0.999 ? outline.at(-1) : entry ?? outline[0];
  if (nextSection === currentSection) return;

  currentSection.link.removeAttribute("aria-current");
  nextSection.link.setAttribute("aria-current", "location");
  currentSection = nextSection;
}

function scheduleLocationUpdate() {
  if (frame === null) frame = requestAnimationFrame(updateLocation);
}

window.addEventListener("scroll", scheduleLocationUpdate, { passive: true });
window.addEventListener("resize", scheduleLocationUpdate);
scheduleLocationUpdate();
