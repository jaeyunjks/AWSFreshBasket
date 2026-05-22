const db = require('../config/db');

async function getMetrics() {
  const rows = await db.query(
    `SELECT
       COUNT(*) AS totalRequests,
       SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingReview,
       SUM(CASE WHEN status = 'Preparing' THEN 1 ELSE 0 END) AS preparingBoxes,
       SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completedBoxes
     FROM box_requests`
  );

  const row = rows[0] || {};

  return {
    totalRequests: Number(row.totalRequests || 0),
    pendingReview: Number(row.pendingReview || 0),
    preparingBoxes: Number(row.preparingBoxes || 0),
    completedBoxes: Number(row.completedBoxes || 0)
  };
}

module.exports = {
  getMetrics
};
