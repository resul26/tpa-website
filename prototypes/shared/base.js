(function () {
  document.documentElement.classList.add("js");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;

  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("mobile-menu");
  if (toggle && menu) {
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      menu.hidden = !open;
    };
    toggle.addEventListener("click", () => setOpen(menu.hidden));
    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });
  }

  document.querySelectorAll("video[data-motion]").forEach((video) => {
    if (reduced || saveData) {
      video.remove();
      return;
    }
    const host = video.closest("section, .hero, .pin-hero") || video.parentElement;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      });
    }, { threshold: 0.15 });
    io.observe(host);
  });

  const reveals = [...document.querySelectorAll(".reveal")];
  const showReveal = (el) => el.classList.add("is-in");
  if (!reduced && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          showReveal(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "80px 0px 80px 0px" });
    reveals.forEach((el) => io.observe(el));
    const sweep = () => {
      reveals.forEach((el) => {
        if (el.classList.contains("is-in")) return;
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight + 80 && r.bottom > -80) showReveal(el);
      });
    };
    sweep();
    window.addEventListener("scroll", sweep, { passive: true });
    window.addEventListener("resize", sweep, { passive: true });
  } else {
    reveals.forEach(showReveal);
  }

  document.querySelectorAll(".marquee").forEach((el) => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => el.classList.toggle("is-inview", entry.isIntersecting && !reduced));
    }, { threshold: 0.2 });
    io.observe(el);
  });

  const pin = document.querySelector("[data-pin-hero]");
  if (pin && !reduced) {
    const video = pin.querySelector("video");
    const media = pin.querySelector(".pin-media");
    const copy = pin.querySelector(".pin-copy");
    let duration = 0;
    if (video) {
      video.pause();
      video.addEventListener("loadedmetadata", () => {
        duration = video.duration || 0;
      });
    }
    const onScroll = () => {
      const rect = pin.getBoundingClientRect();
      const total = Math.max(1, pin.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / total));
      if (media) media.style.transform = "scale(" + (1 + p * 0.06) + ")";
      if (copy) {
        copy.style.opacity = String(1 - p * 0.35);
        copy.style.transform = "translateY(" + p * 24 + "px)";
      }
      if (video && duration) {
        const t = Math.min(duration - 0.05, p * Math.min(duration, 10));
        if (Math.abs(video.currentTime - t) > 0.04) video.currentTime = t;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
})();
