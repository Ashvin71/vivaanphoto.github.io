const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".main-nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

const contactForm = document.querySelector(".contact-form");

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const subject = encodeURIComponent("Wedding inquiry for Vivaan Photo");
    const body = encodeURIComponent(
      `Name: ${data.get("name") || ""}\nEmail: ${data.get("email") || ""}\nPhone: ${data.get("phone") || ""}\nWedding Date: ${data.get("date") || ""}\nWedding Location: ${data.get("location") || ""}\n\nMessage:\n${data.get("message") || ""}`
    );
    const note = contactForm.querySelector(".form-note");
    if (note) note.textContent = "Opening your email app with the message ready.";
    window.location.href = `mailto:vivaanphoto@yahoo.com?subject=${subject}&body=${body}`;
  });
}

let currentSlide = 0;
const slides = document.querySelectorAll(".hero-slider .slide");

function changeSlide() {
  if (!slides.length) return;
  slides[currentSlide].classList.remove("active");
  currentSlide = (currentSlide + 1) % slides.length;
  slides[currentSlide].classList.add("active");
}

if (slides.length > 1) {
  setInterval(changeSlide, 4000);
}

const serviceSlides = document.querySelectorAll(".service-slider .service-slide");
let serviceSlideIndex = 0;

function changeServiceSlide() {
  if (!serviceSlides.length) return;
  serviceSlides[serviceSlideIndex].classList.remove("active");
  serviceSlideIndex = (serviceSlideIndex + 1) % serviceSlides.length;
  serviceSlides[serviceSlideIndex].classList.add("active");
}

if (serviceSlides.length > 1) {
  setInterval(changeServiceSlide, 3500);
}

const photoServiceItems = document.querySelectorAll(".photo-service-item[data-service]");
const stickyServiceImages = document.querySelectorAll(".sticky-service-image[data-service-image]");

function setActivePhotoService(serviceName) {
  photoServiceItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.service === serviceName);
  });

  stickyServiceImages.forEach((image) => {
    image.classList.toggle("active", image.dataset.serviceImage === serviceName);
  });
}

if (photoServiceItems.length && stickyServiceImages.length) {
  if ("IntersectionObserver" in window) {
    const serviceObserver = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry) {
          setActivePhotoService(visibleEntry.target.dataset.service);
        }
      },
      {
        root: null,
        rootMargin: "-32% 0px -42% 0px",
        threshold: [0.2, 0.45, 0.7],
      }
    );

    photoServiceItems.forEach((item) => serviceObserver.observe(item));
  } else {
    window.addEventListener("scroll", () => {
      let closestItem = photoServiceItems[0];
      let closestDistance = Number.POSITIVE_INFINITY;

      photoServiceItems.forEach((item) => {
        const distance = Math.abs(item.getBoundingClientRect().top - window.innerHeight * 0.35);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestItem = item;
        }
      });

      setActivePhotoService(closestItem.dataset.service);
    }, { passive: true });
  }
}

const albumSlider = document.querySelector(".album-slider");
const albumSlides = document.querySelectorAll(".album-slide");
const albumToggle = document.querySelector(".album-toggle");
let albumSlideIndex = 0;
let albumPlaying = true;
let albumTimer;

function showAlbumSlide(index) {
  if (!albumSlides.length) return;
  albumSlides[albumSlideIndex].classList.remove("active");
  albumSlideIndex = (index + albumSlides.length) % albumSlides.length;
  albumSlides[albumSlideIndex].classList.add("active");
}

function startAlbumSlider() {
  if (!albumSlides.length) return;
  stopAlbumSlider();
  albumTimer = setInterval(() => showAlbumSlide(albumSlideIndex + 1), 3500);
}

function stopAlbumSlider() {
  clearInterval(albumTimer);
}

if (albumSlider && albumSlides.length > 1) {
  startAlbumSlider();
}

if (albumToggle) {
  albumToggle.addEventListener("click", () => {
    albumPlaying = !albumPlaying;
    albumToggle.textContent = albumPlaying ? "Pause" : "Play";
    albumPlaying ? startAlbumSlider() : stopAlbumSlider();
  });
}

const siteMusic = document.querySelector(".site-music");
const siteMusicToggle = document.querySelector(".site-music-toggle");

