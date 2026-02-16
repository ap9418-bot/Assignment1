/* ----------------------------
   ELEMENT REFERENCES
   ---------------------------- */
/* I grabbed references to DOM elements so I can manipulate them later. */
const homeSection = document.getElementById("home");
const questionSection = document.getElementById("question");
const videoSection = document.getElementById("video");
const gallerySection = document.getElementById("gallery");
const aboutSection = document.getElementById("about");

const DESKTOP_BASELINE = 1200; // Used for scaling calculations

const popupStage = document.getElementById("popupStage");

/* Buttons */
const enterBtn = document.getElementById("enterBtn");
const yesBtn = document.getElementById("yesBtn");
const procrastinateBtn = document.getElementById("procrastinateBtn");

/* specific text elements for typewriter effect */
const qTitle = document.getElementById("qTitle");
const qSub = document.getElementById("qSub");
const qButtons = document.getElementById("qButtons");

/* TImer elements */
const deadlineTimer = document.getElementById("deadlineTimer");
const deadlineValue = document.getElementById("deadlineValue");

/* Reflection section elements */
const reflectionAnchor = document.getElementById("reflection");
const reflectionSection = document.getElementById("reflection");
const rTitle = document.getElementById("rTitle");
const rSub = document.getElementById("rSub");
const rForm = document.getElementById("rForm");

/* Form interaction elements */
const submitResponse = document.getElementById("submitResponse");
const beforePrompt = document.getElementById("beforePrompt");
const userResponse = document.getElementById("userResponse");

/* ----------------------------
   STATE VARIABLES
   ---------------------------- */
let loopMode = false;                 // Tracks if the user is in the "procrastination" loop (timer active)
let procrastinateDodgeCount = 0;      // Counts how many times the user tried to click "Procrastinate"
let countdownInterval = null;         // Stores the ID of the timer interval so we can stop it later
let remainingSeconds = 10 * 60;       // Initial time for the countdown (10 minutes)
let slideIndex = 1;                   // Tracks the current slide in the gallery

// Animation flags to ensure typing only happens once
let questionTyped = false;
let reflectionTyped = false;

/* =========================================================
   SCROLL & ANIMATION OBSERVER
   ========================================================= */
const observerOptions = {
  root: null, // use the viewport
  threshold: 0.3 // trigger when 30% of the section is visible
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      if (entry.target.id === "question" && !questionTyped) {
        questionTyped = true;
        startQuestionTyping();
      }
      if (entry.target.id === "reflection" && !reflectionTyped) {
        reflectionTyped = true;
        startReflectionTyping();
      }
    }
  });
}, observerOptions);

observer.observe(questionSection);
observer.observe(reflectionSection);

function startQuestionTyping() {
  qButtons.classList.add("hidden");
  typeWriter(qTitle, "Before you start…quick question:", 30)
    .then(() => typeWriter(qSub, "Are you sure you’re ready to focus?", 25))
    .then(() => {
      qButtons.classList.remove("hidden"); // Show buttons after typing
    });
}

function startReflectionTyping() {
  rForm.classList.add("hidden");
  beforePrompt.classList.add("hidden");
  beforePrompt.classList.remove("show");

  typeWriter(rTitle, "Finish this sentence:", 40)
    .then(() => typeWriter(rSub, "“I’ll start after I….”", 35))
    .then(() => {
      rForm.classList.remove("hidden");
    });
}

/* =========================================================
   HELPERS: scroll
   ========================================================= */
