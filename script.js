/* ============================================
   Wavelength Music Player — Script
   ============================================ */

// ---------- Song data ----------
// Replace "src" with your own mp3 paths, or drop files into /songs
// using these exact names (see songs/README.txt).
const songs = [
  {
    title: "Humnava Mere",
    artist: "Jubin Nautiyal",
    src: "songs/song1.mp3",
    cover: "images/images.jpg",
    fallbackDuration: "3:24"
  },
  {
    title: "Saiyaara",
    artist: "Mohit Chauhan",
    src: "songs/song2.mp3",
    cover: "images/images1.jpg",
    fallbackDuration: "2:58"
  },
  {
    title: "Agar Tum Sath Ho",
    artist: "Arjit Singh & Aika Yagnik",
    src: "songs/song3.mp3",
     cover: "images/images2.jpg",
    fallbackDuration: "4:02"
  },
  {
    title: "Ishq Sacha Wohi",
    artist: "Arjit Singh",
    src: "songs/song4.mp3",
     cover: "images/images3.jpg",
    fallbackDuration: "3:41"
  },
  {
    title: "Taaron Ke Shehar Mein",
    artist: "Jubin Nautiyal,Neha Kakkar",
    src: "songs/song5.mp3",
    cover: "images/images4.jpg",
    fallbackDuration: "3:50"
  },
  {
    title: "Tera Yaar Hun Mein",
    artist: "Arjit Singh",
    src: "songs/song6.mp3",
    cover: "images/image5.jpg",
    fallbackDuration: "4:24"
  },
  {
    title: "Tere Hi Sapne Andheron Mei",
    artist: "Vicky Singh",
    src: "songs/song7.mp3",
    cover: "images/images7.jpg",
    fallbackDuration: "2:28"
  },
  {
    title: "Tere Vaaste",
    artist: "Shadab,Varun Jain",
    src: "songs/song8.mp3",
    cover: "images/images8.jpg",
    fallbackDuration: "3:09"
  },
    {
    title: "Vaaste",
    artist: "Dhvani Bhanushali",
    src: "songs/song9.mp3",
    cover: "images/images6.jpg",
    fallbackDuration: "3:16"
  },
  {
    title: "Rafta Rafta",
    artist: "Atif Aslam",
    src: "songs/song10.mp3",
    cover: "images/images3.jpg",
    fallbackDuration: "3:23"
  }
];

// ---------- DOM references ----------
const audio          = document.getElementById("audio");
const cover          = document.getElementById("cover");
const disc           = document.getElementById("disc");
const equalizer      = document.getElementById("equalizer");
const songTitle      = document.getElementById("songTitle");
const songArtist     = document.getElementById("songArtist");
const progressBar    = document.getElementById("progressBar");
const currentTimeEl  = document.getElementById("currentTime");
const durationTimeEl = document.getElementById("durationTime");

const playBtn     = document.getElementById("playBtn");
const playIcon    = document.getElementById("playIcon");
const prevBtn     = document.getElementById("prevBtn");
const nextBtn     = document.getElementById("nextBtn");
const shuffleBtn  = document.getElementById("shuffleBtn");
const repeatBtn   = document.getElementById("repeatBtn");

const favBtn      = document.getElementById("favBtn");
const muteBtn     = document.getElementById("muteBtn");
const volIcon     = document.getElementById("volIcon");
const volumeSlider= document.getElementById("volumeSlider");
const downloadBtn = document.getElementById("downloadBtn");

const playlistEl    = document.getElementById("playlist");
const playlistCount = document.getElementById("playlistCount");

const themeToggle = document.getElementById("themeToggle");
const themeIcon   = document.getElementById("themeIcon");
const toast       = document.getElementById("toast");

// ---------- State ----------
let currentIndex   = Number(localStorage.getItem("wl_lastSong")) || 0;
let isPlaying      = false;
let isShuffle      = false;
let isRepeat       = false; // repeat current song
let favorites      = JSON.parse(localStorage.getItem("wl_favorites") || "[]");
let lastVolume     = Number(localStorage.getItem("wl_volume")) || 0.8;