if (siteMusic && siteMusicToggle) {
  const musicTracks = ["music1.mp3", "music2.mp3", "music3.mp3"];
  const originalAudioPath = siteMusic.getAttribute("src") || "assets/music.mp3";
  const audioBasePath = originalAudioPath.slice(0, originalAudioPath.lastIndexOf("/") + 1);
  let sessionTrack = sessionStorage.getItem("vivaanMusicTrack");

  if (!sessionTrack) {
    const rotationIndex = Number(localStorage.getItem("vivaanMusicRotation") || "0");
    sessionTrack = musicTracks[rotationIndex % musicTracks.length];
    localStorage.setItem("vivaanMusicRotation", String(rotationIndex + 1));
    sessionStorage.setItem("vivaanMusicTrack", sessionTrack);
    sessionStorage.removeItem("vivaanMusicEnded");
    sessionStorage.removeItem("vivaanMusicTime");
  }

  let sessionEnded = sessionStorage.getItem("vivaanMusicEnded") === "true";
  const savedMusicTime = Number(sessionStorage.getItem("vivaanMusicTime") || "0");

  siteMusic.src = `${audioBasePath}${sessionTrack}`;
  siteMusic.loop = false;
  siteMusic.preload = "auto";
  siteMusic.volume = 0.23;

  const musicControl = document.createElement("div");
  musicControl.className = "site-music-control";
  musicControl.setAttribute("aria-label", "Music controls");
  musicControl.innerHTML = `
    <button class="music-play" type="button">Play</button>
    <button class="music-pause" type="button">Pause</button>
    <button class="music-mute" type="button" aria-pressed="false">Mute</button>
  `;
  siteMusicToggle.replaceWith(musicControl);

  const playButton = musicControl.querySelector(".music-play");
  const pauseButton = musicControl.querySelector(".music-pause");
  const muteButton = musicControl.querySelector(".music-mute");
  let musicEnded = false;

  function updateMusicControl(state) {
    musicControl.dataset.state = state;
    playButton.disabled = state === "playing";
    pauseButton.disabled = state !== "playing";
    muteButton.setAttribute("aria-pressed", String(siteMusic.muted));
    muteButton.textContent = siteMusic.muted ? "Unmute" : "Mute";
  }

  async function playMusic() {
    if (sessionEnded || musicEnded) {
      siteMusic.currentTime = 0;
      sessionStorage.removeItem("vivaanMusicTime");
    }

    musicEnded = false;
    sessionEnded = false;
    sessionStorage.setItem("vivaanMusicEnded", "false");
    siteMusic.muted = false;
    localStorage.setItem("vivaanMusicPreference", "play");

    try {
      await siteMusic.play();
      updateMusicControl("playing");
    } catch (error) {
      updateMusicControl("paused");
    }
  }

  function pauseMusic() {
    localStorage.setItem("vivaanMusicPreference", "paused");
    sessionStorage.setItem("vivaanMusicTime", String(siteMusic.currentTime || 0));
    siteMusic.pause();
    updateMusicControl("paused");
  }

  function toggleMute() {
    siteMusic.muted = !siteMusic.muted;
    localStorage.setItem("vivaanMusicPreference", siteMusic.muted ? "muted" : "play");
    updateMusicControl(siteMusic.paused ? "paused" : "playing");
  }

  playButton.addEventListener("click", playMusic);
  pauseButton.addEventListener("click", pauseMusic);
  muteButton.addEventListener("click", toggleMute);

  siteMusic.addEventListener("loadedmetadata", () => {
    if (!sessionEnded && savedMusicTime > 0 && savedMusicTime < siteMusic.duration) {
      siteMusic.currentTime = savedMusicTime;
    }
  });

  siteMusic.addEventListener("timeupdate", () => {
    if (!musicEnded && !sessionEnded) {
      sessionStorage.setItem("vivaanMusicTime", String(siteMusic.currentTime || 0));
    }
  });

  siteMusic.addEventListener("ended", () => {
    musicEnded = true;
    sessionEnded = true;
    sessionStorage.setItem("vivaanMusicEnded", "true");
    sessionStorage.removeItem("vivaanMusicTime");
    updateMusicControl("ended");
  });

  const musicPreference = localStorage.getItem("vivaanMusicPreference") || "play";

  if (musicPreference === "muted") {
    siteMusic.muted = true;
    updateMusicControl("paused");
  } else if (musicPreference === "paused") {
    updateMusicControl("paused");
  } else if (!sessionEnded && !musicEnded) {
    playMusic();
  } else {
    updateMusicControl("ended");
  }
}

