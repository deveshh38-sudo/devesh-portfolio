/* =========================================================
   DEVESH GAUTAM — PORTFOLIO INTERACTION
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* =======================================================
     ELEMENTS
  ======================================================= */

  const cursor = document.querySelector(".cursor");
  const cursorLabel = document.querySelector(".cursor-label");

  const videos = document.querySelectorAll(".project-video");
  const soundButtons = document.querySelectorAll(".sound-button");

  const reveals = document.querySelectorAll(".reveal");
  const magneticElements = document.querySelectorAll(".magnetic");

  const nav = document.querySelector(".nav");


  /* =======================================================
     CUSTOM CURSOR
  ======================================================= */

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  let cursorX = mouseX;
  let cursorY = mouseY;

  let cursorVisible = false;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (cursor) {
      cursorVisible = true;
      cursor.style.opacity = "1";
    }
  });

  document.addEventListener("mouseleave", () => {
    cursorVisible = false;

    if (cursor) {
      cursor.style.opacity = "0";
    }
  });

  document.addEventListener("mouseenter", () => {
    cursorVisible = true;

    if (cursor) {
      cursor.style.opacity = "1";
    }
  });


  function animateCursor() {

    cursorX += (mouseX - cursorX) * 0.13;
    cursorY += (mouseY - cursorY) * 0.13;

    if (cursor) {
      cursor.style.transform =
        `translate3d(${cursorX}px, ${cursorY}px, 0)`;

      cursor.style.opacity = cursorVisible ? "1" : "0";
    }

    requestAnimationFrame(animateCursor);
  }

  animateCursor();


  /* =======================================================
     CURSOR STATES
  ======================================================= */

  const cursorTargets = document.querySelectorAll(
    "[data-cursor], a, button"
  );

  function setCursorState(state, label = "") {

    if (!cursor) return;

    cursor.classList.remove(
      "view",
      "play",
      "investigate",
      "email",
      "contact",
      "sound",
      "close"
    );

    if (state) {
      cursor.classList.add(state);
    }

    if (cursorLabel) {
      cursorLabel.textContent = label;
    }
  }


  cursorTargets.forEach((element) => {

    element.addEventListener("mouseenter", () => {

      let state = element.dataset.cursor || "VIEW";

      state = state.toLowerCase();

      let label = element.dataset.cursor || "VIEW";

      setCursorState(state, label);

    });


    element.addEventListener("mouseleave", () => {
      setCursorState("view", "");
    });

  });


  /* =======================================================
     PROJECT MEDIA CURSOR
  ======================================================= */

  document
    .querySelectorAll(".project-media, .vertical-card")
    .forEach((element) => {

      element.addEventListener("mouseenter", () => {
        setCursorState("play", "PLAY");
      });


      element.addEventListener("mouseleave", () => {
        setCursorState("view", "");
      });

    });


  /* =======================================================
     MAGNETIC INTERACTION
  ======================================================= */

  magneticElements.forEach((element) => {

    element.addEventListener("mousemove", (e) => {

      const rect = element.getBoundingClientRect();

      const x =
        e.clientX -
        (rect.left + rect.width / 2);

      const y =
        e.clientY -
        (rect.top + rect.height / 2);

      const strength = 0.22;

      element.style.transform =
        `translate3d(${x * strength}px, ${y * strength}px, 0)`;

    });


    element.addEventListener("mouseleave", () => {

      element.style.transform =
        "translate3d(0, 0, 0)";

    });

  });


  /* =======================================================
     VIDEO SOUND SYSTEM
  ======================================================= */

  function updateSoundButton(button, video) {

    const isMuted = video.muted;

    button.classList.toggle("is-muted", isMuted);

    button.setAttribute(
      "aria-label",
      isMuted
        ? "Unmute video"
        : "Mute video"
    );

  }


  function muteAllVideos(exceptVideo = null) {

    videos.forEach((video) => {

      if (video !== exceptVideo) {

        video.muted = true;

        const button =
          video
            .closest(".video-wrap, .vertical-media")
            ?.querySelector(".sound-button");

        if (button) {
          updateSoundButton(button, video);
        }

      }

    });

  }


  soundButtons.forEach((button) => {

    const wrapper =
      button.closest(".video-wrap, .vertical-media");

    const video =
      wrapper?.querySelector(".project-video");

    if (!video) return;


    video.muted = true;

    updateSoundButton(button, video);


    button.addEventListener("click", (event) => {

      event.preventDefault();
      event.stopPropagation();

      if (video.muted) {

        muteAllVideos(video);

        video.muted = false;

        video.volume = 1;

      } else {

        video.muted = true;

      }

      updateSoundButton(button, video);

    });

  });


  /* =======================================================
     CLICK VIDEO TO RESTART FROM BEGINNING
  ======================================================= */

  videos.forEach((video) => {

    video.addEventListener("click", (event) => {

      if (
        event.target.closest(".sound-button")
      ) {
        return;
      }

      video.currentTime = 0;

      video.play().catch(() => {});

    });

  });


  /* =======================================================
     LAZY LOAD & SMART VIEWPORT PLAYBACK
  ======================================================= */

  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;

        if (entry.isIntersecting) {
          if (!video.src && video.dataset.src) {
            video.src = video.dataset.src;
            video.load();
          }

          video.play().catch(() => {});
        } else {
          if (!video.paused) {
            video.pause();
          }
        }
      });
    },
    {
      rootMargin: "250px 0px 250px 0px",
      threshold: 0.1
    }
  );

  videos.forEach((video) => {
    videoObserver.observe(video);
  });


  /* =======================================================
     REVEAL ON SCROLL
  ======================================================= */

  const revealObserver =
    new IntersectionObserver(
      (entries) => {

        entries.forEach((entry) => {

          if (entry.isIntersecting) {

            entry.target.classList.add("visible");

            revealObserver.unobserve(entry.target);

          }

        });

      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -8% 0px"
      }
    );


  reveals.forEach((element) => {
    revealObserver.observe(element);
  });


  /* =======================================================
     NAVIGATION HIDE / SHOW
  ======================================================= */

  let lastScrollY = window.scrollY;
  let navTicking = false;

  function updateNav() {

    const currentScrollY = window.scrollY;

    if (!nav) return;

    if (currentScrollY <= 20) {

      nav.classList.remove("nav-hidden");

    } else if (currentScrollY > lastScrollY + 8) {

      nav.classList.add("nav-hidden");

    } else if (currentScrollY < lastScrollY - 8) {

      nav.classList.remove("nav-hidden");

    }

    lastScrollY = currentScrollY;
    navTicking = false;

  }


  window.addEventListener(
    "scroll",
    () => {

      if (!navTicking) {

        requestAnimationFrame(updateNav);

        navTicking = true;

      }

    },
    { passive: true }
  );


  /* =======================================================
     SMOOTH ANCHOR SCROLL
  ======================================================= */

  document
    .querySelectorAll('a[href^="#"]')
    .forEach((link) => {

      link.addEventListener("click", (event) => {

        const targetId =
          link.getAttribute("href");

        if (!targetId || targetId === "#") {
          return;
        }

        const target =
          document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

      });

    });


  /* =======================================================
     MOUSE PARALLAX
  ======================================================= */

  const parallaxItems = [
    ...document.querySelectorAll(".bg-word"),
    ...document.querySelectorAll(".bg-orb"),
    ...document.querySelectorAll(".bg-line"),
    ...document.querySelectorAll(".hero-glass")
  ];

  let parallaxMouseX = 0;
  let parallaxMouseY = 0;

  let currentParallaxX = 0;
  let currentParallaxY = 0;


  window.addEventListener("mousemove", (e) => {

    parallaxMouseX =
      (e.clientX / window.innerWidth - 0.5);

    parallaxMouseY =
      (e.clientY / window.innerHeight - 0.5);

  });


  function animateParallax() {

    currentParallaxX +=
      (parallaxMouseX - currentParallaxX) * 0.035;

    currentParallaxY +=
      (parallaxMouseY - currentParallaxY) * 0.035;


    parallaxItems.forEach((element) => {

      let strength = 12;

      if (
        element.classList.contains("bg-word")
      ) {
        strength = 20;
      }

      if (
        element.classList.contains("bg-orb")
      ) {
        strength = 28;
      }

      if (
        element.classList.contains("hero-glass")
      ) {
        strength = 7;
      }

      element.style.setProperty(
        "--parallax-x",
        `${currentParallaxX * strength}px`
      );

      element.style.setProperty(
        "--parallax-y",
        `${currentParallaxY * strength}px`
      );

    });


    requestAnimationFrame(animateParallax);

  }

  animateParallax();


  /* =======================================================
     VIDEO HOVER DEPTH
  ======================================================= */

  document
    .querySelectorAll(".video-wrap, .vertical-media")
    .forEach((media) => {

      const video =
        media.querySelector(".project-video");

      if (!video) return;


      media.addEventListener("mousemove", (e) => {

        const rect =
          media.getBoundingClientRect();

        const x =
          (e.clientX - rect.left) /
          rect.width -
          0.5;

        const y =
          (e.clientY - rect.top) /
          rect.height -
          0.5;

        const moveX = x * 6;
        const moveY = y * 6;

        video.style.transform =
          `scale(1.025) translate3d(${moveX}px, ${moveY}px, 0)`;

      });


      media.addEventListener("mouseleave", () => {

        video.style.transform =
          "scale(1) translate3d(0, 0, 0)";

      });

    });


  /* =======================================================
     SHOWREEL MODAL
  ======================================================= */

  const showreelModal =
    document.querySelector("#showreelModal");

  const modalClose =
    document.querySelector("#modalClose");

  const showreelVideo =
    document.querySelector("#showreelVideo");

  const showreelTrigger =
    document.querySelector("[data-showreel]");


  function openShowreel() {

    if (!showreelModal) return;

    showreelModal.classList.add("active");

    showreelModal.setAttribute(
      "aria-hidden",
      "false"
    );

    document.body.style.overflow = "hidden";

    if (showreelVideo) {
      showreelVideo.currentTime = 0;
      showreelVideo.play().catch(() => {});
    }

  }


  function closeShowreel() {

    if (!showreelModal) return;

    showreelModal.classList.remove("active");

    showreelModal.setAttribute(
      "aria-hidden",
      "true"
    );

    document.body.style.overflow = "";

    if (showreelVideo) {
      showreelVideo.pause();
    }

  }


  if (showreelTrigger) {

    showreelTrigger.addEventListener(
      "click",
      openShowreel
    );

  }


  if (modalClose) {

    modalClose.addEventListener(
      "click",
      closeShowreel
    );

  }


  if (showreelModal) {

    showreelModal
      .querySelector(".modal-backdrop")
      ?.addEventListener(
        "click",
        closeShowreel
      );

  }


  document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
      closeShowreel();
    }

  });


  /* =======================================================
     REDUCED MOTION ACCESSIBILITY
  ======================================================= */

  const prefersReducedMotion =
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

  if (prefersReducedMotion.matches) {

    document.documentElement.classList.add(
      "reduced-motion"
    );

  }


  /* =======================================================
     INITIAL STATE
  ======================================================= */

  if (cursor) {
    cursor.style.opacity = "0";
  }


});