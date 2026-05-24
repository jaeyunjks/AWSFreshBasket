const db = require('../config/db');

async function getMetrics() {
  const rows = await db.query(
    `SELECT
       COUNT(*) AS totalRequests,
       SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingRequests,
       SUM(CASE WHEN status = 'Confirmed' THEN 1 ELSE 0 END) AS confirmedRequests,
       SUM(CASE WHEN status = 'Preparing' THEN 1 ELSE 0 END) AS preparingRequests,
       SUM(CASE WHEN status = 'Ready' THEN 1 ELSE 0 END) AS readyRequests,
       SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completedRequests,
       SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelledRequests
     FROM box_requests`
  );

  const row = rows[0] || {};

  return {
    totalRequests: Number(row.totalRequests || 0),
    pendingRequests: Number(row.pendingRequests || 0),
    confirmedRequests: Number(row.confirmedRequests || 0),
    preparingRequests: Number(row.preparingRequests || 0),
    readyRequests: Number(row.readyRequests || 0),
    completedRequests: Number(row.completedRequests || 0),
    cancelledRequests: Number(row.cancelledRequests || 0)
  };
}

async function getRecentRequests(limit = 5) {
  const safeLimit = Math.max(1, Math.min(Number(limit) || 5, 100));

  try {
    return await db.query(
      `SELECT id, customer_name, created_by_email, delivery_suburb, box_size, estimated_total, status, created_at
       FROM box_requests
       ORDER BY created_at DESC
       LIMIT ${safeLimit}`
    );
  } catch (error) {
    // Fallback for schema variants where created_by_email may be named differently.
    return db.query(
      `SELECT id, customer_name, NULL AS created_by_email, delivery_suburb, box_size, estimated_total, status, created_at
       FROM box_requests
       ORDER BY created_at DESC
       LIMIT ${safeLimit}`
    );
  }
}

async function getTopProduceItems(limit = 5) {
  const safeLimit = Math.max(1, Math.min(Number(limit) || 5, 100));

  try {
    return await db.query(
      `SELECT bri.item_name AS name, COUNT(*) AS selectedCount
       FROM box_request_items bri
       GROUP BY bri.item_name
       ORDER BY selectedCount DESC, bri.item_name ASC
       LIMIT ${safeLimit}`
    );
  } catch (error) {
    return [];
  }
}

module.exports = {
  getMetrics,
  getRecentRequests,
  getTopProduceItems
};
