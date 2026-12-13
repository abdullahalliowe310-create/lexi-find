import { useState } from "react";
import "./App.css";

function App() {
  const [word, setWord] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);

  const isFavorite = result
    ? favorites.includes(result.word)
    : false;

  // SEARCH FOR A WORD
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
        throw new Error("Word not found. Please try another word.");
      }

      const data = await response.json();

      setResult(data[0]);

      setHistory((previousHistory) =>
        [
          search,
          ...previousHistory.filter(
            (item) => item.toLowerCase() !== search.toLowerCase()
          ),
        ].slice(0, 8)
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ADD OR REMOVE FAVORITES
  const toggleFavorite = () => {
    if (!result) return;

    const savedWord = result.word;

    setFavorites((previousFavorites) =>
      previousFavorites.includes(savedWord)
        ? previousFavorites.filter((item) => item !== savedWord)
        : [...previousFavorites, savedWord]
    );
  };

  // AUDIO PLAYBACK
  const playAudio = async (audioUrl, textToSpeak) => {
    setError("");

    const speakFallback = () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(textToSpeak);
        speech.lang = "en-US";
        speech.rate = 0.9;

        window.speechSynthesis.speak(speech);
      } else {
        setError("Audio playback is not supported by this browser.");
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

  // GET PRONUNCIATION AUDIO
  const getAudioUrl = () => {
    return result?.phonetics?.find(
      (item) => item.audio && item.audio.trim() !== ""
    )?.audio;
  };

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="logo">
          <span>📖</span> LexiFind
        </div>

        <p className="menu-title">MENU</p>

        <button
          className="menu-item active"
          onClick={() => {
            setResult(null);
            setError("");
          }}
        >
          🔍 Dictionary
        </button>

        <button
          className="menu-item"
          onClick={() => {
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
            Discover new words and grow your vocabulary every day.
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

            <h2>Explore the world of words.</h2>
          </div>

          <div className="profile">
            <span>✦</span>
            <span>LexiFind</span>
          </div>

        </header>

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

            <button type="submit" disabled={loading}>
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

        {/* FULL-SCREEN LOADING OVERLAY */}
        {loading && (
          <div
            className="loader-overlay"
            role="status"
            aria-live="polite"
            aria-label="Searching for your word"
          >

            <div className="loader-content">

              <div className="loader-book" aria-hidden="true">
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

              <div className="loader-progress" aria-hidden="true">
                <span></span>
              </div>

              <div className="loader-dots" aria-hidden="true">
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
                    result.phonetics?.find((item) => item.text)?.text ||
                    "Pronunciation unavailable"}
                </p>

              </div>

              {/* WORD ACTIONS */}
              <div className="word-actions">

                <button
                  className="audio-button"
                  onClick={() =>
                    playAudio(getAudioUrl(), result.word)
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
                {meaning.definitions?.map((definition, i) => (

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

                ))}

                {/* SYNONYMS */}
                {meaning.synonyms?.length > 0 && (

                  <div className="word-list">

                    <strong>Synonyms:</strong>

                    {meaning.synonyms.slice(0, 8).map((item) => (

                      <button
                        key={item}
                        onClick={() => searchWord(null, item)}
                      >
                        {item}
                      </button>

                    ))}

                  </div>

                )}

                {/* ANTONYMS */}
                {meaning.antonyms?.length > 0 && (

                  <div className="word-list">

                    <strong>Antonyms:</strong>

                    {meaning.antonyms.slice(0, 8).map((item) => (

                      <button
                        key={item}
                        onClick={() => searchWord(null, item)}
                      >
                        {item}
                      </button>

                    ))}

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