const welcome = document.querySelector(".welcome-screen");
const siteContent = document.getElementById("site-content");
if (welcome && document.documentElement.hasAttribute("data-welcome-seen")) {
  siteContent.inert = false;
} else if (welcome) {
  const continueButton = welcome.querySelector("button");
  continueButton.hidden = false;
  welcome.querySelector("#welcome-heading").focus();

  continueButton.addEventListener("click", () => {
    try {
      sessionStorage.setItem("adfinity-welcome-seen", "1");
    } catch {
      // Continue on this page even when browser storage is unavailable.
    }
    document.documentElement.setAttribute("data-welcome-seen", "");
    siteContent.inert = false;
    const main = document.getElementById("main");
    main.setAttribute("tabindex", "-1");
    main.focus({ preventScroll: true });
    if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  });
}

const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
const mast = document.querySelector(".mast");

toggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "Close" : "Menu";
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "Menu";
    }
  });
});

const onScroll = () => mast?.classList.toggle("scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const words = document.querySelectorAll("[data-word]");
let wordIndex = 0;
if (words.length > 1) {
  window.setInterval(() => {
    words[wordIndex].classList.remove("is-on");
    wordIndex = (wordIndex + 1) % words.length;
    words[wordIndex].classList.add("is-on");
  }, 2400);
}

const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const heroSlides = document.querySelector("[data-hero-slides]");
if (heroSlides) {
  const frames = [...heroSlides.querySelectorAll("img")];
  const dots = [...heroSlides.querySelectorAll(".hero-dots button")];
  let frame = 0;
  const showFrame = (next) => {
    frame = (next + frames.length) % frames.length;
    frames.forEach((img, index) => img.classList.toggle("is-on", index === frame));
    dots.forEach((dot, index) => {
      const on = index === frame;
      dot.classList.toggle("is-on", on);
      dot.setAttribute("aria-selected", String(on));
    });
  };
  dots.forEach((dot, index) => dot.addEventListener("click", () => showFrame(index)));
  if (motionOk && frames.length > 1) {
    window.setInterval(() => showFrame(frame + 1), 3000);
  }
}
if (motionOk) {
  const reveal = [...document.querySelectorAll(
    "main .heading, main .card, main .person, main .frame, main .quote-photo, main .quote-copy, main .stats, main .page-hero-grid > *, main .stack > li, main .timeline > li, main details.service, main .gallery, main .close .shell > *, main .prose"
  )].filter((el) => !el.closest(".turn-grid"));
  const groups = new Map();
  reveal.forEach((el) => {
    const index = groups.get(el.parentElement) || 0;
    groups.set(el.parentElement, index + 1);
    el.classList.add("reveal");
    el.style.animationDelay = `${Math.min(index, 6) * 90}ms`;
  });
  const heroImg = document.querySelector(".hero-photo img");
  const turnStage = document.querySelector(".turn-stage");
  const turnGrid = turnStage?.querySelector(".turn-grid");
  const driftImgs = [...document.querySelectorAll(".frame > img")].filter(
    (img) => !img.closest(".turn-grid")
  );
  const storyReel = document.querySelector("[data-story-reel]");
  const storyScenes = storyReel ? [...storyReel.querySelectorAll("[data-scene]")] : [];
  let storyStep = 0;
  let storyBusy = false;
  const storyMax = Math.max(storyScenes.length * 2 - 1, 1);
  const applyStoryStep = (step) => {
    const active = Math.max(0, Math.floor(step / 2));
    storyScenes.forEach((scene, index) => {
      const current = index === active;
      const photoOn = step >= index * 2;
      const sloganOn = step >= index * 2 + 1;
      if (current) {
        scene.classList.add("is-current");
        scene.classList.remove("is-leaving");
      } else if (scene.classList.contains("is-current")) {
        scene.classList.remove("is-current");
        scene.classList.add("is-leaving");
        window.setTimeout(() => scene.classList.remove("is-leaving"), 700);
      }
      const img = scene.querySelector("img");
      const slogan = scene.querySelector("[data-slogan]");
      if (index === 0 && current && photoOn) {
        img.classList.add("is-set");
        img.classList.remove("is-in");
      } else {
        img.classList.remove("is-set");
        if (!(current && photoOn)) img.classList.remove("is-in");
        if (current && photoOn && !img.classList.contains("is-in")) {
          requestAnimationFrame(() => img.classList.add("is-in"));
        }
      }
      if (!(current && sloganOn)) slogan.classList.remove("is-in");
      if (current && sloganOn && !slogan.classList.contains("is-in")) {
        requestAnimationFrame(() => slogan.classList.add("is-in"));
      }
      scene.style.pointerEvents = current && sloganOn ? "auto" : "none";
    });
  };
  if (storyReel) {
    const headerOffset = () => {
      const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header"));
      return Number.isFinite(value) ? value : 76;
    };
    const pin = storyReel.querySelector(".story-reel-pin");
    storyReel.style.height = "165vh";
    applyStoryStep(0);
    const releaseReel = () => {
      const top = storyReel.getBoundingClientRect().top;
      storyReel.style.height = `${Math.max(window.innerHeight - top + 16, window.innerHeight)}px`;
    };
    const goToStoryStep = (next) => {
      const previous = storyStep;
      storyStep = Math.max(0, Math.min(storyMax, next));
      applyStoryStep(storyStep);
      if (storyStep >= storyMax && storyStep > previous) {
        window.setTimeout(() => {
          if (storyStep >= storyMax) releaseReel();
        }, 1000);
      }
    };
    const reelParked = () => {
      const pinTop = pin.getBoundingClientRect().top;
      const reelBottom = storyReel.getBoundingClientRect().bottom;
      return pinTop <= headerOffset() + 4 && reelBottom > window.innerHeight + 24;
    };
    window.addEventListener("wheel", (event) => {
      const direction = Math.sign(event.deltaY);
      if (!direction || !reelParked()) return;
      if (storyBusy && direction > 0 && storyStep >= storyMax) {
        event.preventDefault();
        return;
      }
      if (direction > 0 && storyStep >= storyMax) return;
      if (direction < 0 && storyStep <= 0) return;
      event.preventDefault();
      if (storyBusy) return;
      storyBusy = true;
      goToStoryStep(storyStep + direction);
      window.setTimeout(() => { storyBusy = false; }, 1000);
    }, { passive: false });
    let touchStart = 0;
    window.addEventListener("touchstart", (event) => {
      touchStart = event.changedTouches[0].clientY;
    }, { passive: true });
    window.addEventListener("touchmove", (event) => {
      if (!reelParked()) return;
      const delta = touchStart - event.changedTouches[0].clientY;
      const goingOn = delta > 0;
      const canStep = (goingOn && storyStep < storyMax) || (!goingOn && storyStep > 0);
      const holding = storyBusy && goingOn && storyStep >= storyMax;
      if (canStep || holding) event.preventDefault();
    }, { passive: false });
    window.addEventListener("touchend", (event) => {
      if (!reelParked() || storyBusy) return;
      const delta = touchStart - event.changedTouches[0].clientY;
      if (Math.abs(delta) < 42) return;
      const direction = delta > 0 ? 1 : -1;
      if (direction > 0 && storyStep >= storyMax) return;
      if (direction < 0 && storyStep <= 0) return;
      storyBusy = true;
      goToStoryStep(storyStep + direction);
      window.setTimeout(() => { storyBusy = false; }, 1000);
    }, { passive: true });
  }
  const updateMotion = () => {
    const viewHeight = window.innerHeight;
    reveal.forEach((el) => {
      const box = el.getBoundingClientRect();
      const gone = box.bottom < viewHeight * 0.04 || box.top > viewHeight * 0.96;
      if (gone) {
        el.classList.remove("is-in");
        return;
      }
      const entered = box.top < viewHeight * 0.86 && box.bottom > viewHeight * 0.05;
      if (entered && !el.classList.contains("is-in")) el.classList.add("is-in");
    });
    if (heroImg) {
      const hero = heroImg.closest(".hero");
      const rect = hero.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(rect.height, 1)));
      heroImg.style.transform = progress > 0 ? `translate3d(0, ${progress * 48}px, 0)` : "";
    }
    if (turnStage && turnGrid) {
      const belief = turnStage.querySelector(".belief");
      if (belief) {
        const beliefRect = belief.getBoundingClientRect();
        const fade = Math.min(1, Math.max(0, (72 - beliefRect.bottom) / 72));
        turnStage.style.setProperty("--turn-fade", fade.toFixed(3));
      }
    }
    driftImgs.forEach((img) => {
      const rect = img.parentElement.getBoundingClientRect();
      if (rect.bottom < -40 || rect.top > viewHeight + 40) return;
      const delta = (rect.top + rect.height / 2 - viewHeight / 2) / viewHeight;
      img.style.transform = `translate3d(0, ${delta * -32}px, 0) scale(1.08)`;
    });
  };
  document.documentElement.classList.add("motion");
  updateMotion();
  let queued = false;
  const queueMotion = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      updateMotion();
    });
  };
  window.addEventListener("scroll", queueMotion, { passive: true });
  window.addEventListener("resize", queueMotion);
  window.addEventListener("load", updateMotion, { once: true });
}

