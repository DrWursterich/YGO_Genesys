import styles from "./CardHistoryModal.module.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatDate, getCardHistory } from "./historyUtils";

function CardHistoryModal({ card, onClose }) {
  if (!card) return null;

  const startDate = Date.parse("2025-09-25T00:00:00Z");
  const endDate = Date.now();

  const history = getCardHistory(card.id);
  const chartData = [
    ...history.map((entry) => ({
      timestamp: Date.parse(`${entry.date}T00:00:00Z`),
      points: entry.points,
    })),
    {
      timestamp: endDate,
      points: history[history.length - 1]?.points ?? 0,
    },
  ];

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        <button className={styles.modalClose} onClick={onClose}>×</button>

        <div className={styles.modalCardInfo}>
          <img src={card.image} alt={card.name}/>

          <div>
            <h2>{card.name}</h2>
            <p className="points">
              {card.points === 1 ? "1 pt" : `${card.points} pts`}
            </p>

            <a
              href={card.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.externalLink}
            >
              View on YGOPRODeck ↗
            </a>
          </div>
        </div>

        <h3>Points history</h3>

        {history.length > 1 ? (
          <>
            <div className={styles.historyChart}>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart
                  data={chartData}
                >
                  <CartesianGrid strokeDasharray="3 3"/>

                  <XAxis
                    dataKey="timestamp"
                    type="number"
                    scale="time"
                    domain={[startDate, endDate]}
                    tickFormatter={(timestamp) =>
                      formatDate(new Date(timestamp).toISOString().slice(0, 10))
                    }
                  />

                  <YAxis
                    allowDecimals={false}
                    domain={[0, "auto"]}
                  />

                  <Tooltip
                    labelFormatter={(timestamp) =>
                      formatDate(new Date(timestamp).toISOString().slice(0, 10))
                    }
                    formatter={(value) => [`${value} pts`, "Points"]}
                  />

                  <Line
                    type="stepAfter"
                    dataKey="points"
                    stroke="#8884d8"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <h3>Point changes</h3>

          {history.length > 1 ? (
            <div className={styles.historyChanges}>
            {[...history]
              .slice(1)
              .reverse()
              .map((entry) => (
                <div className={styles.historyChange} key={entry.date}>
                  <span>{formatDate(entry.date)}</span>
                  <strong>{entry.previous} → {entry.points} pts</strong>
                </div>
              ))}
            </div>
          ) : (
            <p>No recorded point changes.</p>
          )}
          </>
        ) : (
          <p>No recorded history for this card.</p>
        )}
      </div>
    </div>
  );
}

export default CardHistoryModal;
