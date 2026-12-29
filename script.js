(() => {
  "use strict";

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

  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    const updateBackToTop = () => backToTop.classList.toggle("is-visible", window.scrollY > 500);
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    updateBackToTop();
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  const filterButtons = document.querySelectorAll(".filter-button");
  const portfolioItems = [...document.querySelectorAll(".portfolio-item")];
  const emptyMessage = document.querySelector(".portfolio-empty");
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      let visibleCount = 0;
      portfolioItems.forEach((item) => {
        const visible = filter === "all" || item.dataset.category === filter;
        item.hidden = !visible;
        if (visible) visibleCount += 1;
      });
      if (emptyMessage) emptyMessage.hidden = visibleCount > 0;
    });
  });

  const lightbox = document.querySelector(".lightbox");
  if (lightbox && portfolioItems.length) {
    const lightboxImage = lightbox.querySelector("img");
    const lightboxTitle = lightbox.querySelector("figcaption strong");
    const lightboxDescription = lightbox.querySelector("figcaption span");
    let activeItems = [];
    let activeIndex = 0;
    const showItem = (index) => {
      activeIndex = (index + activeItems.length) % activeItems.length;
      const item = activeItems[activeIndex];
      const image = item.querySelector("img");
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
      lightboxTitle.textContent = item.dataset.title || "";
      lightboxDescription.textContent = item.dataset.description || "";
    };
    const closeLightbox = () => lightbox.close();
    portfolioItems.forEach((item) => {
      item.addEventListener("click", () => {
        activeItems = portfolioItems.filter((candidate) => !candidate.hidden);
        activeIndex = activeItems.indexOf(item);
        showItem(activeIndex);
        lightbox.showModal();
      });
    });
    lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
    lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showItem(activeIndex - 1));
    lightbox.querySelector(".lightbox-next").addEventListener("click", () => showItem(activeIndex + 1));
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") showItem(activeIndex + 1);
      if (event.key === "ArrowLeft") showItem(activeIndex - 1);
    });
  }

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
    form.querySelectorAll("input,select,textarea").forEach((field) => {
      field.addEventListener("input", () => clearError(field));
      field.addEventListener("change", () => clearError(field));
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let firstInvalid = null;
      let isValid = true;
      form.querySelectorAll("input,select,textarea").forEach((field) => {
        clearError(field);
        if (!field.required && !field.value.trim()) return;
        if (!field.checkValidity()) {
          isValid = false;
          if (!firstInvalid) firstInvalid = field;
          field.setAttribute("aria-invalid", "true");
          const label = field.closest("label");
          const message = label && label.querySelector(".field-error");
          if (label) label.classList.add("field-invalid");
          if (message) message.textContent = field.validity.valueMissing ? "Please complete this field." : field.validity.typeMismatch ? "Please enter a valid email address." : field.validity.tooShort ? "Please add a little more detail." : "Please check this field.";
        }
      });
      if (!isValid) {
        if (result) result.textContent = "A couple of details need your attention. Please check the highlighted fields.";
        firstInvalid.focus();
        return;
      }
      if (result) {
        result.textContent = form.id === "booking-form"
          ? "Thanks for sharing your plans. This demo form has not sent or saved your information."
          : "Thanks for your note. This demo form has not sent or saved your information.";
      }
      form.reset();
    });
  });

  const bookingForm = document.querySelector("#booking-form");
  const dateField = bookingForm && bookingForm.querySelector('input[name="date"]');
  if (dateField) {
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateField.min = localDate;
    const serviceParam = new URLSearchParams(window.location.search).get("service");
    const serviceSelect = bookingForm.querySelector('select[name="service"]');
    const serviceOptions = { wedding: "Wedding photography", portrait: "Portrait session", fashion: "Fashion & editorial", product: "Product photography", event: "Corporate event", commercial: "Commercial photography" };
    if (serviceParam && serviceOptions[serviceParam] && serviceSelect) serviceSelect.value = serviceOptions[serviceParam];
  }
})();
