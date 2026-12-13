
import { useState } from "react";
import "./App.css";

function App() {
  const [word, setWord] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);

  const searchWord = async (e, selectedWord = word) => {
    if (e) e.preventDefault();

    const search = selectedWord.trim();
    if (!search) return;

    setLoading(true);
    setError("");
    setResult(null);
    setWord(search);

    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(search)}`
      );

      if (!response.ok) {
        throw new Error("Word not found. Try another word.");
      }

      const data = await response.json();
      setResult(data[0]);

      setHistory((prev) =>
        [search, ...prev.filter((item) => item !== search)].slice(0, 8)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = () => {
    if (!result) return;

    const savedWord = result.word;

    setFavorites((prev) =>
      prev.includes(savedWord)
        ? prev.filter((item) => item !== savedWord)
        : [...prev, savedWord]
    );
  };

  const playAudio = (audioUrl) => {
    if (!audioUrl) return;

    const audio = new Audio(
      audioUrl.startsWith("//") ? `https:${audioUrl}` : audioUrl
    );

    audio.play().catch(() => {
      setError("Audio could not be played. Please try again.");
    });
  };

  const isFavorite = result && favorites.includes(result.word);

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="logo">
          <span>📖</span> LexiFind
        </div>

        <p className="menu-title">MENU</p>

        <button className="menu-item active">
          🔍 Dictionary
        </button>

        <button className="menu-item" onClick={() => setResult(null)}>
          🏠 Home
        </button>

        <p className="menu-title">YOUR LIBRARY</p>

        <button className="menu-item" onClick={() => {
          const saved = favorites[0];
          if (saved) searchWord(null, saved);
        }}>
          ❤️ Favorites ({favorites.length})
        </button>

        <button className="menu-item" onClick={() => {
          const recent = history[0];
          if (recent) searchWord(null, recent);
        }}>
          🕘 Recent searches
        </button>

        <div className="sidebar-bottom">
          <h3>Keep learning!</h3>
          <p>Discover new words and grow your vocabulary every day.</p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="small-label">YOUR PERSONAL DICTIONARY</p>
            <h2>Explore the world of words.</h2>
          </div>

          <div className="profile">
            <span>✦</span>
            <span>LexiFind</span>
          </div>
        </header>

        {/* HERO */}
        <section className="hero">
          <span className="hero-tag">THE SMART DICTIONARY</span>

          <h1>
            Find the meaning
            <br />
            behind every <span>word.</span>
          </h1>

          <p>
            Discover meanings, pronunciation, examples,
            synonyms and more.
          </p>

          <form className="search-box" onSubmit={searchWord}>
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

          <div className="suggestions">
            <span>Try:</span>
            {["Beautiful", "Knowledge", "Serendipity"].map((item) => (
              <button
                key={item}
                onClick={() => searchWord(null, item)}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {/* LOADING */}
        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Finding your word...</p>
          </div>
        )}

        {/* ERROR */}
        {error && <div className="error">{error}</div>}

        {/* WORD RESULT */}
        {result && (
          <section className="result-card">

            <div className="word-header">
              <div>
                <span className="small-label">WORD DEFINITION</span>
                <h2>{result.word}</h2>

                <p className="phonetic">
                  {result.phonetic || "Pronunciation unavailable"}
                </p>
              </div>

              <div className="word-actions">
                <button
                  className="audio-button"
                  onClick={() => {
                    const audio = result.phonetics?.find(
                      (item) => item.audio
                    )?.audio;
                    playAudio(audio);
                  }}
                  title="Play pronunciation"
                >
                  🔊
                </button>

                <button
                  className={`favorite-button ${isFavorite ? "saved" : ""}`}
                  onClick={toggleFavorite}
                >
                  {isFavorite ? "♥ Saved" : "♡ Save"}
                </button>
              </div>
            </div>

            <div className="divider"></div>

            {result.meanings?.map((meaning, index) => (
              <div className="meaning" key={index}>
                <span className="part-of-speech">
                  {meaning.partOfSpeech}
                </span>

                {meaning.definitions?.map((definition, i) => (
                  <div className="definition" key={i}>
                    <div className="definition-number">{i + 1}</div>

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

        {/* BOTTOM CONTENT */}
        <section className="bottom-grid">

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
                <span className="empty">No searches yet.</span>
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
                <span className="empty">No favorites yet.</span>
              )}
            </div>
          </div>

        </section>

        <footer>
          <p>© 2026 LexiFind Dictionary. Keep discovering.</p>
        </footer>

      </main>
    </div>
  );
}

export default App;
