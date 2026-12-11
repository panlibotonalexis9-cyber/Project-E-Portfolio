/* =========================
   INTERACTIVE WATER RIPPLES (CANVAS)
========================= */
const canvas = document.getElementById("waterCanvas");
const ctx = canvas.getContext("2d");
let ripples = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function spawnRipple(x, y, maxRadius = 90) {
    ripples.push({
        x,
        y,
        radius: 4,
        maxRadius,
        alpha: 0.45
    });
}

// Spawn subtle ripples on pointer movement and clicks
let lastRippleTime = 0;
window.addEventListener("mousemove", (e) => {
    const now = Date.now();
    if (now - lastRippleTime > 120) {
        spawnRipple(e.clientX, e.clientY, 65);
        lastRippleTime = now;
    }
});

window.addEventListener("click", (e) => {
    spawnRipple(e.clientX, e.clientY, 130);
});

// Gentle ambient raindrops on the lower ocean area
setInterval(() => {
    const rx = Math.random() * canvas.width;
    const ry = canvas.height * (0.72 + Math.random() * 0.25);
    spawnRipple(rx, ry, 75);
}, 1400);

function animateWater() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 1.4;
        r.alpha -= 0.007;

        if (r.alpha <= 0 || r.radius >= r.maxRadius) {
            ripples.splice(i, 1);
            continue;
        }

        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.42, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(125, 211, 252, ${r.alpha})`;
        ctx.lineWidth = 1.3;
        ctx.stroke();
    }

    requestAnimationFrame(animateWater);
}
animateWater();

/* =========================
   SWIPEABLE ACTIVITIES CAROUSEL
========================= */
const track = document.getElementById("carouselTrack");
const viewport = document.getElementById("carouselViewport");
const slides = Array.from(document.querySelectorAll(".activity-slide"));
const prevBtn = document.getElementById("prevSlide");
const nextBtn = document.getElementById("nextSlide");
const dotsContainer = document.getElementById("carouselDots");
const slideCounter = document.getElementById("slideCounter");

let currentIndex = 0;

// Build navigation dots
slides.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.className = idx === 0 ? "dot-btn active" : "dot-btn";
    dot.setAttribute("aria-label", `Go to activity ${idx + 1}`);
    dot.addEventListener("click", () => goToSlide(idx));
    dotsContainer.appendChild(dot);
});

const dots = Array.from(document.querySelectorAll(".dot-btn"));

function goToSlide(index) {
    if (index < 0) {
        currentIndex = slides.length - 1;
    } else if (index >= slides.length) {
        currentIndex = 0;
    } else {
        currentIndex = index;
    }

    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    dots.forEach((dot, idx) => {
        dot.classList.toggle("active", idx === currentIndex);
    });

    const currentFormatted = String(currentIndex + 1).padStart(2, "0");
    const totalFormatted = String(slides.length).padStart(2, "0");
    slideCounter.textContent = `${currentFormatted} / ${totalFormatted}`;
}

prevBtn.addEventListener("click", () => goToSlide(currentIndex - 1));
nextBtn.addEventListener("click", () => goToSlide(currentIndex + 1));

// Touch & Mouse Drag Swiping
let startX = 0;
let currentX = 0;
let isDragging = false;

function handleDragStart(clientX) {
    isDragging = true;
    startX = clientX;
    currentX = clientX;
    track.style.transition = "none";
}

function handleDragMove(clientX) {
    if (!isDragging) return;
    currentX = clientX;
    const diff = currentX - startX;
    const viewportWidth = viewport.offsetWidth;
    const offsetPercent = (-currentIndex * 100) + (diff / viewportWidth) * 100;
    track.style.transform = `translateX(${offsetPercent}%)`;
}

function handleDragEnd() {
    if (!isDragging) return;
    isDragging = false;
    track.style.transition = "transform 0.42s cubic-bezier(0.25, 0.8, 0.25, 1)";
    const diff = currentX - startX;

    if (diff < -55) {
        goToSlide(currentIndex + 1);
    } else if (diff > 55) {
        goToSlide(currentIndex - 1);
    } else {
        goToSlide(currentIndex);
    }
}

// Touch events (mobile/tablet swipe)
viewport.addEventListener("touchstart", (e) => handleDragStart(e.touches[0].clientX), { passive: true });
viewport.addEventListener("touchmove", (e) => handleDragMove(e.touches[0].clientX), { passive: true });
viewport.addEventListener("touchend", handleDragEnd);

// Mouse drag events (desktop swipe)
viewport.addEventListener("mousedown", (e) => handleDragStart(e.clientX));
window.addEventListener("mousemove", (e) => handleDragMove(e.clientX));
window.addEventListener("mouseup", handleDragEnd);

// Keyboard arrow navigation
document.addEventListener("keydown", (e) => {
    if (document.getElementById("activityModal").classList.contains("show")) return;
    if (e.key === "ArrowRight") goToSlide(currentIndex + 1);
    if (e.key === "ArrowLeft") goToSlide(currentIndex - 1);
});

/* =========================
   ACTIVITY IMAGE PREVIEW MODAL
========================= */
const modal = document.getElementById("activityModal");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const modalImage = document.getElementById("modalImage");
const modalLink = document.getElementById("modalLink");
const modalClose = document.getElementById("modalClose");
const viewButtons = document.querySelectorAll(".view-button");

viewButtons.forEach((button) => {
    button.addEventListener("click", (e) => {
        e.stopPropagation();
        const title = button.dataset.title || "Activity";
        const description = button.dataset.description || "";
        const file = button.dataset.file || "";

        modalTitle.textContent = title;
        modalDescription.textContent = description;
        modalImage.src = file;
        modalLink.href = file;
        modal.classList.add("show");
    });
});

modalClose.addEventListener("click", () => modal.classList.remove("show"));
modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("show");
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") modal.classList.remove("show");
});

/* =========================
   SIDEBAR SCROLL & CLICK HIGHLIGHT
========================= */
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");
const breadcrumbSpan = document.querySelector(".breadcrumb span");

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        navLinks.forEach((item) => item.classList.remove("active"));
        link.classList.add("active");
    });
});

window.addEventListener("scroll", () => {
    let currentId = "home";
    sections.forEach((section) => {
        if (window.scrollY >= section.offsetTop - 180) {
            currentId = section.getAttribute("id");
        }
    });

    navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });

    if (breadcrumbSpan) {
        breadcrumbSpan.textContent = currentId === "home" ? "PROFILE" : currentId.toUpperCase();
    }
});

/* =========================
   LIGHT / DARK THEME TOGGLE
========================= */
const themeToggle = document.getElementById("themeToggle");
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
    themeToggle.textContent = document.body.classList.contains("light-mode") ? "☾" : "☼";
});