// ============================================
// Init
// ============================================
function init(){
  // Theme
  const savedTheme = localStorage.getItem("wl_theme") || "dark";
  applyTheme(savedTheme);

  // Volume
  audio.volume = lastVolume;
  volumeSlider.value = lastVolume;
  updateVolumeIcon();

  renderPlaylist();
  loadSong(currentIndex, { autoplay: false });

  attachEvents();
}

// ============================================
// Load / play / pause
// ============================================
function loadSong(index, { autoplay = true } = {}){
  const song = songs[index];
  currentIndex = index;

  audio.src = song.src;
  cover.src = song.cover;
  songTitle.textContent = song.title;
  songArtist.textContent = song.artist;
  durationTimeEl.textContent = song.fallbackDuration;
  progressBar.value = 0;

  updateFavoriteIcon();
  highlightPlaylistItem();
  localStorage.setItem("wl_lastSong", index);

  if (autoplay){
    playSong();
    showToast(`Now playing: ${song.title}`);
  }
}

function playSong(){
  audio.play().catch(() => {
    // Autoplay/blocked or file missing — UI still reflects "playing" intent
  });
  isPlaying = true;
  playIcon.classList.remove("fa-play");
  playIcon.classList.add("fa-pause");
  disc.classList.add("spinning");
  equalizer.classList.add("active");
}

function pauseSong(){
  audio.pause();
  isPlaying = false;
  playIcon.classList.remove("fa-pause");
  playIcon.classList.add("fa-play");
  disc.classList.remove("spinning");
  equalizer.classList.remove("active");
}

function togglePlay(){
  isPlaying ? pauseSong() : playSong();
}

// ============================================
// Next / Previous / Shuffle / Repeat
// ============================================
function nextSong(){
  let nextIndex;
  if (isShuffle){
    do {
      nextIndex = Math.floor(Math.random() * songs.length);
    } while (nextIndex === currentIndex && songs.length > 1);
  } else {
    nextIndex = (currentIndex + 1) % songs.length;
  }
  loadSong(nextIndex);
}

function prevSong(){
  const prevIndex = (currentIndex - 1 + songs.length) % songs.length;
  loadSong(prevIndex);
}

function toggleShuffle(){
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("active-toggle", isShuffle);
  showToast(isShuffle ? "Shuffle on" : "Shuffle off");
}

function toggleRepeat(){
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle("active-toggle", isRepeat);
  showToast(isRepeat ? "Repeat one: on" : "Repeat one: off");
}

// ============================================
// Progress bar
// ============================================
function updateProgress(){
  if (!audio.duration) return;
  const percent = (audio.currentTime / audio.duration) * 100;
  progressBar.value = percent;
  currentTimeEl.textContent = formatTime(audio.currentTime);
}

function setProgress(){
  if (!audio.duration) return;
  audio.currentTime = (progressBar.value / 100) * audio.duration;
}

function updateDuration(){
  if (audio.duration && !isNaN(audio.duration)){
    durationTimeEl.textContent = formatTime(audio.duration);
  }
}

