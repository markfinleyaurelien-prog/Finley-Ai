// FINLEY AI - script.js
// Kòd sa a konekte sit la ak backend Finley AI.
// Apre ou deplwaye backend la, ranplase URL anba a ak URL backend pa ou.

const API_URL = "https://YOUR-BACKEND-HOST/api/chat";

const micButton = document.getElementById("micButton");
const stopButton = document.getElementById("stopButton");
const statusText = document.getElementById("status");
const micStatus = document.getElementById("micStatus");
const userText = document.getElementById("userText");
const aiText = document.getElementById("aiText");

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let isListening = false;

function setStatus(message) {
  if (statusText) statusText.textContent = message;
  if (micStatus) micStatus.textContent = message;
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    setStatus("Navigatè sa a pa sipòte vwa.");
    return;
  }

  window.speechSynthesis.cancel();

  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "fr-FR";
  voice.rate = 1;
  voice.pitch = 1;

  voice.onstart = () => setStatus("Finley AI ap pale...");
  voice.onend = () => setStatus("Finley AI pare.");

  window.speechSynthesis.speak(voice);
}

async function askFinley(question) {
  setStatus("Finley AI ap reflechi...");
  if (aiText) aiText.textContent = "";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: question })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || `HTTP ${response.status}`);
    }

    if (typeof data.reply !== "string" || !data.reply.trim()) {
      throw new Error("Backend la pa voye repons.");
    }

    if (aiText) aiText.textContent = data.reply;
    speak(data.reply);
  } catch (error) {
    console.error("Finley AI error:", error);

    if (aiText) {
      aiText.textContent =
        "Mwen pa kapab konekte ak Finley AI kounye a. Verifye URL backend la epi eseye ankò.";
    }

    setStatus("Erè koneksyon ak backend.");
  }
}

function startListening() {
  if (!SpeechRecognition) {
    setStatus("Mikwo a pa sipòte nan navigatè sa a. Eseye Chrome.");
    return;
  }

  if (isListening) return;

  recognition = new SpeechRecognition();
  recognition.lang = "fr-FR";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    isListening = true;
    setStatus("M ap koute w...");
  };

  recognition.onresult = async (event) => {
    const question = event.results?.[0]?.[0]?.transcript?.trim();
    if (!question) return;

    if (userText) userText.textContent = question;
    await askFinley(question);
  };

  recognition.onerror = (event) => {
    console.error("Speech recognition error:", event.error);
    setStatus("Mwen pa t byen tande w. Eseye ankò.");
  };

  recognition.onend = () => {
    isListening = false;
    if (!window.speechSynthesis?.speaking) {
      setStatus("Finley AI pare.");
    }
  };

  recognition.start();
}

function stopFinley() {
  if (recognition && isListening) recognition.stop();
  isListening = false;

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  setStatus("Finley AI kanpe.");
}

micButton?.addEventListener("click", startListening);
stopButton?.addEventListener("click", stopFinley);

setStatus("Finley AI pare.");
