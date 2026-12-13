// Small sound effects are synthesized with Web Audio, so the game needs no
// downloaded audio files. Browsers activate audio after a player's click.
let audioContext = null;
let soundEnabled = true;

function initializeAudio() {
    if (!soundEnabled) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioContext) audioContext = new AudioContextClass();
    if (audioContext.state === "suspended") audioContext.resume();
}

function playTone(frequency, duration, waveform = "sine", delay = 0, volume = 0.08) {
    if (!soundEnabled) return;
    initializeAudio();
    if (!audioContext) return;

    const startTime = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, startTime);
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
}

function playEatSound() {
    playTone(660, 0.1, "sine", 0, 0.06);
    playTone(880, 0.13, "sine", 0.08, 0.05);
}

function playLevelSound() {
    playTone(523, 0.16, "triangle", 0, 0.06);
    playTone(659, 0.16, "triangle", 0.12, 0.06);
    playTone(784, 0.22, "triangle", 0.24, 0.06);
}

function playCollisionSound() {
    playTone(220, 0.22, "sawtooth", 0, 0.07);
    playTone(145, 0.3, "triangle", 0.16, 0.06);
}

function playWinSound() {
    playTone(523, 0.42, "triangle", 0, 0.06);
    playTone(659, 0.42, "triangle", 0.04, 0.05);
    playTone(784, 0.5, "triangle", 0.08, 0.05);
}

function toggleSound() {
    soundEnabled = !soundEnabled;
    soundButton.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
    soundButton.setAttribute("aria-pressed", String(soundEnabled));

    // The click that turns sound on also gives the browser permission to play it.
    if (soundEnabled) playTone(660, 0.12, "sine", 0, 0.05);
}
