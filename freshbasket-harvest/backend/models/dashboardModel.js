const db = require('../config/db');

async function getMetrics() {
  const rows = await db.query(
    `SELECT
       COUNT(*) AS totalRequests,
       SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingRequests,
       SUM(CASE WHEN status = 'Preparing' THEN 1 ELSE 0 END) AS preparingRequests,
       SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completedRequests,
       SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelledRequests
     FROM box_requests`
  );

  const row = rows[0] || {};

  return {
    totalRequests: Number(row.totalRequests || 0),
    pendingRequests: Number(row.pendingRequests || 0),
    preparingRequests: Number(row.preparingRequests || 0),
    completedRequests: Number(row.completedRequests || 0),
    cancelledRequests: Number(row.cancelledRequests || 0)
  };
}

async function getRecentRequests(limit = 5) {
  return db.query(
    `SELECT id, customer_name, box_size, estimated_total, status, created_at
     FROM box_requests
     ORDER BY created_at DESC
     LIMIT ?`,
    [limit]
  );
}

async function getTopProduceItems(limit = 5) {
  return db.query(
    `SELECT bri.item_name AS name, COUNT(*) AS selectedCount
     FROM box_request_items bri
     GROUP BY bri.item_name
     ORDER BY selectedCount DESC, bri.item_name ASC
     LIMIT ?`,
    [limit]
  );
}

module.exports = {
  getMetrics,
  getRecentRequests,
  getTopProduceItems
};
