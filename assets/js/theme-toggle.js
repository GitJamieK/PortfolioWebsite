(function () {
  const STORAGE_KEY = "theme";
  const root = document.documentElement;
  const toggleButton = document.getElementById("theme-toggle");
  const navToggle = document.getElementById("nav-toggle");
  const siteLinks = document.getElementById("site-links");

  /* ------------------------------
     THEME LOGIC 
     ------------------------------ */
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);

    if (!toggleButton) return;

    // The icons swap in CSS, based on data-theme
    const label = theme === "light" ? "Switch to dark theme" : "Switch to light theme";
    toggleButton.setAttribute("aria-label", label);
    toggleButton.setAttribute("title", label);
  }

  // Default to DARK if nothing is saved
  const storedTheme = window.localStorage.getItem(STORAGE_KEY);
  const initialTheme = storedTheme === "light" ? "light" : "dark";
  applyTheme(initialTheme);

  if (toggleButton) {
    toggleButton.addEventListener("click", function () {
      const current = root.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      window.localStorage.setItem(STORAGE_KEY, next);
    });
  }

  /* ------------------------------ 
     MENU TOGGLE LOGIC 
     ------------------------------ */
  if (navToggle && siteLinks) {
    navToggle.addEventListener("click", function () {
      const isOpen = root.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Close menu after clicking a link
    siteLinks.querySelectorAll(".page-link").forEach(function (link) {
      link.addEventListener("click", function () {
        root.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------
     CV DOWNLOAD POPUP LOGIC
     ------------------------------ */
  const cvButton = document.getElementById("cv-button");
  const cvPopup = document.getElementById("cv-popup");
  const cvConfirm = document.getElementById("cv-confirm");
  const cvCancel = document.getElementById("cv-cancel");

  if (cvButton && cvPopup && cvConfirm && cvCancel) {
    const cvUrl = cvButton.dataset.cvUrl;

    function setCvPopupOpen(isOpen) {
      root.classList.toggle("cv-open", isOpen);
      cvButton.setAttribute("aria-expanded", isOpen ? "true" : "false");
    }

    cvButton.addEventListener("click", function () {
      const isOpen = !root.classList.contains("cv-open");
      setCvPopupOpen(isOpen);

      // Only one floating window at a time on phones
      if (isOpen && navToggle) {
        root.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });

    cvCancel.addEventListener("click", function () {
      setCvPopupOpen(false);
    });

    // Clicking outside popup closes it
    document.addEventListener("click", function (e) {
      if (!cvButton.contains(e.target) && !cvPopup.contains(e.target)) {
        setCvPopupOpen(false);
      }
    });

    // Escape closes it too
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && root.classList.contains("cv-open")) {
        setCvPopupOpen(false);
        cvButton.focus();
      }
    });

    cvConfirm.addEventListener("click", function () {
      setCvPopupOpen(false);

      if (cvUrl) {
        const link = document.createElement("a");
        link.href = cvUrl;
        link.download = "JamieKoflerCV.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    });
  }

  /* ------------------------------
     IMAGE LIGHTBOX LOGIC
     ------------------------------ */
  // Without dialog support the links still open the image on its own
  const IMAGE_LINKS = ".page-content a[href$='.jpg'], .page-content a[href$='.png']";

  if (document.querySelector(IMAGE_LINKS) && window.HTMLDialogElement) {
    const lightbox = document.createElement("dialog");
    lightbox.className = "lightbox";
    lightbox.setAttribute("aria-label", "Full size image");
    function lightboxIcon(path) {
      return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
    }

    lightbox.innerHTML =
      '<img alt="" />' +
      '<p class="lightbox-caption"></p>' +
      '<button type="button" class="lightbox-button lightbox-close" aria-label="Close">' + lightboxIcon("M6 6l12 12M18 6L6 18") + '</button>' +
      '<button type="button" class="lightbox-button lightbox-prev" aria-label="Previous image">' + lightboxIcon("M15 6l-6 6 6 6") + '</button>' +
      '<button type="button" class="lightbox-button lightbox-next" aria-label="Next image">' + lightboxIcon("M9 6l6 6-6 6") + '</button>';
    document.body.appendChild(lightbox);

    const lightboxImage = lightbox.querySelector("img");
    const lightboxCaption = lightbox.querySelector(".lightbox-caption");
    const lightboxPrev = lightbox.querySelector(".lightbox-prev");
    const lightboxNext = lightbox.querySelector(".lightbox-next");
    let lightboxLinks = [];
    let lightboxIndex = 0;

    function showLightboxImage(index) {
      lightboxIndex = (index + lightboxLinks.length) % lightboxLinks.length;

      const link = lightboxLinks[lightboxIndex];
      const image = link.querySelector("img");
      const figure = link.closest("figure");
      const caption = figure ? figure.querySelector("figcaption") : null;

      lightboxImage.src = link.href;
      lightboxImage.alt = image ? image.alt : "";

      // Figures show their caption if they have one. Plain image links show their alt text.
      if (figure) {
        lightboxCaption.textContent = caption ? caption.textContent : "";
      } else {
        lightboxCaption.textContent = lightboxImage.alt;
      }
    }

    document.addEventListener("click", function (e) {
      const link = e.target.closest(IMAGE_LINKS);

      // Ctrl or middle click still opens a new tab
      if (!link || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;

      e.preventDefault();

      // Images inside a closed section are skipped when browsing
      lightboxLinks = Array.from(document.querySelectorAll(IMAGE_LINKS)).filter(function (candidate) {
        return !candidate.closest("details:not([open])");
      });

      const hasMany = lightboxLinks.length > 1;
      lightboxPrev.hidden = !hasMany;
      lightboxNext.hidden = !hasMany;

      showLightboxImage(lightboxLinks.indexOf(link));
      root.classList.add("lightbox-open");
      lightbox.showModal();
    });

    lightbox.querySelector(".lightbox-close").addEventListener("click", function () {
      lightbox.close();
    });

    lightboxPrev.addEventListener("click", function () {
      showLightboxImage(lightboxIndex - 1);
    });

    lightboxNext.addEventListener("click", function () {
      showLightboxImage(lightboxIndex + 1);
    });

    // Clicking the dark area around the image closes it
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener("keydown", function (e) {
      if (lightboxLinks.length < 2) return;
      if (e.key === "ArrowLeft") showLightboxImage(lightboxIndex - 1);
      if (e.key === "ArrowRight") showLightboxImage(lightboxIndex + 1);
    });

    lightbox.addEventListener("close", function () {
      root.classList.remove("lightbox-open");
      lightboxImage.removeAttribute("src");
    });
  }
})();
