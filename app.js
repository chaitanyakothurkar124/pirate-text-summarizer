const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const summarizeBtn = document.getElementById("summarizeBtn");
const clearBtn = document.getElementById("clearBtn");
const summaryLength = document.getElementById("summaryLength");
const statusText = document.getElementById("statusText");
const charCount = document.getElementById("charCount");
const soundToggle = document.getElementById("soundToggle");
const apiBadge = document.getElementById("apiBadge");

let apiReady = false;
let audioContext;

function setStatus(message) {
  statusText.textContent = message;
}

function updateCharCount() {
  const count = inputText.value.length;
  charCount.textContent = `${count.toLocaleString()} chars`;
}

function ensureAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioContext;
}

function playTone({ frequency, type, duration, volume, delay = 0 }) {
  if (!soundToggle.checked) return;
  const ctx = ensureAudioContext();
  const now = ctx.currentTime + delay;

  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.exponentialRampToValueAtTime(volume, now + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function playClickSound() {
  playTone({ frequency: 260, type: "triangle", duration: 0.08, volume: 0.07 });
  playTone({ frequency: 340, type: "triangle", duration: 0.08, volume: 0.06, delay: 0.05 });
}

function playSuccessSound() {
  playTone({ frequency: 294, type: "sine", duration: 0.12, volume: 0.05 });
  playTone({ frequency: 392, type: "sine", duration: 0.15, volume: 0.06, delay: 0.1 });
  playTone({ frequency: 523, type: "sine", duration: 0.18, volume: 0.07, delay: 0.22 });
}

function playErrorSound() {
  playTone({ frequency: 190, type: "sawtooth", duration: 0.12, volume: 0.05 });
  playTone({ frequency: 145, type: "sawtooth", duration: 0.16, volume: 0.05, delay: 0.12 });
}

function typeIntoOutput(text) {
  outputText.value = "";
  let index = 0;

  const timer = setInterval(() => {
    outputText.value += text[index] || "";
    index += 1;

    if (index >= text.length) {
      clearInterval(timer);
    }
  }, 8);
}

async function checkApiHealth() {
  try {
    const response = await fetch("/api/health");
    if (!response.ok) throw new Error("health check failed");

    const data = await response.json();
    apiReady = Boolean(data.apiReady);

    if (apiReady) {
      apiBadge.textContent = `API Ready - ${data.model}`;
      apiBadge.classList.add("api-ready");
      apiBadge.classList.remove("api-offline");
    } else {
      apiBadge.textContent = "API key missing - add OPENAI_API_KEY in .env";
      apiBadge.classList.add("api-offline");
      apiBadge.classList.remove("api-ready");
    }
  } catch (_error) {
    apiReady = false;
    apiBadge.textContent = "Server offline - start Node backend";
    apiBadge.classList.add("api-offline");
    apiBadge.classList.remove("api-ready");
  }
}

async function summarizeWithApi(text, length) {
  const response = await fetch("/api/summarize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, length })
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    const message = payload.error || "Summarization request failed.";
    throw new Error(message);
  }

  const data = await response.json();
  return data.summary || "";
}

summarizeBtn.addEventListener("click", async () => {
  playClickSound();

  const text = inputText.value.trim();
  if (!text) {
    outputText.value = "Ahoy! Paste some text first before we set sail for a summary.";
    setStatus("No text detected.");
    playErrorSound();
    return;
  }

  summarizeBtn.disabled = true;
  setStatus("Charting course with the AI crew...");

  try {
    if (!apiReady) {
      throw new Error("API not ready. Add OPENAI_API_KEY in .env and restart the server.");
    }

    const selectedLength = summaryLength.value;
    const summary = await summarizeWithApi(text, selectedLength);
    typeIntoOutput(summary);
    setStatus("Treasure secured. GPT API summary ready.");
    playSuccessSound();
  } catch (error) {
    outputText.value = "";
    setStatus(`Rough waters: ${error.message}`);
    playErrorSound();
  } finally {
    summarizeBtn.disabled = false;
  }
});

clearBtn.addEventListener("click", () => {
  playClickSound();
  inputText.value = "";
  outputText.value = "";
  updateCharCount();
  setStatus("Deck cleared. Ready for new text.");
  inputText.focus();
});

inputText.addEventListener("input", updateCharCount);

window.addEventListener("load", () => {
  updateCharCount();
  checkApiHealth();
});
