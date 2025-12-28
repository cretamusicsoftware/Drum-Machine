// Create AudioContext
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

// Drum samples
const sounds = {
  kick: "kick.wav",
  snare: "snare.wav",
  hihat: "hihat.wav",
  clap: "   clap.wav",
};

// Store decoded AudioBuffers
const buffers = {};

// Sequencer settings
const BPM = 120;
const STEPS = 16;
let currentStep = 0;
let isPlaying = false;
let intervalId = null;

// Load all drum samples
async function loadSounds() {
  for (let key in sounds) {
    const response = await fetch(sounds[key]);
    const arrayBuffer = await response.arrayBuffer();
    buffers[key] = await audioContext.decodeAudioData(arrayBuffer);
  }
}

// Play a sound immediately
function playSound(buffer) {
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.connect(audioContext.destination);
  source.start();
}

// Create step grid
document.querySelectorAll(".row").forEach((row) => {
  const stepsContainer = row.querySelector(".steps");

  for (let i = 0; i < STEPS; i++) {
    const step = document.createElement("div");
    step.classList.add("step");

    // Toggle step on click
    step.addEventListener("click", () => {
      step.classList.toggle("active");
    });

    stepsContainer.appendChild(step);
  }
});

// Main sequencer loop
function startSequencer() {
  const stepDuration = (60 / BPM / 4) * 1000;

  intervalId = setInterval(() => {
    document.querySelectorAll(".row").forEach((row) => {
      const sound = row.dataset.sound;
      const step = row.querySelectorAll(".step")[currentStep];

      step.classList.add("playing");

      if (step.classList.contains("active")) {
        playSound(buffers[sound]);
      }

      setTimeout(() => step.classList.remove("playing"), stepDuration * 0.9);
    });

    currentStep = (currentStep + 1) % STEPS;
  }, stepDuration);
}

// Play / Stop button
document.getElementById("play").addEventListener("click", async () => {
  if (!isPlaying) {
    await audioContext.resume();
    startSequencer();
    isPlaying = true;
    play.textContent = "⏸ Stop";
  } else {
    clearInterval(intervalId);
    currentStep = 0;
    isPlaying = false;
    play.textContent = "▶ Play";
  }
});

// Load samples on startup
loadSounds();
