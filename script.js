const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

menuButton?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
document.getElementById("year").textContent = new Date().getFullYear();

const videoRow = document.getElementById("video-row");
document.querySelectorAll("[data-video-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!videoRow) return;
    const direction = Number(button.dataset.videoScroll);
    const card = videoRow.querySelector(".video-card");
    const step = card ? card.getBoundingClientRect().width + 20 : 360;
    videoRow.scrollBy({ left: direction * step, behavior: "smooth" });
  });
});