const brochureDialog = document.querySelector("[data-brochure-dialog]");
if (brochureDialog) {
  const brochureForm = brochureDialog.querySelector("[data-brochure-request]");
  const submit = brochureForm.querySelector('button[type="submit"]');
  const close = brochureDialog.querySelector("[data-brochure-close]");
  const status = brochureDialog.querySelector('[role="status"]');
  const download = brochureDialog.querySelector("[data-brochure-download]");
  const title = brochureDialog.querySelector("h2");
  let selectedPdf;

  document.querySelectorAll("[data-brochure][data-brochure-pdf]").forEach((card) => {
    const { brochure: product, brochurePdf: pdf } = card.dataset;
    if (!pdf) return;

    const button = card.querySelector("[data-brochure-open]");
    button.hidden = false;
    button.addEventListener("click", () => {
      selectedPdf = pdf;
      brochureForm.reset();
      brochureForm.hidden = false;
      brochureForm.elements.product.value = product;
      brochureForm.elements.subject.value = `Adfinity brochure request – ${product}`;
      title.textContent = `Download the ${product} brochure`;
      status.textContent = "";
      download.hidden = true;
      download.removeAttribute("href");
      download.textContent = `Download ${product} PDF`;
      brochureDialog.showModal();
    });
  });

  close.addEventListener("click", () => brochureDialog.close());
  brochureDialog.addEventListener("cancel", (event) => {
    if (submit.disabled) event.preventDefault();
  });

  brochureForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled || !selectedPdf || brochureForm.hidden) return;

    submit.disabled = true;
    close.disabled = true;
    status.textContent = "Sending your request…";
    try {
      const response = await fetch(brochureForm.action, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(brochureForm))),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error("Brochure request failed");

      brochureForm.hidden = true;
      status.textContent = "Thank you. Your brochure is ready to download.";
      download.href = selectedPdf;
      download.hidden = false;
      download.focus();
    } catch {
      status.textContent = "We couldn’t send your request. Please try again.";
    } finally {
      submit.disabled = false;
      close.disabled = false;
    }
  });
}

