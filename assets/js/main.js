/**
 * CATech Main JavaScript
 * Handles accessible mobile navigation, header scroll elevation, and interaction controls.
 */

document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("main-header");
  const menuButton = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");

  // Toggle mobile navigation drawer
  function toggleMobileMenu(forceClose = false) {
    if (!menuButton || !mobileMenu) return;

    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    const nextState = forceClose ? false : !isOpen;

    menuButton.setAttribute("aria-expanded", String(nextState));
    if (nextState) {
      mobileMenu.classList.remove("hidden");
      requestAnimationFrame(() => {
        if (menuButton.getAttribute("aria-expanded") === "true") {
          mobileMenu.classList.add("is-open");
        }
      });
    } else {
      mobileMenu.classList.remove("is-open");
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        mobileMenu.classList.add("hidden");
      } else {
        setTimeout(() => {
          if (!mobileMenu.classList.contains("is-open")) {
            mobileMenu.classList.add("hidden");
          }
        }, 180);
      }
    }
  }

  if (menuButton) {
    menuButton.addEventListener("click", () => toggleMobileMenu());
  }

  // Close mobile navigation when clicking any mobile link
  mobileNavLinks.forEach((link) => {
    link.addEventListener("click", () => {
      toggleMobileMenu(true);
    });
  });

  // Close menu on Escape key press
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton && menuButton.getAttribute("aria-expanded") === "true") {
      toggleMobileMenu(true);
      menuButton.focus();
    }
  });

  // Elevate header background on scroll
  function handleScroll() {
    if (!header) return;
    if (window.scrollY > 20) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // Product Portfolio Filtering
  const filterTabs = document.querySelectorAll(".product-filter-tab");
  const productCards = document.querySelectorAll(".product-card");

  function filterProducts(activeCategory, activeTab) {
    filterTabs.forEach((tab) => {
      const isSelected = tab === activeTab;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.setAttribute("tabindex", isSelected ? "0" : "-1");
      if (isSelected) {
        tab.classList.add("text-white", "bg-teal-600", "shadow-sm", "shadow-teal-600/30");
        tab.classList.remove("text-zinc-400", "hover:text-white", "hover:bg-zinc-800/60");
      } else {
        tab.classList.remove("text-white", "bg-teal-600", "shadow-sm", "shadow-teal-600/30");
        tab.classList.add("text-zinc-400", "hover:text-white", "hover:bg-zinc-800/60");
      }
    });

    productCards.forEach((card) => {
      const cardCategories = (card.getAttribute("data-category") || "").split(/\s+/);
      const isMatch = activeCategory === "all" || cardCategories.includes(activeCategory);

      if (isMatch) {
        card.classList.remove("hidden");
        requestAnimationFrame(() => {
          card.classList.remove("product-card-hidden");
        });
      } else {
        card.classList.add("product-card-hidden");
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReducedMotion) {
          card.classList.add("hidden");
        } else {
          setTimeout(() => {
            if (card.classList.contains("product-card-hidden")) {
              card.classList.add("hidden");
            }
          }, 250);
        }
      }
    });
  }

  filterTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      const filterCategory = tab.getAttribute("data-filter") || "all";
      filterProducts(filterCategory, tab);
    });

    // ARIA keyboard navigation for tablist
    tab.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % filterTabs.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + filterTabs.length) % filterTabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = filterTabs.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        filterTabs[nextIndex].focus();
        filterTabs[nextIndex].click();
      }
    });
  });

  // Service chip toggle
  const serviceChips = document.querySelectorAll(".service-chip");
  const serviceInput = document.getElementById("contact-service");

  function selectChip(chip, group, input, dataAttr) {
    group.forEach((item) => {
      item.setAttribute("aria-pressed", "false");
      item.classList.remove("border-teal-500", "text-white", "bg-teal-600/20");
      item.classList.add("border-zinc-700", "text-zinc-300", "bg-zinc-900");
    });
    chip.setAttribute("aria-pressed", "true");
    chip.classList.remove("border-zinc-700", "text-zinc-300", "bg-zinc-900");
    chip.classList.add("border-teal-500", "text-white", "bg-teal-600/20");
    if (input) input.value = chip.getAttribute(dataAttr) || "";
  }

  serviceChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      selectChip(chip, serviceChips, serviceInput, "data-service");
    });
  });

  const timelineChips = document.querySelectorAll(".timeline-chip");
  const timelineInput = document.getElementById("contact-timeline");
  timelineChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      selectChip(chip, timelineChips, timelineInput, "data-timeline");
    });
  });

  // Dynamic Copyright Year
  const copyrightYearEl = document.getElementById("copyright-year");
  if (copyrightYearEl) {
    copyrightYearEl.textContent = String(new Date().getFullYear());
  }

  // Back to Top Smooth Scroll
  const backToTopBtn = document.getElementById("back-to-top");
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
      const mainContent = document.getElementById("main-content");
      if (mainContent) {
        mainContent.focus({ preventScroll: true });
      }
    });
  }

  // Accessible Contact Form Validation & Submission Handling
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  if (contactForm) {
    const nameInput = document.getElementById("contact-name");
    const emailInput = document.getElementById("contact-email");
    const phoneInput = document.getElementById("contact-phone");
    const messageInput = document.getElementById("contact-message");

    const nameError = document.getElementById("contact-name-error");
    const emailError = document.getElementById("contact-email-error");
    const phoneError = document.getElementById("contact-phone-error");
    const messageError = document.getElementById("contact-message-error");

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function clearErrors() {
      [nameInput, emailInput, phoneInput, messageInput].forEach((input) => {
        if (!input) return;
        input.removeAttribute("aria-invalid");
        input.classList.remove("input-error");
      });
      [nameError, emailError, phoneError, messageError].forEach((errEl) => {
        if (!errEl) return;
        errEl.textContent = "";
        errEl.classList.add("hidden");
      });
      if (formStatus) {
        formStatus.textContent = "";
        formStatus.className = "hidden mb-6 p-4 rounded-xl text-sm font-medium";
      }
    }

    function setFieldError(input, errorEl, message) {
      if (input) {
        input.setAttribute("aria-invalid", "true");
        input.classList.add("input-error");
      }
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.remove("hidden");
      }
    }

    [nameInput, emailInput, phoneInput, messageInput].forEach((input) => {
      if (!input) return;
      input.addEventListener("input", () => {
        if (input.getAttribute("aria-invalid") === "true") {
          input.removeAttribute("aria-invalid");
          input.classList.remove("input-error");
          const errorEl = document.getElementById(`${input.id}-error`);
          if (errorEl) {
            errorEl.textContent = "";
            errorEl.classList.add("hidden");
          }
        }
      });
    });

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearErrors();

      let isValid = true;
      let firstInvalidInput = null;

      const nameVal = nameInput ? nameInput.value.trim() : "";
      const emailVal = emailInput ? emailInput.value.trim() : "";
      const phoneVal = phoneInput ? phoneInput.value.trim() : "";
      const messageVal = messageInput ? messageInput.value.trim() : "";

      if (!nameVal) {
        setFieldError(nameInput, nameError, "What should we call you?");
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = nameInput;
      }

      if (!emailVal) {
        setFieldError(emailInput, emailError, "We need your email to get back to you.");
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = emailInput;
      } else if (!emailPattern.test(emailVal)) {
        setFieldError(emailInput, emailError, "That doesn't look like a valid email address.");
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = emailInput;
      }

      const phoneDigits = phoneVal.replace(/\D/g, "");
      if (phoneVal && phoneDigits.length < 8) {
        setFieldError(phoneInput, phoneError, "Add a full phone number, or leave this blank.");
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = phoneInput;
      }

      if (!messageVal) {
        setFieldError(messageInput, messageError, "Tell us a bit about your project or what you need help with.");
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = messageInput;
      } else if (messageVal.length < 10) {
        setFieldError(messageInput, messageError, "A little more detail helps us respond meaningfully.");
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = messageInput;
      }

      if (!isValid) {
        if (firstInvalidInput) firstInvalidInput.focus();
        return;
      }

      // Disable submit button while sending
      const submitBtn = contactForm.querySelector("button[type=submit]");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      try {
        const formData = new FormData(contactForm);
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData,
        });
        const data = await response.json();

        if (data.success) {
          contactForm.reset();
          const defaultService = Array.from(serviceChips).find((chip) => chip.getAttribute("data-service") === "Not sure yet");
          if (defaultService) selectChip(defaultService, serviceChips, serviceInput, "data-service");
          timelineChips.forEach((chip) => {
            chip.setAttribute("aria-pressed", "false");
            chip.classList.remove("border-teal-500", "text-white", "bg-teal-600/20");
            chip.classList.add("border-zinc-700", "text-zinc-300", "bg-zinc-900");
          });
          if (timelineInput) timelineInput.value = "";
          if (formStatus) {
            formStatus.innerHTML = "Message sent. We'll get back to you within 24 hours. You can also reach us directly at <a href='mailto:buildwithcatech@gmail.com' class='underline hover:text-white font-mono'>buildwithcatech@gmail.com</a>.";
            formStatus.className = "mb-6 p-4 rounded-xl text-sm font-medium bg-emerald-950/80 border border-emerald-800 text-emerald-300 block";
            formStatus.focus();
          }
        } else {
          throw new Error(data.message || "Submission failed");
        }
      } catch (err) {
        if (formStatus) {
          formStatus.innerHTML = "Something went wrong. Please email us directly at <a href='mailto:buildwithcatech@gmail.com' class='underline hover:text-white font-mono'>buildwithcatech@gmail.com</a>.";
          formStatus.className = "mb-6 p-4 rounded-xl text-sm font-medium bg-rose-950/80 border border-rose-800 text-rose-300 block";
          formStatus.focus();
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>Send brief</span><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>`;
        }
      }
    });
  }

  // Ambient Hero 2D Canvas Constellation & Data Stream Background
  function initHeroCanvas() {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const heroSection = document.getElementById("hero") || canvas.parentElement;
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let animationFrameId = null;
    let particles = [];
    const PARTICLE_COUNT = 45;
    const CONNECT_DISTANCE = 130;
    const MOUSE_RADIUS = 160;

    const mouse = {
      x: null,
      y: null,
      isActive: false,
    };

    const colors = [
      "rgba(20, 184, 166, ", // #14b8a6 teal-500
      "rgba(45, 212, 191, ", // #2dd4bf teal-400
      "rgba(6, 182, 212, ",  // #06b6d4 cyan-500
    ];

    function resize() {
      if (!canvas || !heroSection) return;
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }

    class Particle {
      constructor() {
        this.reset(true);
      }

      reset(init = false) {
        this.x = Math.random() * width;
        this.y = init ? Math.random() * height : (Math.random() < 0.5 ? 0 : height);
        this.baseRadius = 1.2 + Math.random() * 1.6;
        this.radius = this.baseRadius;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.colorBase = colors[Math.floor(Math.random() * colors.length)];
        this.alpha = 0.25 + Math.random() * 0.45;
        this.pulseSpeed = 0.015 + Math.random() * 0.02;
        this.pulseOffset = Math.random() * Math.PI * 2;
      }

      update(time) {
        // Floating drift
        this.x += this.vx;
        this.y += this.vy;

        // Boundary wrap
        if (this.x < -10) this.x = width + 10;
        else if (this.x > width + 10) this.x = -10;
        if (this.y < -10) this.y = height + 10;
        else if (this.y > height + 10) this.y = -10;

        // Gentle attraction to active pointer
        if (mouse.isActive && mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.hypot(dx, dy);

          if (dist < MOUSE_RADIUS && dist > 1) {
            const force = (1 - dist / MOUSE_RADIUS) * 0.035;
            this.vx += (dx / dist) * force;
            this.vy += (dy / dist) * force;
          }
        }

        // Dampen velocity to prevent runaway speed
        this.vx *= 0.985;
        this.vy *= 0.985;

        // Minimum drift persistence
        const speed = Math.hypot(this.vx, this.vy);
        if (speed < 0.1) {
          this.vx += (Math.random() - 0.5) * 0.04;
          this.vy += (Math.random() - 0.5) * 0.04;
        }

        this.currentAlpha = this.alpha + Math.sin(time * this.pulseSpeed + this.pulseOffset) * 0.15;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${this.colorBase}${Math.max(0.1, Math.min(1, this.currentAlpha))})`;
        ctx.fill();
      }
    }

    function initParticles() {
      particles = [];
      const count = width < 640 ? 25 : PARTICLE_COUNT;
      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    }

    function drawConnections() {
      const len = particles.length;
      for (let i = 0; i < len; i++) {
        for (let j = i + 1; j < len; j++) {
          const p1 = particles[i];
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const distSq = dx * dx + dy * dy;
          const maxDistSq = CONNECT_DISTANCE * CONNECT_DISTANCE;

          if (distSq < maxDistSq) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / CONNECT_DISTANCE) * 0.18;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(45, 212, 191, ${alpha})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }

        // Connect particle to cursor if within reach
        if (mouse.isActive && mouse.x !== null && mouse.y !== null) {
          const p = particles[i];
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const distSq = dx * dx + dy * dy;
          const maxMouseDistSq = MOUSE_RADIUS * MOUSE_RADIUS;
          if (distSq < maxMouseDistSq) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / MOUSE_RADIUS) * 0.25;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(20, 184, 166, ${alpha})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }
    }

    function render(time = 0) {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.update(time);
        p.draw();
      });
      drawConnections();
    }

    function animate(time) {
      render(time * 0.05);
      animationFrameId = requestAnimationFrame(animate);
    }

    function startAnimation() {
      if (reducedMotionQuery.matches) {
        // Accessibility: Render a single elegant static frame without continuous RAF loop
        render(0);
        return;
      }
      if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(animate);
      }
    }

    function stopAnimation() {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    }

    // IntersectionObserver to pause animation loop when hero is off-screen
    if ("IntersectionObserver" in window && heroSection) {
      const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startAnimation();
          } else {
            stopAnimation();
          }
        });
      }, { threshold: 0.05 });
      heroObserver.observe(heroSection);
    }

    // Pointer interaction tracking
    if (heroSection) {
      heroSection.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.isActive = true;
      });

      heroSection.addEventListener("mouseleave", () => {
        mouse.isActive = false;
        mouse.x = null;
        mouse.y = null;
      });
    }

    resize();
    initParticles();
    startAnimation();

    if (window.ResizeObserver) {
      const resizeObserver = new ResizeObserver(() => {
        resize();
        if (reducedMotionQuery.matches) render(0);
      });
      resizeObserver.observe(heroSection);
    } else {
      window.addEventListener("resize", () => {
        resize();
        if (reducedMotionQuery.matches) render(0);
      }, { passive: true });
    }

    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener("change", (e) => {
        if (e.matches) {
          stopAnimation();
          render(0);
        } else {
          startAnimation();
        }
      });
    }
  }

  // Initialize Hero Canvas Constellation
  initHeroCanvas();

  /**
   * Hero Client Outcome Showcase & Interactive Tabs
   */
  function initHeroConsole() {
    const consoleContainer = document.getElementById("hero-console");
    const consoleTabs = document.querySelectorAll('.console-tab[role="tab"]');
    const consolePanels = document.querySelectorAll('.console-panel[role="tabpanel"]');
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!consoleTabs.length || !consolePanels.length) return;

    let currentIndex = 0;
    let autoRotateTimer = null;
    let isPaused = false;
    let isVisible = true;
    let userInteracted = false;

    consoleTabs.forEach((tab) => {
      if (!tab.querySelector(".console-tab-progress")) {
        const progressEl = document.createElement("span");
        progressEl.className = "console-tab-progress";
        progressEl.setAttribute("aria-hidden", "true");
        tab.appendChild(progressEl);
      }
    });

    function switchConsoleTab(activeTab, shouldFocus = false, fromUser = false) {
      if (fromUser) {
        userInteracted = true;
        stopAutoRotate();
      }

      consoleTabs.forEach((tab, idx) => {
        const isSelected = tab === activeTab;
        tab.setAttribute("aria-selected", String(isSelected));
        tab.setAttribute("tabindex", isSelected ? "0" : "-1");
        tab.classList.remove("is-auto-rotating");
        if (isSelected) {
          currentIndex = idx;
          tab.classList.add("border-teal-400", "text-teal-300", "bg-teal-950/30");
          tab.classList.remove("border-transparent", "text-zinc-400", "hover:text-zinc-200");
          if (shouldFocus) tab.focus();
          if (!userInteracted && !reducedMotionQuery.matches) {
            void tab.offsetWidth;
            tab.classList.add("is-auto-rotating");
          }
        } else {
          tab.classList.remove("border-teal-400", "text-teal-300", "bg-teal-950/30");
          tab.classList.add("border-transparent", "text-zinc-400", "hover:text-zinc-200");
        }
      });

      const targetPanelId = activeTab.getAttribute("aria-controls");
      consolePanels.forEach((panel) => {
        if (panel.id === targetPanelId) {
          panel.classList.remove("hidden");
        } else {
          panel.classList.add("hidden");
        }
      });
    }

    consoleTabs.forEach((tab, index) => {
      tab.addEventListener("click", () => switchConsoleTab(tab, false, true));

      // ARIA Roving Tabindex & Keyboard Navigation
      tab.addEventListener("keydown", (e) => {
        let nextIndex = null;
        if (e.key === "ArrowRight") {
          nextIndex = (index + 1) % consoleTabs.length;
        } else if (e.key === "ArrowLeft") {
          nextIndex = (index - 1 + consoleTabs.length) % consoleTabs.length;
        } else if (e.key === "Home") {
          nextIndex = 0;
        } else if (e.key === "End") {
          nextIndex = consoleTabs.length - 1;
        }

        if (nextIndex !== null) {
          e.preventDefault();
          switchConsoleTab(consoleTabs[nextIndex], true, true);
        }
      });
    });

    // Auto-rotation every ~5 seconds when visible and not hovered/focused
    function startAutoRotate() {
      if (userInteracted || reducedMotionQuery.matches) return;
      stopAutoRotate();
      const activeTab = consoleTabs[currentIndex];
      if (activeTab) {
        void activeTab.offsetWidth;
        activeTab.classList.add("is-auto-rotating");
      }
      autoRotateTimer = setInterval(() => {
        if (!isPaused && isVisible && !userInteracted && consoleTabs.length > 0) {
          const nextIndex = (currentIndex + 1) % consoleTabs.length;
          switchConsoleTab(consoleTabs[nextIndex]);
        }
      }, 5000);
    }

    function stopAutoRotate() {
      if (autoRotateTimer) {
        clearInterval(autoRotateTimer);
        autoRotateTimer = null;
      }
      consoleTabs.forEach((tab) => tab.classList.remove("is-auto-rotating"));
    }

    if (consoleContainer) {
      consoleContainer.addEventListener("mouseenter", () => {
        isPaused = true;
      });
      consoleContainer.addEventListener("mouseleave", () => {
        isPaused = false;
      });
      consoleContainer.addEventListener("focusin", () => {
        isPaused = true;
      });
      consoleContainer.addEventListener("focusout", () => {
        isPaused = false;
      });
    }

    // IntersectionObserver to pause hero animation / auto-rotation when off-screen
    if ("IntersectionObserver" in window && consoleContainer) {
      const showcaseObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
        });
      }, { threshold: 0.1 });
      showcaseObserver.observe(consoleContainer);
    }

    startAutoRotate();

    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener("change", (e) => {
        if (e.matches) {
          stopAutoRotate();
        } else {
          startAutoRotate();
        }
      });
    }
  }

  // 3D Card Hover Tilt and Pointer Spotlight Shaders
  function initSpotlightAndTilt() {
    const cards = document.querySelectorAll(".spotlight-card");
    if (!cards.length) return;

    const prefersReducedMotion = () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    cards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch" || prefersReducedMotion()) return;

        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -1.8;
        const rotateY = ((x - centerX) / centerX) * 1.8;

        card.classList.add("is-tilting");
        card.style.transform = `perspective(1000px) translateY(-4px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      });

      card.addEventListener("pointerleave", () => {
        card.classList.remove("is-tilting");
        card.style.transform = "";
      });
    });
  }

  // Scroll-Triggered Reveal Animations
  function initScrollReveals() {
    const reveals = document.querySelectorAll(".reveal-on-scroll");
    if (!reveals.length) return;

    const prefersReducedMotion = () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  // Smooth Numeric Count-Up Animation
  function initCounterAnimations() {
    const counters = document.querySelectorAll("[data-counter-target]");
    if (!counters.length) return;

    const prefersReducedMotion = () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function animateCounter(counter) {
      const target = parseInt(counter.getAttribute("data-counter-target"), 10);
      if (isNaN(target)) return;

      if (prefersReducedMotion()) {
        counter.textContent = String(target);
        return;
      }

      const duration = 1000;
      const startTime = performance.now();

      function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - (1 - progress) * (1 - progress);
        const currentVal = Math.round(ease * target);
        counter.textContent = String(currentVal);

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = String(target);
        }
      }

      counter.textContent = "0";
      requestAnimationFrame(updateCounter);
    }

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      counters.forEach((counter) => {
        const target = counter.getAttribute("data-counter-target");
        if (target) counter.textContent = target;
      });
      return;
    }

    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  }

  // Floating WhatsApp Visibility Controller (avoids overlapping #hero-console and <footer>)
  function initFloatingWhatsApp() {
    const floatingBtn = document.getElementById("floating-whatsapp");
    if (!floatingBtn) return;

    const heroEl = document.getElementById("hero");
    const footerEl = document.querySelector("footer");

    let heroInView = heroEl ? heroEl.getBoundingClientRect().bottom > 120 : false;
    let footerInView = footerEl ? footerEl.getBoundingClientRect().top < window.innerHeight : false;

    function updateVisibility() {
      const pastHero = heroEl ? (!heroInView && window.scrollY > 240) : window.scrollY > 360;
      const shouldShow = pastHero && !footerInView;

      floatingBtn.classList.toggle("is-visible", shouldShow);
      floatingBtn.setAttribute("aria-hidden", String(!shouldShow));
      if (shouldShow) {
        floatingBtn.removeAttribute("tabindex");
      } else {
        floatingBtn.setAttribute("tabindex", "-1");
      }
    }

    if ("IntersectionObserver" in window) {
      if (heroEl) {
        const heroObserver = new IntersectionObserver(
          (entries) => {
            heroInView = entries[0].isIntersecting;
            updateVisibility();
          },
          { threshold: 0.15 }
        );
        heroObserver.observe(heroEl);
      }

      if (footerEl) {
        const footerObserver = new IntersectionObserver(
          (entries) => {
            footerInView = entries[0].isIntersecting;
            updateVisibility();
          },
          { threshold: 0.01, rootMargin: "0px 0px 24px 0px" }
        );
        footerObserver.observe(footerEl);
      }
    }

    window.addEventListener("scroll", () => {
      if (!("IntersectionObserver" in window)) {
        heroInView = heroEl ? heroEl.getBoundingClientRect().bottom > 120 : window.scrollY <= 360;
        footerInView = footerEl ? footerEl.getBoundingClientRect().top < window.innerHeight : false;
      }
      updateVisibility();
    }, { passive: true });

    updateVisibility();
  }

  // Initialize Hero Console, 3D Spotlight Tilt, Reveals, Counters, and Floating WhatsApp
  initHeroConsole();
  initSpotlightAndTilt();
  initScrollReveals();
  initCounterAnimations();
  initFloatingWhatsApp();
});