function scrollToSection(sectionEl) {
  if (!sectionEl) return;
  sectionEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* =========================================================
   POPUP IMAGES ON HOME
   IMPORTANT:
   - The popups are images that scatter across the screen.
   - I defined their position (x, y) and size (w) for both desktop and mobile.
   ========================================================= */
const popupPlan = [
  // Mobile layout: Stack vertically to form "Pro-Crast-Ination" 
  // Desktop layout: Scattered collage style.


  { src: "Media/Website (7).png", x: 37, y: 36, z: 0, w: 350.3, mobile: { x: 20, y: 15, w: 280 } },

  { src: "Media/Website (4).png", x: 84, y: 41, z: 1, w: 389.3, mobile: { x: 85, y: 25, w: 180 } },
  { src: "Media/Website (4).png", x: 82, y: 39, z: 1, w: 389.3, mobile: { x: 82, y: 23, w: 180 } },
  { src: "Media/Website (4).png", x: 80, y: 37, z: 1, w: 389.3, mobile: { x: 79, y: 21, w: 180 } },
  { src: "Media/Website (4).png", x: 78, y: 35, z: 1, w: 389.3, mobile: { x: 76, y: 19, w: 180 } },

  { src: "Media/Website (3).png", x: 20, y: 23, z: 2, w: 420, mobile: { x: 34, y: 30, w: 260 } },

  { src: "Media/Website.png", x: 19, y: 75, z: 3, w: 340, mobile: { x: 10, y: 87, w: 210 } },
  { src: "Media/Website.png", x: 20, y: 72, z: 3, w: 340, mobile: { x: 12, y: 82, w: 210 } },
  { src: "Media/Website.png", x: 21, y: 69, z: 3, w: 340, mobile: { x: 14, y: 77, w: 210 } },
  { src: "Media/Website.png", x: 22, y: 66, z: 3, w: 340, mobile: { x: 16, y: 72, w: 210 } },

  { src: "Media/Website (1).png", x: 50, y: 50, z: 4, w: 572, mobile: { x: 50, y: 50, z: -1, w: 300 } },
  { src: "Media/Website (2).png", x: 73, y: 72, z: 2, w: 520, mobile: { x: 67, y: 65, z: 10, w: 250 } }
];

/* 
   playPopups:
   Iterates through popupPlan and creates <img> elements for each.
   It handles responsive logic to position them correctly for mobile vs desktop.
   Appearances are staggered using setTimeout.
*/
function playPopups() {
  popupStage.innerHTML = "";
  // Hide Enter while popups are appearing (especially if replaying)
  enterBtn.classList.add("btn-hidden");
  enterBtn.classList.remove("btn-visible");

  popupPlan.forEach((item, index) => {
    const img = document.createElement("img");
    img.className = "popup-img";
    img.src = item.src;
    if (item.src.includes("Media/Website.png")) {
      img.classList.add("popup-start-working");
    }
    img.alt = "";

    img.style.zIndex = item.z;

    // --- RESPONSIVE POPUPS (Mobile/Vertical) ---
    // I check window width to decide which coordinate set to use.
    const vw = window.innerWidth || 390;
    const isVertical = vw <= 900; // Expanded range to include tablets/vertical screens

    if (isVertical) {
      // Mobile Layout
      if (item.mobile) {
        img.style.left = `${item.mobile.x}%`;
        img.style.top = `${item.mobile.y}%`;
        img.style.width = `${item.mobile.w}px`;
      } else {
        // Fallback scaling for items without explicit mobile configuration.
        const scale = vw / 1200;
        if (item.w) {
          const scaled = item.w * scale;
          const maxAllowed = vw * 0.92;
          const minAllowed = vw * 0.35;
          const finalW = Math.max(minAllowed, Math.min(scaled, maxAllowed));
          img.style.width = `${finalW}px`;
        }
        const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
        img.style.left = `${clamp(item.x, 8, 92)}%`;
        img.style.top = `${clamp(item.y, 12, 88)}%`;
      }
    } else {
      // Desktop/tablet: Use original coords
      // Also scale width if between 700 and 1200 to keep proportions on smaller desktops
      img.style.left = `${item.x}%`;
      img.style.top = `${item.y}%`;

      if (item.w) {
        const baseline = 1200;
        if (vw < baseline) {
          // Scale proportionally for tablets/small laptops
          const scale = vw / baseline;
          img.style.width = `${item.w * scale}px`;
        } else {
          img.style.width = `${item.w}px`;
        }
      }
    }

    popupStage.appendChild(img);

    setTimeout(() => {
      img.classList.add("show");

      // After the last popup, reveal the Enter button
      if (index === popupPlan.length - 1) {
        setTimeout(() => {
          enterBtn.classList.remove("btn-hidden");
          enterBtn.classList.add("btn-visible");
        }, 200);
      }
    }, 220 * index);
  });
}

/* =========================================================
   TIMER
   ========================================================= */
/* Helper to format seconds into MM:SS string */
function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/* Starts the 10-minute countdown */
function startDeadlineTimer() {
  if (countdownInterval) return; // Don't start if already running

  deadlineTimer.classList.remove("hidden");
  deadlineValue.textContent = formatTime(remainingSeconds);

  countdownInterval = setInterval(() => {
    remainingSeconds -= 1;

    if (remainingSeconds <= 0) {
      remainingSeconds = 0;
      deadlineValue.textContent = "00:00";
      clearInterval(countdownInterval);
      countdownInterval = null;
      return;
    }

    deadlineValue.textContent = formatTime(remainingSeconds);
  }, 1000); // Updates every 1 second
}

/* =========================================================
   PROCRASTINATE BUTTON DODGE
   - Logic: The button moves away from the cursor the first 2 times.
   - On the 3rd click, it actually works, but starts the timer and loops back to home.
   ========================================================= */
function moveButtonSlightly(btn) {
  const dx = Math.floor(Math.random() * 160) - 80;
  const dy = Math.floor(Math.random() * 30);
  btn.style.transform = `translate(${dx}px, ${dy}px)`;
}

procrastinateBtn.addEventListener("click", (e) => {
  // First two attempts: dodge the click
  if (procrastinateDodgeCount < 2) {
    e.preventDefault();
    procrastinateDodgeCount += 1;
    moveButtonSlightly(procrastinateBtn);
    return;
  }

  // Third attempt: click succeeds
  loopMode = true;

  // Game logic: Button changes to "READY" and timer starts
  enterBtn.textContent = "READY";
  startDeadlineTimer();

  // Reset dodge motion for next time
  procrastinateDodgeCount = 0;
  procrastinateBtn.style.transform = "translate(0, 0)";

  // Return to HOME and replay popups (The Loop)
  scrollToSection(homeSection);
  playPopups();
});

/* 
   typeWriter:
   A utility function that simulates typing text character by character.
   Returns a Promise so I can do some actions after typing finishes.
*/
function typeWriter(el, text, speed = 50) {
  return new Promise((resolve) => {
    el.textContent = "";
    let i = 0;
    const timer = setInterval(() => {
      el.textContent += text.charAt(i);
      i += 1;
      if (i >= text.length) {
        clearInterval(timer);
        resolve();
      }
    }, speed);
  });
}

/* =========================================================
   BUTTON FLOW
   ========================================================= */

/* ENTER button click handler */
enterBtn.addEventListener("click", () => {
  // If the button says "READY", it jumps straight to the video content
  if (enterBtn.textContent.trim().toUpperCase() === "READY") {
    // Just scroll to video, animation handled by observer if needed
    scrollToSection(videoSection);
    return;
  }

  procrastinateDodgeCount = 0;
  procrastinateBtn.style.transform = "translate(0, 0)";
  scrollToSection(questionSection);
});

yesBtn.addEventListener("click", () => {
  scrollToSection(videoSection);
  userResponse.value = "";
});

submitResponse.addEventListener("click", () => {

  const responseText = userResponse.value;

  // --- GOOGLE FORM SUBMISSION ---
  const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSd7g9VMx0kpN7xX7DGuRp-rlvz_vQJ8OJusVXAJajU0So7UwQ/formResponse";
  const GOOGLE_ENTRY_ID = "entry.1653203060";

  if (responseText.trim() !== "") {

    const iframeName = "hidden_iframe_" + Date.now();

    const iframe = document.createElement("iframe");
    iframe.name = iframeName;
    iframe.style.display = "none";
    document.body.appendChild(iframe);

    const form = document.createElement("form");
    form.action = GOOGLE_FORM_URL;
    form.method = "POST";
    form.target = iframeName;
    form.style.display = "none";

    const input = document.createElement("input");
    input.type = "hidden";
    input.name = GOOGLE_ENTRY_ID;
    input.value = responseText;
    form.appendChild(input);

    document.body.appendChild(form);
    form.submit();

    setTimeout(() => {
      document.body.removeChild(form);
      document.body.removeChild(iframe);
    }, 2000);
  }

  // Reveal the realization line AFTER submit
  beforePrompt.classList.remove("hidden");
  requestAnimationFrame(() => {
    beforePrompt.classList.add("show");
  });

  // Scroll to gallery REMOVED to let text appear
  // scrollToSection(gallerySection);

  // ensures slideshow is displayed
  showSlides(slideIndex);
});

/* =========================================================
   NAVIGATION HANDLER:
   ========================================================= */
function initNav() {
  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const id = link.getAttribute("data-nav");
      const section = document.getElementById(id);
      if (section) scrollToSection(section);

      // If jumping straight to gallery/about, ensure slides are ready
      if (id === "gallery" || id === "about") {
        showSlides(slideIndex);
      }
    });
  });
}

