import historyData from "./data/history.json";

export function formatDate(date) {
  return new Intl.DateTimeFormat(undefined, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export function getCardHistory(cardId) {
  const history = Object.entries(historyData)
    .sort(([a], [b]) => a.localeCompare(b));

  let previousPoints = 0;
  const result = [];

  history.forEach(([date, changes]) => {
    const id = String(cardId);

    if (!Object.hasOwn(changes, id)) return;

    const points = changes[id];

    // Only record actual changes
    if (points !== previousPoints) {
      result.push({
        date,
        previous: previousPoints,
        points,
      });
    }

    previousPoints = points;
  });

  return result;
}

export function getSnapshotAtDate(selectedDate) {
  const snapshot = {};

  Object.keys(historyData)
    .filter((date) => date <= selectedDate)
    .sort()
    .forEach((date) => {
      Object.assign(snapshot, historyData[date]);
    });

  return snapshot;
}
