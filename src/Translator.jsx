
import { useEffect, useState } from "react";

import {
  FaLanguage,
  FaExchangeAlt,
  FaCopy,
  FaVolumeUp,
  FaStop,
  FaArrowRight,
  FaSpinner
} from "react-icons/fa";

import "./Translator.css";

const languages = [
  { code: "en", name: "English", voice: "en-US" },
  { code: "fr", name: "French", voice: "fr-FR" },
  { code: "es", name: "Spanish", voice: "es-ES" },
  { code: "de", name: "German", voice: "de-DE" },
  { code: "it", name: "Italian", voice: "it-IT" },
  { code: "pt", name: "Portuguese", voice: "pt-PT" },
  { code: "ar", name: "Arabic", voice: "ar-SA" },
  { code: "ha", name: "Hausa", voice: "ha" },
  { code: "yo", name: "Yoruba", voice: "yo" },
  { code: "ig", name: "Igbo", voice: "ig" },
  { code: "zh", name: "Chinese", voice: "zh-CN" },
  { code: "ja", name: "Japanese", voice: "ja-JP" },
  { code: "ko", name: "Korean", voice: "ko-KR" },
  { code: "ru", name: "Russian", voice: "ru-RU" },
  { code: "hi", name: "Hindi", voice: "hi-IN" }
];