document.querySelectorAll("form[data-enquiry]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const subject = String(data.get("subject") || "Adfinity enquiry");
    const lines = [
      `Name: ${data.get("name") || ""}`,
      `Email: ${data.get("email") || ""}`,
      `Company: ${data.get("company") || ""}`,
      `Phone: ${data.get("phone") || ""}`,
      `About: ${data.get("interest") || ""}`,
      "",
      String(data.get("message") || ""),
    ];
    const link = document.createElement("a");
    link.href = `mailto:hello@adfinityglobal.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    link.click();
  });
});

const turnFrames = document.querySelectorAll(".turn-grid .frame");
if (turnFrames.length) {
  turnFrames.forEach((frame) => {
    frame.addEventListener("click", () => {
      const isOpen = frame.classList.contains("is-open");
      if (isOpen) {
        frame.classList.remove("is-open");
        frame.classList.add("is-closed");
        frame.blur();
      } else {
        turnFrames.forEach((f) => {
          if (f !== frame) {
            f.classList.remove("is-open");
            f.classList.remove("is-closed");
          }
        });
        frame.classList.remove("is-closed");
        frame.classList.add("is-open");
      }
    });

    frame.addEventListener("mouseleave", () => {
      frame.classList.remove("is-closed");
    });

    frame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        frame.click();
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".turn-grid .frame")) {
      turnFrames.forEach((f) => {
        f.classList.remove("is-open");
        f.classList.remove("is-closed");
      });
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      turnFrames.forEach((f) => {
        f.classList.remove("is-open");
        f.classList.remove("is-closed");
        f.blur();
      });
    }
  });
}