function formatTime(seconds){
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// ============================================
// Volume / Mute
// ============================================
function setVolume(){
  audio.volume = volumeSlider.value;
  lastVolume = Number(volumeSlider.value);
  localStorage.setItem("wl_volume", lastVolume);
  updateVolumeIcon();
}

function toggleMute(){
  audio.muted = !audio.muted;
  updateVolumeIcon();
}

function updateVolumeIcon(){
  volIcon.className = "fa-solid";
  if (audio.muted || audio.volume === 0){
    volIcon.classList.add("fa-volume-xmark");
  } else if (audio.volume < 0.5){
    volIcon.classList.add("fa-volume-low");
  } else {
    volIcon.classList.add("fa-volume-high");
  }
}

// ============================================
// Favorites
// ============================================
function toggleFavorite(index = currentIndex){
  const pos = favorites.indexOf(index);
  if (pos > -1){
    favorites.splice(pos, 1);
  } else {
    favorites.push(index);
  }
  localStorage.setItem("wl_favorites", JSON.stringify(favorites));
  updateFavoriteIcon();
  renderPlaylist();
}

function updateFavoriteIcon(){
  const isFav = favorites.includes(currentIndex);
  favBtn.classList.toggle("favorited", isFav);
  favBtn.querySelector("i").className = isFav ? "fa-solid fa-heart" : "fa-regular fa-heart";
}

// ============================================
// Download
// ============================================
function setupDownload(){
  const song = songs[currentIndex];
  downloadBtn.href = song.src;
  downloadBtn.setAttribute("download", `${song.title}.mp3`);
}

// ============================================
// Playlist rendering
// ============================================
function renderPlaylist(){
  playlistEl.innerHTML = "";
  playlistCount.textContent = `${songs.length} songs`;

  songs.forEach((song, index) => {
    const li = document.createElement("li");
    li.className = "playlist-item" + (index === currentIndex ? " playing" : "");

    const isFav = favorites.includes(index);

    li.innerHTML = `
      <img src="${song.cover}" alt="${song.title} cover">
      <div class="meta">
        <h4>${song.title}</h4>
        <p>${song.artist}</p>
      </div>
      <div class="item-right">
        <span>${song.fallbackDuration}</span>
        <button class="heart ${isFav ? "favorited" : ""}" data-index="${index}" title="Favorite">
          <i class="${isFav ? "fa-solid" : "fa-regular"} fa-heart"></i>
        </button>
      </div>
    `;

    li.addEventListener("click", (e) => {
      if (e.target.closest(".heart")) return; // heart click handled separately
      loadSong(index);
    });

    li.querySelector(".heart").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(index);
    });

    playlistEl.appendChild(li);
  });
}

function highlightPlaylistItem(){
  document.querySelectorAll(".playlist-item").forEach((item, i) => {
    item.classList.toggle("playing", i === currentIndex);
  });
}

// ============================================
// Theme
// ============================================
function applyTheme(theme){
  document.body.classList.toggle("light", theme === "light");
  themeIcon.className = theme === "light" ? "fa-solid fa-sun" : "fa-solid fa-moon";
  localStorage.setItem("wl_theme", theme);
}

function toggleTheme(){
  const isLight = document.body.classList.contains("light");
  applyTheme(isLight ? "dark" : "light");
}

// ============================================
// Toast notifications
// ============================================
let toastTimer = null;
function showToast(message){
  toast.innerHTML = `<i class="fa-solid fa-music"></i> ${message}`;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

// ============================================
// Event listeners
// ============================================
function attachEvents(){
  playBtn.addEventListener("click", togglePlay);
  nextBtn.addEventListener("click", () => nextSong());
  prevBtn.addEventListener("click", () => prevSong());
  shuffleBtn.addEventListener("click", toggleShuffle);
  repeatBtn.addEventListener("click", toggleRepeat);
  favBtn.addEventListener("click", () => toggleFavorite());
  muteBtn.addEventListener("click", toggleMute);
  volumeSlider.addEventListener("input", setVolume);
  themeToggle.addEventListener("click", toggleTheme);

  progressBar.addEventListener("input", setProgress);

  audio.addEventListener("timeupdate", updateProgress);
  audio.addEventListener("loadedmetadata", () => {
    updateDuration();
    setupDownload();
  });
  audio.addEventListener("ended", () => {
    if (isRepeat){
      audio.currentTime = 0;
      playSong();
    } else {
      nextSong();
    }
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    // Ignore when typing in an input/slider is focused via tab, still fine for range inputs
    if (e.code === "Space"){
      e.preventDefault();
      togglePlay();
    } else if (e.code === "ArrowRight"){
      nextSong();
    } else if (e.code === "ArrowLeft"){
      prevSong();
    }
  });
}

// ============================================
// Start
// ============================================
init();