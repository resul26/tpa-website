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
      if (!reduced && open) {
        menu.animate(
          [
            { opacity: 0, transform: "translateY(-6px) scale(0.985)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 220, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
        );
      }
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
    const host = video.closest("section, .hero, .stage, .media") || video.parentElement;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      });
    }, { threshold: 0.12 });
    io.observe(host);
  });

  const reveals = [...document.querySelectorAll(".reveal")];
  const show = (el) => el.classList.add("is-in");
  if (!reduced && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        show(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el, i) => {
      if (!el.style.getPropertyValue("--d")) {
        el.style.setProperty("--d", Math.min(i % 6, 5) * 45 + "ms");
      }
      io.observe(el);
    });
  } else {
    reveals.forEach(show);
  }

  function swapPane(root, id) {
    const panes = [...root.querySelectorAll("[data-pane]")];
    panes.forEach((pane) => {
      const on = pane.getAttribute("data-pane") === id;
      pane.hidden = !on;
      if (on && !reduced) {
        pane.classList.add("is-enter");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => pane.classList.remove("is-enter"));
        });
      }
    });
  }

  document.querySelectorAll("[data-switch]").forEach((root) => {
    const buttons = [...root.querySelectorAll("[data-pick]")];
    const activate = (id) => {
      buttons.forEach((btn) => {
        const on = btn.getAttribute("data-pick") === id;
        btn.setAttribute("aria-pressed", String(on));
        btn.classList.toggle("is-on", on);
      });
      swapPane(root, id);
    };
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => activate(btn.getAttribute("data-pick")));
    });
    const initial = buttons.find((b) => b.getAttribute("aria-pressed") === "true") || buttons[0];
    if (initial) activate(initial.getAttribute("data-pick"));
  });

  document.querySelectorAll("[data-accordion]").forEach((root) => {
    root.querySelectorAll("button[data-acc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") === "true";
        root.querySelectorAll("button[data-acc]").forEach((other) => {
          other.setAttribute("aria-expanded", "false");
          const panel = document.getElementById(other.getAttribute("aria-controls"));
          if (panel) panel.hidden = true;
        });
        if (!open) {
          btn.setAttribute("aria-expanded", "true");
          const panel = document.getElementById(btn.getAttribute("aria-controls"));
          if (panel) {
            panel.hidden = false;
            if (!reduced) {
              panel.animate(
                [
                  { opacity: 0, transform: "translateY(6px)", filter: "blur(3px)" },
                  { opacity: 1, transform: "none", filter: "none" },
                ],
                { duration: 240, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
              );
            }
          }
        }
      });
    });
  });

  const drawer = document.querySelector("[data-drawer]");
  if (drawer) {
    const openers = document.querySelectorAll("[data-open-drawer]");
    const closer = drawer.querySelector("[data-close-drawer]");
    const backdrop = document.querySelector(".drawer-backdrop");
    const title = drawer.querySelector("[data-drawer-title]");
    const body = drawer.querySelector("[data-drawer-body]");
    const setDrawer = (open, payload) => {
      document.body.classList.toggle("drawer-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      if (open && payload) {
        if (title) title.textContent = payload.title;
        if (body) body.textContent = payload.body;
      }
    };
    openers.forEach((btn) => {
      btn.addEventListener("click", () => {
        setDrawer(true, { title: btn.dataset.title || "", body: btn.dataset.body || "" });
      });
    });
    if (closer) closer.addEventListener("click", () => setDrawer(false));
    if (backdrop) backdrop.addEventListener("click", () => setDrawer(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setDrawer(false);
    });
  }

  // Published figures stay as written. A count-up would briefly show numbers the site does not publish.

  const spyRoot = document.querySelector("[data-spy]");
  if (spyRoot) {
    const links = [...spyRoot.querySelectorAll("a[href^='#']")];
    const sections = links
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);
    const onScroll = () => {
      let current = sections[0];
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top < 140) current = section;
      });
      links.forEach((a) => {
        a.classList.toggle("is-current", current && a.getAttribute("href") === "#" + current.id);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
})();
