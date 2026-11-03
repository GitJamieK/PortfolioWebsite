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
})();
