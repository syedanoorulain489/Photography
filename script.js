(() => {
  "use strict";

  const WHATSAPP_NUMBER = "923707295078";
  const STORAGE_KEYS = {
    ui: "pixelframe_ui_prefs",
    gallery: "pixelframe_gallery_prefs",
    services: "pixelframe_selected_services",
    booking: "pixelframe_booking_prefs"
  };

  const readJSON = (key, fallback) => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const writeJSON = (key, value) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  };

  const removeKey = (key) => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  };

  const buildWhatsAppURL = (message) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  /* Mobile Navigation */
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  if (menuToggle && nav) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      nav.classList.remove("is-open");
      document.body.classList.remove("menu-open");
    };
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      nav.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* Current Year */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* UI Preference: Motion Toggle (persisted in Local Storage) */
  const uiPrefs = readJSON(STORAGE_KEYS.ui, { reduceMotion: false });
  const motionButtons = document.querySelectorAll("[data-motion-toggle]");
  const applyMotionPref = () => {
    document.body.classList.toggle("reduce-motion", Boolean(uiPrefs.reduceMotion));
    motionButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(Boolean(uiPrefs.reduceMotion)));
      btn.textContent = uiPrefs.reduceMotion ? "Animations: Reduced" : "Animations: On";
    });
  };
  applyMotionPref();
  motionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      uiPrefs.reduceMotion = !uiPrefs.reduceMotion;
      writeJSON(STORAGE_KEYS.ui, uiPrefs);
      applyMotionPref();
      if (uiPrefs.reduceMotion) {
        document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
      }
    });
  });

  /* Scroll Reveal */
  const revealItems = document.querySelectorAll(".reveal");
  if (!uiPrefs.reduceMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* Back to top */
  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    const updateBackToTop = () => backToTop.classList.toggle("is-visible", window.scrollY > 500);
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    updateBackToTop();
    backToTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: uiPrefs.reduceMotion ? "auto" : "smooth" })
    );
  }

  /* Portfolio Gallery: Filter + Layout + Saved Favorites (Local Storage) */
  const galleryGrid = document.querySelector("[data-gallery-grid]");
  const filterButtons = document.querySelectorAll(".filter-button");
  const layoutButtons = document.querySelectorAll(".layout-toggle");
  const portfolioCards = [...document.querySelectorAll(".portfolio-card")];
  const emptyMessage = document.querySelector(".portfolio-empty");
  const savedCountEl = document.querySelector("[data-saved-count]");

  if (galleryGrid && portfolioCards.length) {
    const defaultGallery = { filter: "all", layout: "editorial", saved: [] };
    const stored = readJSON(STORAGE_KEYS.gallery, defaultGallery);
    const galleryPrefs = {
      filter: typeof stored.filter === "string" ? stored.filter : "all",
      layout: stored.layout === "uniform" ? "uniform" : "editorial",
      saved: Array.isArray(stored.saved) ? stored.saved : []
    };

    const urlFilter = new URLSearchParams(window.location.search).get("filter");
    const validFilters = new Set([...filterButtons].map((b) => b.dataset.filter));
    if (urlFilter && validFilters.has(urlFilter)) {
      galleryPrefs.filter = urlFilter;
      writeJSON(STORAGE_KEYS.gallery, galleryPrefs);
    }

    const syncSavedUI = () => {
      if (savedCountEl) savedCountEl.textContent = String(galleryPrefs.saved.length);
      document.querySelectorAll("[data-save-frame]").forEach((btn) => {
        const id = btn.dataset.saveFrame;
        const isSaved = galleryPrefs.saved.includes(id);
        btn.classList.toggle("is-saved", isSaved);
        btn.setAttribute("aria-pressed", String(isSaved));
        btn.textContent = isSaved ? "♥" : "♡";
      });
    };

    const applyLayout = () => {
      galleryGrid.classList.toggle("is-uniform", galleryPrefs.layout === "uniform");
      layoutButtons.forEach((btn) => {
        const active = btn.dataset.layout === galleryPrefs.layout;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    };

    const applyFilter = () => {
      const filter = validFilters.has(galleryPrefs.filter) ? galleryPrefs.filter : "all";
      filterButtons.forEach((btn) => {
        const active = btn.dataset.filter === filter;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      let visibleCount = 0;
      portfolioCards.forEach((card) => {
        const id = card.dataset.id;
        const visible =
          filter === "all" ||
          (filter === "saved" ? galleryPrefs.saved.includes(id) : card.dataset.category === filter);
        card.hidden = !visible;
        if (visible) visibleCount += 1;
      });
      if (emptyMessage) emptyMessage.hidden = visibleCount > 0;
    };

    const toggleSaveFrame = (id) => {
      if (!id) return;
      const idx = galleryPrefs.saved.indexOf(id);
      if (idx === -1) galleryPrefs.saved.push(id);
      else galleryPrefs.saved.splice(idx, 1);
      writeJSON(STORAGE_KEYS.gallery, galleryPrefs);
      syncSavedUI();
      if (galleryPrefs.filter === "saved") applyFilter();
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        galleryPrefs.filter = btn.dataset.filter;
        writeJSON(STORAGE_KEYS.gallery, galleryPrefs);
        applyFilter();
      });
    });

    layoutButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        galleryPrefs.layout = btn.dataset.layout === "uniform" ? "uniform" : "editorial";
        writeJSON(STORAGE_KEYS.gallery, galleryPrefs);
        applyLayout();
      });
    });

    document.querySelectorAll("[data-save-frame]").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        toggleSaveFrame(btn.dataset.saveFrame);
      });
    });

    syncSavedUI();
    applyLayout();
    applyFilter();

    /* Lightbox */
    const lightbox = document.querySelector(".lightbox");
    if (lightbox) {
      const lightboxImage = lightbox.querySelector("img");
      const lightboxTitle = lightbox.querySelector("figcaption strong");
      const lightboxDescription = lightbox.querySelector("figcaption span");
      const lightboxSaveBtn = lightbox.querySelector(".lightbox-save");
      let activeCards = [];
      let activeIndex = 0;

      const updateLightboxSave = (id) => {
        if (!lightboxSaveBtn) return;
        const saved = galleryPrefs.saved.includes(id);
        lightboxSaveBtn.classList.toggle("is-saved", saved);
        lightboxSaveBtn.setAttribute("aria-pressed", String(saved));
        lightboxSaveBtn.textContent = saved ? "♥ Saved" : "♡ Save";
      };

      const showCard = (index) => {
        if (!activeCards.length) return;
        activeIndex = (index + activeCards.length) % activeCards.length;
        const card = activeCards[activeIndex];
        const trigger = card.querySelector(".portfolio-item");
        const image = card.querySelector("img");
        lightboxImage.src = image.currentSrc || image.src;
        lightboxImage.alt = image.alt;
        lightboxTitle.textContent = trigger.dataset.title || "";
        lightboxDescription.textContent = trigger.dataset.description || "";
        updateLightboxSave(card.dataset.id);
      };

      const closeLightbox = () => lightbox.close();

      portfolioCards.forEach((card) => {
        const trigger = card.querySelector(".portfolio-item");
        trigger.addEventListener("click", () => {
          activeCards = portfolioCards.filter((candidate) => !candidate.hidden);
          activeIndex = activeCards.indexOf(card);
          showCard(activeIndex);
          lightbox.showModal();
        });
      });

      if (lightboxSaveBtn) {
        lightboxSaveBtn.addEventListener("click", () => {
          const card = activeCards[activeIndex];
          if (!card) return;
          toggleSaveFrame(card.dataset.id);
          updateLightboxSave(card.dataset.id);
        });
      }

      lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
      lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showCard(activeIndex - 1));
      lightbox.querySelector(".lightbox-next").addEventListener("click", () => showCard(activeIndex + 1));
      lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) closeLightbox();
      });
      lightbox.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") showCard(activeIndex + 1);
        if (event.key === "ArrowLeft") showCard(activeIndex - 1);
      });
    }
  }

  /* Selected Services (Local Storage — non-personal selections only) */
  let selectedServices = readJSON(STORAGE_KEYS.services, []);
  if (!Array.isArray(selectedServices)) selectedServices = [];

  const serviceButtons = document.querySelectorAll("[data-service-select]");
  const selectedBar = document.querySelector("#selected-services-bar");
  const selectedCountText = document.querySelector("[data-selected-count]");
  const selectedListText = document.querySelector("[data-selected-list]");
  const clearServicesBtn = document.querySelector("[data-clear-services]");

  const syncServicesUI = () => {
    serviceButtons.forEach((btn) => {
      const name = btn.dataset.serviceSelect;
      const isSelected = selectedServices.includes(name);
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
      btn.textContent = isSelected ? "✓ Saved" : "+ Save service";
    });
    if (selectedBar) {
      selectedBar.hidden = selectedServices.length === 0;
      if (selectedCountText) {
        selectedCountText.textContent =
          selectedServices.length === 1
            ? "1 service saved"
            : `${selectedServices.length} services saved`;
      }
      if (selectedListText) {
        selectedListText.textContent = selectedServices.join(" · ");
      }
    }
  };

  if (serviceButtons.length) {
    serviceButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.dataset.serviceSelect;
        const idx = selectedServices.indexOf(name);
        if (idx === -1) selectedServices.push(name);
        else selectedServices.splice(idx, 1);
        writeJSON(STORAGE_KEYS.services, selectedServices);
        syncServicesUI();
      });
    });
    if (clearServicesBtn) {
      clearServicesBtn.addEventListener("click", () => {
        selectedServices = [];
        writeJSON(STORAGE_KEYS.services, selectedServices);
        syncServicesUI();
      });
    }
    syncServicesUI();
  }

  /* Booking Preferences (Local Storage — NEVER stores name, phone, address, or message) */
  const bookingForm = document.querySelector("#booking-form");
  if (bookingForm) {
    const dateField = bookingForm.querySelector('input[name="date"]');
    const serviceSelect = bookingForm.querySelector('select[name="service"]');
    const timeSelect = bookingForm.querySelector('select[name="time"]');
    const packageSelect = bookingForm.querySelector('select[name="package"]');
    const chipsContainer = document.querySelector("#booking-saved-services");
    const chipsWrap = document.querySelector("[data-chips-wrap]");
    const clearPrefsBtn = document.querySelector("[data-clear-prefs]");

    if (dateField) {
      const today = new Date();
      const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10);
      dateField.min = localDate;
    }

    const savedPrefs = readJSON(STORAGE_KEYS.booking, {});
    const serviceParam = new URLSearchParams(window.location.search).get("service");
    const serviceOptions = {
      wedding: "Wedding photography",
      portrait: "Portrait session",
      fashion: "Fashion & editorial",
      product: "Product photography",
      event: "Corporate event",
      commercial: "Commercial photography"
    };

    const setSelectIfExists = (select, value) => {
      if (!select || !value) return;
      const match = [...select.options].find((opt) => opt.value === value || opt.text === value);
      if (match) select.value = match.value;
    };

    if (serviceParam && serviceOptions[serviceParam]) {
      setSelectIfExists(serviceSelect, serviceOptions[serviceParam]);
    } else if (savedPrefs.service) {
      setSelectIfExists(serviceSelect, savedPrefs.service);
    } else if (selectedServices.length) {
      setSelectIfExists(serviceSelect, selectedServices[0]);
    }

    if (savedPrefs.time) setSelectIfExists(timeSelect, savedPrefs.time);
    if (savedPrefs.package) setSelectIfExists(packageSelect, savedPrefs.package);

    const persistBookingPrefs = () => {
      writeJSON(STORAGE_KEYS.booking, {
        service: serviceSelect ? serviceSelect.value : "",
        time: timeSelect ? timeSelect.value : "",
        package: packageSelect ? packageSelect.value : ""
      });
    };

    [serviceSelect, timeSelect, packageSelect].forEach((sel) => {
      if (sel) sel.addEventListener("change", () => {
        persistBookingPrefs();
        renderChips();
      });
    });

    const renderChips = () => {
      if (!chipsContainer || !chipsWrap) return;
      if (!selectedServices.length) {
        chipsContainer.hidden = true;
        return;
      }
      chipsContainer.hidden = false;
      chipsWrap.innerHTML = "";
      selectedServices.forEach((name) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "service-chip";
        if (serviceSelect && serviceSelect.value === name) chip.classList.add("is-active");
        chip.textContent = name;
        chip.addEventListener("click", () => {
          setSelectIfExists(serviceSelect, name);
          persistBookingPrefs();
          renderChips();
        });
        chipsWrap.appendChild(chip);
      });
    };
    renderChips();

    if (clearPrefsBtn) {
      clearPrefsBtn.addEventListener("click", () => {
        removeKey(STORAGE_KEYS.booking);
        removeKey(STORAGE_KEYS.services);
        selectedServices = [];
        if (serviceSelect) serviceSelect.value = "";
        if (timeSelect) timeSelect.value = "";
        if (packageSelect) packageSelect.value = "";
        renderChips();
      });
    }
  }

  /* Validation & WhatsApp Submission for Booking + Contact Forms */
  document.querySelectorAll(".validate-form").forEach((form) => {
    const result = form.querySelector(".form-result");

    const clearError = (field) => {
      const label = field.closest("label");
      if (!label) return;
      label.classList.remove("field-invalid");
      const message = label.querySelector(".field-error");
      if (message) message.textContent = "";
      field.removeAttribute("aria-invalid");
    };

    const setResultMessage = (type, text, waUrl) => {
      if (!result) return;
      result.className = `form-result ${type === "error" ? "is-error" : "is-success"}`;
      result.innerHTML = "";
      const p = document.createElement("span");
      p.textContent = text;
      result.appendChild(p);
      if (waUrl) {
        const br = document.createElement("br");
        const link = document.createElement("a");
        link.href = waUrl;
        link.target = "_blank";
        link.rel = "noreferrer";
        link.textContent = "Open WhatsApp message ↗";
        result.appendChild(br);
        result.appendChild(link);
      }
    };

    form.querySelectorAll("input, select, textarea").forEach((field) => {
      field.addEventListener("input", () => clearError(field));
      field.addEventListener("change", () => clearError(field));
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let firstInvalid = null;
      let isValid = true;

      form.querySelectorAll("input, select, textarea").forEach((field) => {
        clearError(field);
        const value = field.value.trim();
        if (!field.required && !value) return;
        if (!field.checkValidity() || (field.required && !value)) {
          isValid = false;
          if (!firstInvalid) firstInvalid = field;
          field.setAttribute("aria-invalid", "true");
          const label = field.closest("label");
          const message = label && label.querySelector(".field-error");
          if (label) label.classList.add("field-invalid");
          if (message) {
            if (field.validity.valueMissing || !value) {
              message.textContent = "Please complete this required field.";
            } else if (field.type === "tel" && field.validity.patternMismatch) {
              message.textContent = "Please enter a valid phone number (7–20 digits).";
            } else if (field.validity.tooShort) {
              message.textContent = `Please enter at least ${field.minLength} characters.`;
            } else if (field.validity.rangeUnderflow) {
              message.textContent = "Please choose today or a future event date.";
            } else {
              message.textContent = "Please check this field.";
            }
          }
        }
      });

      if (!isValid) {
        setResultMessage("error", "Please review and complete the highlighted fields before continuing.");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const data = new FormData(form);
      let waMessage = "";

      if (form.id === "booking-form") {
        const name = String(data.get("name") || "").trim();
        const phone = String(data.get("phone") || "").trim();
        const service = String(data.get("service") || "").trim();
        const date = String(data.get("date") || "").trim();
        const location = String(data.get("location") || "").trim();
        const time = String(data.get("time") || "").trim();
        const pkg = String(data.get("package") || "").trim();
        const details = String(data.get("details") || "").trim();

        const lines = [
          "Hello PIXELFRAME Studio, I would like to request a booking:",
          "",
          `Customer Name: ${name}`,
          `Phone Number: ${phone}`,
          `Photography Service: ${service}`,
          `Event Date: ${date}`,
          `Event Location / Address: ${location}`
        ];
        if (time) lines.push(`Preferred Time: ${time}`);
        if (pkg) lines.push(`Coverage Style: ${pkg}`);
        if (details) lines.push(`Additional Message: ${details}`);
        waMessage = lines.join("\n");
      } else {
        const name = String(data.get("name") || "").trim();
        const phone = String(data.get("phone") || "").trim();
        const address = String(data.get("address") || "").trim();
        const message = String(data.get("message") || "").trim();

        waMessage = [
          "Hello PIXELFRAME Studio, I have an inquiry:",
          "",
          `Name: ${name}`,
          `Phone Number: ${phone}`,
          `Address: ${address}`,
          `Message: ${message}`
        ].join("\n");
      }

      const waUrl = buildWhatsAppURL(waMessage);
      window.open(waUrl, "_blank", "noopener,noreferrer");

      setResultMessage(
        "success",
        "Your message is ready in WhatsApp. Nothing was stored on this site—if WhatsApp did not open automatically, click the link below.",
        waUrl
      );

      // Clear personal fields without erasing non-personal booking preferences
      if (form.id === "booking-form") {
        ["name", "phone", "date", "location", "details"].forEach((fieldName) => {
          const el = form.elements.namedItem(fieldName);
          if (el) el.value = "";
        });
      } else {
        form.reset();
      }
    });
  });

  /* PWA Service Worker Registration */
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {
        // Silent fallback if registration is unavailable in the environment
      });
    });
  }

  /* PWA Install App Button */
  const installButtons = document.querySelectorAll("[data-install-app]");
  let deferredPrompt = null;
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  const isIOS = /iPad|iPhone|iPod/.test(window.navigator.userAgent) && !window.MSStream;

  const setInstallVisible = (visible) => {
    installButtons.forEach((btn) => {
      btn.hidden = !visible;
    });
  };

  if (!isStandalone) {
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredPrompt = event;
      setInstallVisible(true);
    });

    if (isIOS) {
      setInstallVisible(true);
    }

    installButtons.forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (deferredPrompt) {
          deferredPrompt.prompt();
          try {
            await deferredPrompt.userChoice;
          } finally {
            deferredPrompt = null;
            setInstallVisible(false);
          }
        } else if (isIOS) {
          window.alert('To install PIXELFRAME, tap the Share button in Safari and choose "Add to Home Screen".');
        }
      });
    });

    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      setInstallVisible(false);
    });
  }
})();