function Translator() {
  const [text, setText] = useState("");
  const [translated, setTranslated] = useState("");

  const [from, setFrom] = useState("en");
  const [to, setTo] = useState("fr");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [voices, setVoices] = useState([]);
  const [speaking, setSpeaking] = useState(false);

  // LOAD AVAILABLE BROWSER VOICES
  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      setError("Your browser does not support text-to-speech.");
      return;
    }

    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };

    loadVoices();

    window.speechSynthesis.addEventListener(
      "voiceschanged",
      loadVoices
    );

    return () => {
      window.speechSynthesis.removeEventListener(
        "voiceschanged",
        loadVoices
      );

      window.speechSynthesis.cancel();
    };
  }, []);

  // STOP SPEECH
  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setSpeaking(false);
  };

  // TRANSLATE TEXT
  const translateText = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!text.trim()) {
      setError("Please enter some text to translate.");
      return;
    }

    if (from === to) {
      setError("Please choose two different languages.");
      return;
    }

    if (text.length > 500) {
      setError("Please keep your text under 500 characters.");
      return;
    }

    stopSpeaking();
    setLoading(true);
    setTranslated("");

    try {
      const params = new URLSearchParams({
        q: text.trim(),
        langpair: `${from}|${to}`
      });

      const response = await fetch(
        `https://api.mymemory.translated.net/get?${params}`
      );

      if (!response.ok) {
        throw new Error("The translation service is unavailable.");
      }

      const data = await response.json();

      if (
        data.responseStatus !== 200 ||
        !data.responseData?.translatedText
      ) {
        throw new Error(
          data.responseDetails || "Translation could not be completed."
        );
      }

      setTranslated(
        data.responseData.translatedText
      );

    } catch (err) {
      setError(
        err.message || "Something went wrong while translating."
      );
    } finally {
      setLoading(false);
    }
  };

  // SWAP LANGUAGES
  const swapLanguages = () => {
    stopSpeaking();

    const oldText = text;
    const oldTranslation = translated;

    setFrom(to);
    setTo(from);

    if (oldTranslation) {
      setText(oldTranslation);
      setTranslated(oldText);
    }

    setError("");
    setMessage("");
  };

  // COPY TRANSLATION
  const copyTranslation = async () => {
    if (!translated) return;

    try {
      await navigator.clipboard.writeText(translated);
      setMessage("Translation copied successfully!");
      setError("");
    } catch {
      setError("Could not copy. Please copy the text manually.");
    }
  };

  // FIND THE BEST AVAILABLE VOICE
  const getBestVoice = (languageCode) => {
    const selectedLanguage = languages.find(
      (language) => language.code === languageCode
    );

    const desiredLocale =
      selectedLanguage?.voice || languageCode;

    // Prefer an exact locale match
    const exactMatch = voices.find(
      (voice) =>
        voice.lang.toLowerCase() === desiredLocale.toLowerCase()
    );

    if (exactMatch) return exactMatch;

    // Otherwise find a voice with the same language code
    return voices.find(
      (voice) =>
        voice.lang.toLowerCase().startsWith(
          languageCode.toLowerCase() + "-"
        )
    );
  };

  // SPEAK TRANSLATION
  const speakTranslation = () => {
    if (!translated.trim()) {
      setError("Translate something before using Listen.");
      return;
    }

    if (!("speechSynthesis" in window)) {
      setError("Your browser does not support audio speech.");
      return;
    }

    if (speaking) {
      stopSpeaking();
      return;
    }

    const selectedVoice = getBestVoice(to);

    if (!selectedVoice) {
      setError(
        `No installed speech voice was found for ${
          languages.find((language) => language.code === to)?.name || to
        }. Try another language or install a voice for this language on your device.`
      );
      return;
    }

    // Cancel any previous speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      translated
    );

    utterance.voice = selectedVoice;
    utterance.lang = selectedVoice.lang;
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
      setSpeaking(true);
      setError("");
      setMessage("Playing audio...");
    };

    utterance.onend = () => {
      setSpeaking(false);
      setMessage("Audio finished.");
    };

    utterance.onerror = (event) => {
      setSpeaking(false);

      if (
        event.error !== "canceled" &&
        event.error !== "interrupted"
      ) {
        setError("Audio could not play. Please try again.");
      }

      setMessage("");
    };

    // Speech starts directly from the Listen button click
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section className="translator-page">

      <div className="translator-heading">
        <span className="small-label">
          <FaLanguage /> LANGUAGE TOOLS
        </span>

        <h1>Break language barriers.</h1>

        <p>
          Translate your words, understand new languages
          and listen to your translations.
        </p>
      </div>

      <form
        className="translator-card"
        onSubmit={translateText}
      >

        {/* LANGUAGE SELECTORS */}

        <div className="language-selectors">

          <div className="language-select">
            <label>Translate from</label>

            <select
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setError("");
              }}
            >
              {languages.map((language) => (
                <option
                  key={language.code}
                  value={language.code}
                >
                  {language.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="swap-button"
            onClick={swapLanguages}
            title="Swap languages"
            aria-label="Swap languages"
          >
            <FaExchangeAlt />
          </button>

          <div className="language-select">
            <label>Translate to</label>

            <select
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setError("");
              }}
            >
              {languages.map((language) => (
                <option
                  key={language.code}
                  value={language.code}
                >
                  {language.name}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* TEXT BOXES */}

        <div className="translation-boxes">

          <div className="translation-input">
            <label>Your text</label>

            <textarea
              placeholder="Enter the text you want to translate..."
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setError("");
                setMessage("");
              }}
              maxLength={500}
            />

            <span>{text.length}/500 characters</span>
          </div>

          <div className="translation-output">
            <label>Translation</label>

            <div className="translated-content">
              {translated || (
                <span className="translation-placeholder">
                  Your translation will appear here...
                </span>
              )}
            </div>

            {translated && (
              <div className="translation-actions">

                <button
                  type="button"
                  className="copy-button"
                  onClick={copyTranslation}
                >
                  <FaCopy />
                  Copy
                </button>

                <button
                  type="button"
                  className="speak-button"
                  onClick={speakTranslation}
                >
                  {speaking ? <FaStop /> : <FaVolumeUp />}

                  {speaking ? "Stop speaking" : "Listen"}
                </button>

              </div>
            )}

          </div>

        </div>

        {/* STATUS MESSAGES */}

        {error && (
          <p className="translator-error">
            {error}
          </p>
        )}

        {message && !error && (
          <p className="translator-success">
            {message}
          </p>
        )}

        {/* TRANSLATE BUTTON */}

        <button
          type="submit"
          className="translate-button"
          disabled={loading}
        >
          {loading ? (
            <>
              <FaSpinner className="spin-icon" />
              Translating...
            </>
          ) : (
            <>
              Translate Text
              <FaArrowRight />
            </>
          )}
        </button>

      </form>

      {/* TIP */}

      <div className="translator-tip">
        <FaLanguage />

        <div>
          <strong>Your personal language assistant</strong>

          <p>
            Translate, copy and listen to your translations
            with LexiFind.
          </p>
        </div>
      </div>

      <p className="voice-note">
        Audio availability depends on the speech voices
        installed in your browser and device.
      </p>

    </section>
  );
}

export default Translator;