function initActiveNav() {
  const links = Array.from(document.querySelectorAll(".nav-link"));
  const sections = links
    .map(a => document.getElementById(a.dataset.nav))
    .filter(Boolean);

  function setActive(id) {
    links.forEach(a => a.classList.toggle("active", a.dataset.nav === id));
  }

  const obs = new IntersectionObserver((entries) => {
    const visible = entries
      .filter(e => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (visible) setActive(visible.target.id);
  }, { root: null, threshold: [0.35, 0.55, 0.7] });

  sections.forEach(sec => obs.observe(sec));

  setActive("home");
}

/* =========================================================
   INITIAL LOAD
   ========================================================= */


function showSlides(n) {
  const slides = document.querySelectorAll(".mySlides");
  const captionText = document.getElementById("caption");

  if (!slides.length) return;

  if (n > slides.length) slideIndex = 1;
  if (n < 1) slideIndex = slides.length;

  slides.forEach(s => (s.style.display = "none"));

  const activeSlide = slides[slideIndex - 1];
  activeSlide.style.display = "block";

  const img = activeSlide.querySelector("img");
  if (captionText) captionText.textContent = (img && img.alt) ? img.alt : "";
}

function plusSlides(n) {
  showSlides(slideIndex += n);
}

function currentSlide(n) {
  showSlides(slideIndex = n);
}

function initSlideshow() {
  const prev = document.getElementById("prevSlide");
  const next = document.getElementById("nextSlide");

  if (prev) prev.addEventListener("click", () => plusSlides(-1));
  if (next) next.addEventListener("click", () => plusSlides(1));

  showSlides(slideIndex);
}

// show first slide by default
showSlides(slideIndex);

function initScrollLinks() {
  document.querySelectorAll(".scroll-link").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const target = document.getElementById(targetId);
      if (!target || target.classList.contains("hidden")) return;

      scrollToSection(target);
    });
  });
}

function initBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;

  btn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}

function init() {
  playPopups();
  initNav();
  initActiveNav();
  initSlideshow();
  initScrollLinks();
  initBackToTop();
}

init();