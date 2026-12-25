(function () {
  const links = [...document.querySelectorAll(".story-nav a")];
  const chapters = [...document.querySelectorAll(".chapter")];
  if (!links.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
    });
  }, { threshold: 0.45 });
  chapters.forEach((ch) => io.observe(ch));
})();
