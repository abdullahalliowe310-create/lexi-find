
import { useState } from "react";
import {
  FaExchangeAlt,
  FaCopy,
  FaLanguage,
  FaArrowRight
} from "react-icons/fa";
import "./App.css";

// =====================================
// TRANSLATOR COMPONENT
// =====================================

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
        throw new Error("Translation service is unavailable.");
      }

      const data = await response.json();

      if (data.responseStatus !== 200) {
        throw new Error(
          data.responseDetails || "Unable to translate this text."
        );
      }

      setTranslated(data.responseData.translatedText);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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

  const copyTranslation = async () => {
    try {
      await navigator.clipboard.writeText(translated);
    } catch {
      setError("Unable to copy translation.");
    }
  };

  return (
    <section className="translator-page">

      <div className="translator-heading">
        <span className="small-label">LANGUAGE TOOLS</span>

        <h1>
          Break language barriers.
        </h1>

        <p>
          Translate words, sentences and phrases
          into different languages.
        </p>
      </div>

      <form
        className="translator-card"
        onSubmit={translateText}
      >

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

        <div className="translation-boxes">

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

            {translated && (
              <button
                type="button"
                className="copy-button"
                onClick={copyTranslation}
              >
                <FaCopy />
                Copy translation
              </button>
            )}

          </div>

        </div>

        {error && (
          <p className="translator-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="translate-button"
          disabled={loading}
        >
          {loading ? "Translating..." : "Translate Text"}

          {!loading && <FaArrowRight />}
        </button>

      </form>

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


// =====================================
// MAIN APP COMPONENT
// =====================================

function App() {

  const [word, setWord] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);

  const [activePage, setActivePage] = useState("dictionary");

  const isFavorite = result
    ? favorites.includes(result.word)
    : false;


  // =====================================
  // SEARCH FOR A WORD
  // =====================================

  const searchWord = async (e, selectedWord = word) => {

    if (e) e.preventDefault();

    const search = selectedWord.trim();

    if (!search) {
      setError("Please enter a word to search.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setWord(search);

    try {

      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(search)}`
      );

      if (!response.ok) {
        throw new Error(
          "Word not found. Please try another word."
        );
      }

      const data = await response.json();

      setResult(data[0]);

      setHistory((previousHistory) => [
        search,
        ...previousHistory.filter(
          (item) =>
            item.toLowerCase() !== search.toLowerCase()
        )
      ].slice(0, 8));

    } catch (err) {

      setError(err.message);

    } finally {

      setLoading(false);

    }
  };


  // =====================================
  // ADD OR REMOVE FAVORITES
  // =====================================

  const toggleFavorite = () => {

    if (!result) return;

    const savedWord = result.word;

    setFavorites((previousFavorites) =>
      previousFavorites.includes(savedWord)
        ? previousFavorites.filter(
            (item) => item !== savedWord
          )
        : [...previousFavorites, savedWord]
    );

  };


  // =====================================
  // AUDIO PLAYBACK
  // =====================================

  const playAudio = async (audioUrl, textToSpeak) => {

    setError("");

    const speakFallback = () => {

      if ("speechSynthesis" in window) {

        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(
          textToSpeak
        );

        speech.lang = "en-US";
        speech.rate = 0.9;

        window.speechSynthesis.speak(speech);

      } else {

        setError(
          "Audio playback is not supported by this browser."
        );

      }

    };

    if (!audioUrl) {
      speakFallback();
      return;
    }

    const url = audioUrl.startsWith("//")
      ? `https:${audioUrl}`
      : audioUrl;

    const audio = new Audio(url);

    audio.onerror = () => {
      speakFallback();
    };

    try {

      await audio.play();

    } catch (err) {

      console.error("Audio playback error:", err);
      speakFallback();

    }

  };


  // =====================================
  // GET PRONUNCIATION AUDIO
  // =====================================

  const getAudioUrl = () => {

    return result?.phonetics?.find(
      (item) => item.audio && item.audio.trim() !== ""
    )?.audio;

  };


  // =====================================
  // RETURN UI
  // =====================================

  return (

    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="logo">
          <span>📖</span> LexiFind
        </div>

        <p className="menu-title">MENU</p>

        <button
          className={`menu-item ${
            activePage === "dictionary" ? "active" : ""
          }`}
          onClick={() => {
            setActivePage("dictionary");
            setError("");
          }}
        >
          🔍 Dictionary
        </button>

        <button
          className={`menu-item ${
            activePage === "translator" ? "active" : ""
          }`}
          onClick={() => {
            setActivePage("translator");
            setError("");
          }}
        >
          🌐 Translator
        </button>

        <button
          className="menu-item"
          onClick={() => {
            setActivePage("dictionary");
            setResult(null);
            setWord("");
            setError("");
          }}
        >
          🏠 Home
        </button>


        <p className="menu-title">YOUR LIBRARY</p>

        <button
          className="menu-item"
          onClick={() => {
            setActivePage("dictionary");

            if (favorites.length > 0) {
              searchWord(null, favorites[0]);
            }
          }}
        >
          ❤️ Favorites ({favorites.length})
        </button>

        <button
          className="menu-item"
          onClick={() => {
            setActivePage("dictionary");

            if (history.length > 0) {
              searchWord(null, history[0]);
            }
          }}
        >
          🕘 Recent searches
        </button>


        <div className="sidebar-bottom">

          <h3>Keep learning!</h3>

          <p>
            Discover new words and grow your
            vocabulary every day.
          </p>

        </div>

      </aside>


      {/* MAIN CONTENT */}

      <main className="main-content">


        {/* TOP NAVIGATION */}

        <header className="topbar">

          <div>

            <p className="small-label">
              YOUR PERSONAL DICTIONARY
            </p>

            <h2>
              {activePage === "dictionary"
                ? "Explore the world of words."
                : "Translate without limits."}
            </h2>

          </div>

          <div className="profile">
            <span>✦</span>
            <span>LexiFind</span>
          </div>

        </header>


        {/* DICTIONARY PAGE */}

        {activePage === "dictionary" && (

          <>

            {/* HERO SECTION */}

            <section className="hero">

              <span className="hero-tag">
                THE SMART DICTIONARY
              </span>

              <h1>
                Find the meaning
                <br />
                behind every <span>word.</span>
              </h1>

              <p>
                Discover meanings, pronunciation, examples,
                synonyms and more.
              </p>


              {/* SEARCH FORM */}

              <form
                className="search-box"
                onSubmit={(e) => searchWord(e)}
              >

                <span>🔍</span>

                <input
                  type="text"
                  placeholder="Search for any English word..."
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                />

                <button
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Searching..." : "Search"}
                </button>

              </form>


              {/* SUGGESTED WORDS */}

              <div className="suggestions">

                <span>Try:</span>

                {["Beautiful", "Knowledge", "Serendipity"].map(
                  (item) => (

                    <button
                      key={item}
                      onClick={() => searchWord(null, item)}
                    >
                      {item}
                    </button>

                  )
                )}

              </div>

            </section>


            {/* LOADING OVERLAY */}

            {loading && (

              <div
                className="loader-overlay"
                role="status"
                aria-live="polite"
                aria-label="Searching for your word"
              >

                <div className="loader-content">

                  <div
                    className="loader-book"
                    aria-hidden="true"
                  >
                    <span className="book-page"></span>
                    <span className="book-page"></span>
                    <span className="book-spine"></span>
                  </div>

                  <p className="loader-eyebrow">
                    LEXIFIND DICTIONARY
                  </p>

                  <h2>Finding your word</h2>

                  <p className="loader-message">
                    Exploring meanings, definitions and more...
                  </p>

                  <div
                    className="loader-progress"
                    aria-hidden="true"
                  >
                    <span></span>
                  </div>

                  <div
                    className="loader-dots"
                    aria-hidden="true"
                  >
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>

                </div>

              </div>

            )}


            {/* ERROR MESSAGE */}

            {error && (

              <div className="error">
                {error}
              </div>

            )}


            {/* DICTIONARY RESULTS */}

            {result && (

              <section className="result-card">


                {/* WORD HEADER */}

                <div className="word-header">

                  <div>

                    <span className="small-label">
                      WORD DEFINITION
                    </span>

                    <h2>{result.word}</h2>

                    <p className="phonetic">
                      {result.phonetic ||
                        result.phonetics?.find(
                          (item) => item.text
                        )?.text ||
                        "Pronunciation unavailable"}
                    </p>

                  </div>


                  {/* WORD ACTIONS */}

                  <div className="word-actions">

                    <button
                      className="audio-button"
                      onClick={() =>
                        playAudio(
                          getAudioUrl(),
                          result.word
                        )
                      }
                      title="Play pronunciation"
                      aria-label="Play pronunciation"
                    >
                      🔊
                    </button>

                    <button
                      className={`favorite-button ${
                        isFavorite ? "saved" : ""
                      }`}
                      onClick={toggleFavorite}
                    >
                      {isFavorite ? "♥ Saved" : "♡ Save"}
                    </button>

                  </div>

                </div>


                <div className="divider"></div>


                {/* MEANINGS */}

                {result.meanings?.map((meaning, index) => (

                  <div className="meaning" key={index}>

                    <span className="part-of-speech">
                      {meaning.partOfSpeech}
                    </span>


                    {/* DEFINITIONS */}

                    {meaning.definitions?.map(
                      (definition, i) => (

                        <div className="definition" key={i}>

                          <div className="definition-number">
                            {i + 1}
                          </div>

                          <div>

                            <p>{definition.definition}</p>

                            {definition.example && (

                              <blockquote>
                                "{definition.example}"
                              </blockquote>

                            )}

                          </div>

                        </div>

                      )
                    )}


                    {/* SYNONYMS */}

                    {meaning.synonyms?.length > 0 && (

                      <div className="word-list">

                        <strong>Synonyms:</strong>

                        {meaning.synonyms.slice(0, 8).map(
                          (item) => (

                            <button
                              key={item}
                              onClick={() => searchWord(null, item)}
                            >
                              {item}
                            </button>

                          )
                        )}

                      </div>

                    )}


                    {/* ANTONYMS */}

                    {meaning.antonyms?.length > 0 && (

                      <div className="word-list">

                        <strong>Antonyms:</strong>

                        {meaning.antonyms.slice(0, 8).map(
                          (item) => (

                            <button
                              key={item}
                              onClick={() => searchWord(null, item)}
                            >
                              {item}
                            </button>

                          )
                        )}

                      </div>

                    )}

                  </div>

                ))}


                {/* SOURCE */}

                {result.sourceUrls?.length > 0 && (

                  <p className="source">

                    Source:{" "}

                    <a
                      href={result.sourceUrls[0]}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View original source
                    </a>

                  </p>

                )}

              </section>

            )}


            {/* BOTTOM INFORMATION CARDS */}

            <section className="bottom-grid">


              {/* RECENT SEARCHES */}

              <div className="bottom-card">

                <div className="card-icon">🕘</div>

                <h3>Recent searches</h3>

                <p>Your recently explored words.</p>

                <div className="chip-list">

                  {history.length > 0 ? (

                    history.map((item) => (

                      <button
                        key={item}
                        onClick={() => searchWord(null, item)}
                      >
                        {item}
                      </button>

                    ))

                  ) : (

                    <span className="empty">
                      No searches yet.
                    </span>

                  )}

                </div>

                {history.length > 0 && (

                  <button
                    className="clear-button"
                    onClick={() => setHistory([])}
                  >
                    Clear history
                  </button>

                )}

              </div>


              {/* FAVORITES */}

              <div className="bottom-card">

                <div className="card-icon">❤️</div>

                <h3>Your favorites</h3>

                <p>Words you want to remember.</p>

                <div className="chip-list">

                  {favorites.length > 0 ? (

                    favorites.map((item) => (

                      <button
                        key={item}
                        onClick={() => searchWord(null, item)}
                      >
                        {item}
                      </button>

                    ))

                  ) : (

                    <span className="empty">
                      No favorites yet.
                    </span>

                  )}

                </div>

              </div>

            </section>

          </>

        )}


        {/* TRANSLATOR PAGE */}

        {activePage === "translator" && (

          <Translator />

        )}


        {/* FOOTER */}

        <footer>

          <p>
            © 2026 LexiFind Dictionary. Keep discovering.
          </p>

        </footer>

      </main>

    </div>

  );

}

export default App;
