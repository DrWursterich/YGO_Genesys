import { useEffect, useState, useMemo } from "react";
import cardsData from "./data/cards.json";
import historyData from "./data/history.json";
import "./App.css";
import ChangelogPopup from "./ChangelogPopup";
import CardHistoryModal from "./CardHistoryModal";
import { getSnapshotAtDate, formatDate } from "./historyUtils";
import { changelog, CHANGELOG_VERSION } from "./data/changelog";

const typeOrder = [
  "normal",
  "effect",
  "ritual",
  "fusion",
  "synchro",
  "xyz",
  "spell",
  "trap",
];

// parse points filter: returns {min, max} or null
function parsePointsFilter(input) {
  const s = String(input || "").trim();
  if (!s) return null;

  // comparison operators: >=, <=, >, <
  const compMatch = s.match(/^([>=<]+)\s*(\d+)$/);
  if (compMatch) {
    const op = compMatch[1];
    const v = parseInt(compMatch[2], 10);

    switch (op) {
      case '>':  return { min: v + 1, max: 100 };
      case '>=': return { min: v,     max: 100 };
      case '<':  return { min: 0,     max: v - 1 };
      case '<=': return { min: 0,     max: v };
      default:   return null;
    }
  }

  // range "a-b" or "a - b"
  if (s.includes("-")) {
    const parts = s.split("-").map((p) => parseInt(p.trim(), 10));
    if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
      return { min: Math.min(parts[0], parts[1]), max: Math.max(parts[0], parts[1]) };
    }
    return null;
  }

  // single number
  const v = parseInt(s, 10);
  if (Number.isFinite(v)) return { min: v, max: v };

  return null;
}

function App() {
  const [archetypes, setArchetypes] = useState([]);
  const [showChangelog, setShowChangelog] = useState(false);
  const [sortDesc, setSortDesc] = useState(true);
  const [selectedArchetype, setSelectedArchetype] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [search, setSearch] = useState("");
  const [pointsFilter, setPointsFilter] = useState("");

  const updateDates = Object.keys(historyData).sort().reverse();
  const latestUpdate = updateDates.at(0);
  const [selectedUpdate, setSelectedUpdate] = useState(updateDates[0] || "");
  const [selectedCard, setSelectedCard] = useState(null);

  const cards = useMemo(() => {
    // Determine which cards to display
    let cardsForUpdate;
    if (selectedUpdate === latestUpdate) {
      cardsForUpdate = cardsData;
    } else {
      const snapshot = getSnapshotAtDate(selectedUpdate);
      cardsForUpdate = cardsData.map((card) => ({
        ...card,
        points: snapshot[String(card.id)] ?? 0,
      }));
    }
    let filtered = cardsForUpdate.filter((card) => card.points > 0);

    // Update available archetypes
    setArchetypes(
      [...new Set(filtered.map(c => c.archetype).filter(Boolean))].sort()
    );

    // Archetype filter
    if (selectedArchetype) {
      filtered = filtered.filter(c => c.archetype === selectedArchetype);
    }

    // Type filter
    if (selectedType !== "all") {
      filtered = filtered.filter(c => c.type === selectedType);
    }

    // Search filter
    if (search.trim()) {
      const s = search.toLowerCase();
      filtered = filtered.filter(c => c.name.toLowerCase().includes(s));
    }

    // Points filter
    const range = parsePointsFilter(pointsFilter);
    if (range) {
      filtered = filtered.filter(c => {
        const p = Number(c.points);
        return Number.isFinite(p) && p >= range.min && p <= range.max;
      });
    }

    // Sort
    return filtered.sort((a, b) => {
      const pa = Number(a.points) || 0;
      const pb = Number(b.points) || 0;

      if (pa !== pb) return sortDesc ? pb - pa : pa - pb;

      let ia = typeOrder.indexOf(a.type);
      let ib = typeOrder.indexOf(b.type);

      if (ia === -1) ia = typeOrder.length;
      if (ib === -1) ib = typeOrder.length;

      return ia - ib;
    });
  }, [
    cardsData,
    selectedUpdate,
    sortDesc,
    selectedType,
    selectedArchetype,
    search,
    pointsFilter,
  ]);

  const toggleSort = () => setSortDesc((s) => !s);

  // ✅ new effect for changelog popup
  useEffect(() => {
    try {
      const seen = localStorage.getItem("changelog_version");
      if (seen !== CHANGELOG_VERSION) {
        setShowChangelog(true);
      }
    } catch {
      setShowChangelog(true); // fallback if localStorage is blocked
    }
  }, []);

  const handleCloseChangelog = () => {
    try {
      localStorage.setItem("changelog_version", CHANGELOG_VERSION);
    } catch {
      /* ignore storage errors */
    }
    setShowChangelog(false);
  };

  return (
    <div className="container">
      <h1>Yu-Gi-Oh! Genesys Format Helper</h1>

      <a
        href="https://github.com/DrWursterich/YGO_Genesys"
        target="_blank"
        rel="noopener noreferrer"
        className="githubLink"
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.1 3.3 9.42 7.87 10.96.58.1.79-.25.79-.56v-2.02c-3.2.7-3.87-1.36-3.87-1.36-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.41-5.27 5.69.42.36.79 1.06.79 2.14v3.18c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/>
        </svg>
        View on GitHub
      </a>

      <div className="controls">
        {/* List selection */}
        <select
          value={selectedUpdate}
          onChange={(e) => setSelectedUpdate(e.target.value)}
          style={{ padding: "8px", borderRadius: "6px" }}
        >
          {updateDates.map((date) => (
            <option key={date} value={date}>
              {formatDate(date)}
            </option>
          ))}
        </select>

        {/* Search */}
        <div className="searchContainer">
          <input
            type="text"
            placeholder="Search cards..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="searchInput"
          />
          {search && (
            <button
              type="button"
              className="clearSearch"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {/* Points range (single or range like 100 or 10-50 or 50-10) */}
        <input
          type="text"
          placeholder="Points (e.g. 100, 10-50, <=10)"
          value={pointsFilter}
          onChange={(e) => setPointsFilter(e.target.value)}
          style={{ padding: "8px", borderRadius: "6px" }}
        />

        {/* Archetype dropdown */}
        <select
          value={selectedArchetype}
          onChange={(e) => setSelectedArchetype(e.target.value)}
          style={{ padding: "8px", borderRadius: "6px" , width: '190px'}}
        >
          <option value="">All Archetypes</option>
          {archetypes.map((arch) => (
            <option key={arch} value={arch}>
              {arch}
            </option>
          ))}
        </select>

        {/* Type selector - options come from typeOrder (normalized values) */}
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          style={{ padding: "8px", borderRadius: "6px" }}
        >
          <option value="all">All Types</option>
          {typeOrder.map((t) => (
            <option key={t} value={t}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </option>
          ))}
        </select>

        {/* Sort button - keeps your button style */}
        <button onClick={toggleSort}>
          Sort {sortDesc ? "Highest → Lowest" : "Lowest → Highest"}
        </button>
      </div>

      <div className="grid">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            className="card"
            onClick={() => setSelectedCard(card)}
          >
            <img src={card.image} alt={card.name} />
            <p className="name">{card.name}</p>
            <p className="points">
              {card.points === 1 ? '1 pt' : `${card.points} pts`}
            </p>
          </button>
        ))}
      </div>
      <CardHistoryModal
        card={selectedCard}
        onClose={() => setSelectedCard(null)}
      />
      {showChangelog && (
        <ChangelogPopup changelog={changelog} onClose={handleCloseChangelog} />
      )}
    </div>
  );
}

export default App;
