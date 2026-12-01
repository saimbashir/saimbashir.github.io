const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const year = document.querySelector("#year");
const typingHeading = document.querySelector(".typing-heading");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function applyTheme(theme) {
  root.dataset.theme = theme;
  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
  );
}

themeToggle.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  localStorage.setItem("theme", nextTheme);
});

applyTheme(root.dataset.theme || "light");

if (year) {
  year.textContent = new Date().getFullYear();
}

if(typingHeading){typingHeading.querySelector(".typed-prefix").textContent=typingHeading.dataset.prefix||"";typingHeading.querySelector(".typed-name").textContent=typingHeading.dataset.name||"";}
