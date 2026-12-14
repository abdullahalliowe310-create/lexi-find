
import { useState } from "react";

import {
  FaExchangeAlt,
  FaCopy,
  FaLanguage,
  FaArrowRight,
  FaVolumeUp
} from "react-icons/fa";

function Translator() {
  const [text, setText] = useState("");
  const [translated, setTranslated] = useState("");
  const [from, setFrom] = useState("en");
  const [to, setTo] = useState("fr");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const languages = [
    { code: "en", name: "English" },
    { code: "fr", name: "French" },
    { code: "es", name: "Spanish" },
    { code: "de", name: "German" },
    { code: "it", name: "Italian" },
    { code: "pt", name: "Portuguese" },
    { code: "ar", name: "Arabic" },
    { code: "ha", name: "Hausa" },
    { code: "yo", name: "Yoruba" },
    { code: "ig", name: "Igbo" },
    { code: "zh", name: "Chinese" },
    { code: "ja", name: "Japanese" },
    { code: "ko", name: "Korean" },
    { code: "ru", name: "Russian" },
    { code: "hi", name: "Hindi" }
  ];

  // TRANSLATE TEXT
  const translateText = async (e) => {
    e.preventDefault();

    if (!text.trim()) {
      setError("Please enter some text to translate.");
      return;
    }

    if (from === to) {
      setError("Please select two different languages.");
      return;
    }

    setLoading(true);
    setError("");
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
        throw new Error(
          "Translation service is unavailable."
        );
      }

      const data = await response.json();

      if (data.responseStatus !== 200) {
        throw new Error(
          data.responseDetails ||
          "Unable to translate this text."
        );
      }

      setTranslated(data.responseData.translatedText);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // SWAP LANGUAGES
  const swapLanguages = () => {
    const previousFrom = from;

    setFrom(to);
    setTo(previousFrom);

    if (translated) {
      setText(translated);
      setTranslated(text);
    }

    setError("");
  };

  // COPY TRANSLATION
  const copyTranslation = async () => {
    try {
      await navigator.clipboard.writeText(translated);
      setError("");
    } catch {
      setError("Unable to copy translation.");
    }
  };

  // SPEAK TRANSLATION
  const speakTranslation = () => {
    if (!translated) return;

    if (!("speechSynthesis" in window)) {
      setError("Speech is not supported by this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(translated);

    speech.lang = to;
    speech.rate = 0.9;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
  };

  // STOP SPEECH
  const stopSpeech = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  return (
    <section className="translator-page">

      {/* HEADING */}
      <div className="translator-heading">
        <span className="small-label">
          LANGUAGE TOOLS
        </span>

        <h1>Break language barriers.</h1>

        <p>
          Translate words, sentences and phrases
          into different languages.
        </p>
      </div>

      {/* TRANSLATOR CARD */}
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
              onChange={(e) => setFrom(e.target.value)}
            >
              {languages.map((language) => (
                <option
                  value={language.code}
                  key={language.code}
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
          >
            <FaExchangeAlt />
          </button>

          <div className="language-select">
            <label>Translate to</label>

            <select
              value={to}
              onChange={(e) => setTo(e.target.value)}
            >
              {languages.map((language) => (
                <option
                  value={language.code}
                  key={language.code}
                >
                  {language.name}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* TRANSLATION BOXES */}
        <div className="translation-boxes">

          {/* INPUT */}
          <div className="translation-input">

            <label>Your text</label>

            <textarea
              placeholder="Enter the text you want to translate..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
            />

            <span>
              {text.length}/500 characters
            </span>

          </div>

          {/* OUTPUT */}
          <div className="translation-output">

            <label>Translation</label>

            <div className="translated-content">
              {translated ? (
                translated
              ) : (
                <span className="translation-placeholder">
                  Your translation will appear here...
                </span>
              )}
            </div>

            {/* ACTION BUTTONS */}
            {translated && (
              <div className="translation-actions">

                <button
                  type="button"
                  className="copy-button"
                  onClick={copyTranslation}
                >
                  <FaCopy />
                  Copy translation
                </button>

                <button
                  type="button"
                  className="speak-button"
                  onClick={speakTranslation}
                >
                  <FaVolumeUp />
                  Listen
                </button>

                <button
                  type="button"
                  className="speak-button"
                  onClick={stopSpeech}
                >
                  Stop
                </button>

              </div>
            )}

          </div>

        </div>

        {/* ERROR */}
        {error && (
          <p className="translator-error">
            {error}
          </p>
        )}

        {/* TRANSLATE BUTTON */}
        <button
          type="submit"
          className="translate-button"
          disabled={loading}
        >
          {loading ? "Translating..." : "Translate Text"}

          {!loading && <FaArrowRight />}
        </button>

      </form>

      {/* TIP */}
      <div className="translator-tip">

        <FaLanguage />

        <div>
          <strong>Language made simple</strong>

          <p>
            Choose your languages and let LexiFind
            do the translating.
          </p>
        </div>

      </div>

    </section>
  );
}

export default Translator;
