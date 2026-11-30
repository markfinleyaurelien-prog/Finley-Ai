
/* FINLEY AI - JAVASCRIPT */

// Jwenn eleman HTML yo
const micButton = document.getElementById("micButton");
const stopButton = document.getElementById("stopButton");

const statusText = document.getElementById("status");
const micStatus = document.getElementById("micStatus");

const userText = document.getElementById("userText");
const aiText = document.getElementById("aiText");

// Verifye si navigatè a sipòte rekonesans vwa
const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition;
let isListening = false;


// KREYE REKONESANS VWA A

if (SpeechRecognition) {

    recognition = new SpeechRecognition();

    recognition.lang = "fr-FR";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = function () {

        isListening = true;

        statusText.textContent = "M ap koute ou...";
        micStatus.textContent = "Pale kounye a 🎤";

        micButton.style.background = "#ff3344";

    };


    recognition.onresult = function (event) {

        const question =
            event.results[0][0].transcript;

        userText.textContent = question;

        micStatus.textContent = "M ap prepare repons lan...";

        answerQuestion(question);

    };


    recognition.onerror = function (event) {

        statusText.textContent =
            "Gen yon pwoblèm ak mikwo a.";

        micStatus.textContent =
            "Eseye peze mikwo a ankò.";

        console.log("Voice error:", event.error);

    };


    recognition.onend = function () {

        isListening = false;

        micButton.style.background =
            "linear-gradient(135deg, #0077ff, #00cfff)";

    };

} else {

    statusText.textContent =
        "Navigatè sa a pa sipòte rekonesans vwa.";

    micStatus.textContent =
        "Eseye itilize Google Chrome.";

}


// BOUTON MIKWO A

micButton.addEventListener("click", function () {

    if (!recognition) {
        alert("Navigatè sa a pa sipòte mikwo a.");
        return;
    }

    if (isListening) {
        recognition.stop();
    } else {

        window.speechSynthesis.cancel();

        try {
            recognition.start();
        } catch (error) {
            console.log(error);
        }

    }

});


// FONKSYON KI BAY REPONS DEMO

function answerQuestion(question) {

    const text = question.toLowerCase();

    let answer = "";

    if (text.includes("bonjou") ||
        text.includes("salut") ||
        text.includes("hello")) {

        answer =
            "Bonjou! Mwen se Finley AI. Kijan mwen ka ede ou jodi a?";

    } else if (
        text.includes("kijan ou ye") ||
        text.includes("comment ça va")
    ) {

        answer =
            "Mwen byen, mèsi. Mwen la pou m ede ou.";

    } else if (
        text.includes("ki moun ou ye") ||
        text.includes("qui es-tu")
    ) {

        answer =
            "Mwen se Finley AI, asistan vwa pèsonèl ou.";

    } else if (
        text.includes("ki lè") ||
        text.includes("quelle heure")
    ) {

        answer =
            "Ou ka verifye lè a sou telefòn ou.";

    } else {

        answer =
            "Mwen tande kesyon ou. Pou kounye a, mwen nan mòd demonstrasyon. Nou pral konekte mwen ak yon vrè entèlijans atifisyèl pou m ka reponn plis kesyon.";

    }

    aiText.textContent = answer;

    speak(answer);

}


// FONKSYON KI FÈ FINLEY AI PALE

function speak(message) {

    window.speechSynthesis.cancel();

    const speech =
        new SpeechSynthesisUtterance(message);

    speech.lang = "fr-FR";
    speech.rate = 0.9;
    speech.pitch = 1;

    speech.onstart = function () {

        statusText.textContent =
            "Finley AI ap pale...";

        micStatus.textContent =
            "M ap reponn ou 🔊";

    };

    speech.onend = function () {

        statusText.textContent =
            "Mwen pare pou m koute ou ankò.";

        micStatus.textContent =
            "Peze mikwo a pou pale";

    };

    window.speechSynthesis.speak(speech);

}


// BOUTON POU SISPANN PALE

stopButton.addEventListener("click", function () {

    window.speechSynthesis.cancel();

    if (recognition && isListening) {
        recognition.stop();
    }

    statusText.textContent =
        "Finley AI sispann pale.";

    micStatus.textContent =
        "Peze mikwo a lè ou vle pale.";

});
