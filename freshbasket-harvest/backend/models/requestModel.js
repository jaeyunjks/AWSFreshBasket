const db = require('../config/db');

const statusOptions = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

const boxFeeMap = {
  Small: 12.5,
  Medium: 15.1,
  Family: 21.0
};

const defaultQuantities = ['1.5kg', '2x', '1x', '500g', '1 box', '3x'];
const quantityMultipliers = [1.5, 2, 1, 1, 1, 3];

function getBoxFee(boxSize) {
  return boxFeeMap[boxSize] || boxFeeMap.Medium;
}

function mapReviewItem(row, index) {
  const multiplier = quantityMultipliers[index] || 1;
  const quantityLabel = defaultQuantities[index] || `1 ${row.unit_label}`;
  const unitPrice = Number(row.price || 0);
  const lineTotal = Number((unitPrice * multiplier).toFixed(2));

  return {
    produceItemId: row.id,
    name: row.name,
    quantity: quantityLabel,
    unitPrice,
    lineTotal
  };
}

async function getReviewDetails(boxSize = 'Medium') {
  const produceRows = await db.query(
    `SELECT id, name, unit_label, price
     FROM produce_items
     WHERE is_active = 1
     ORDER BY id ASC
     LIMIT 6`
  );

  const selectedItems = produceRows.map(mapReviewItem);
  const subtotal = Number(
    selectedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
  );
  const boxFee = getBoxFee(boxSize);
  const estimatedTotal = Number((subtotal + boxFee).toFixed(2));

  return {
    boxSize,
    selectedItems,
    subtotal,
    boxFee,
    estimatedTotal
  };
}

async function createRequest(payload = {}) {
  const pool = db.getPool();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const boxSize = payload.boxSize || 'Medium';
    const reviewDetails = await getReviewDetails(boxSize);

    const [requestResult] = await connection.execute(
      `INSERT INTO box_requests
       (customer_name, phone, delivery_suburb, notes, box_size, estimated_total, status, created_by_email)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        payload.fullName || 'Guest Customer',
        payload.phone || '',
        payload.deliverySuburb || 'Sydney',
        payload.notes || '',
        reviewDetails.boxSize,
        reviewDetails.estimatedTotal,
        'Pending',
        payload.createdBy || 'guest'
      ]
    );

    const requestId = requestResult.insertId;

    for (const item of reviewDetails.selectedItems) {
      await connection.execute(
        `INSERT INTO box_request_items
         (request_id, produce_item_id, item_name, quantity_label, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          requestId,
          item.produceItemId,
          item.name,
          item.quantity,
          item.unitPrice,
          item.lineTotal
        ]
      );
    }

    await connection.commit();
    return requestId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function getRequestItemsByRequestIds(requestIds) {
  if (!requestIds.length) {
    return [];
  }

  const placeholders = requestIds.map(() => '?').join(',');
  return db.query(
    `SELECT
       id,
       request_id,
       produce_item_id,
       item_name,
       quantity_label,
       unit_price,
       line_total
     FROM box_request_items
     WHERE request_id IN (${placeholders})
     ORDER BY id ASC`,
    requestIds
  );
}

function attachItemsToRequests(requestRows, itemRows) {
  const itemMap = new Map();

  itemRows.forEach((item) => {
    const list = itemMap.get(item.request_id) || [];
    list.push({
      produceItemId: item.produce_item_id,
      name: item.item_name,
      quantity: item.quantity_label,
      unitPrice: Number(item.unit_price),
      lineTotal: Number(item.line_total)
    });
    itemMap.set(item.request_id, list);
  });

  return requestRows.map((request) => ({
    id: request.id,
    customerName: request.customer_name,
    phone: request.phone,
    suburb: request.delivery_suburb,
    boxSize: request.box_size,
    estimatedTotal: Number(request.estimated_total),
    status: request.status,
    notes: request.notes || '',
    createdBy: request.created_by_email,
    selectedItems: itemMap.get(request.id) || []
  }));
}

async function getRequestById(id) {
  const requestRows = await db.query(
    `SELECT id, customer_name, phone, delivery_suburb, notes, box_size, estimated_total, status, created_by_email
     FROM box_requests
     WHERE id = ?
     LIMIT 1`,
    [id]
  );

  if (!requestRows.length) {
    return null;
  }

  const itemRows = await getRequestItemsByRequestIds([requestRows[0].id]);
  return attachItemsToRequests(requestRows, itemRows)[0];
}

async function getRequestsByEmail(email) {
  const requestRows = await db.query(
    `SELECT id, customer_name, phone, delivery_suburb, notes, box_size, estimated_total, status, created_by_email
     FROM box_requests
     WHERE created_by_email = ?
     ORDER BY id DESC`,
    [email]
  );

  const itemRows = await getRequestItemsByRequestIds(requestRows.map((row) => row.id));
  return attachItemsToRequests(requestRows, itemRows);
}

async function getAllRequests() {
  const requestRows = await db.query(
    `SELECT id, customer_name, phone, delivery_suburb, notes, box_size, estimated_total, status, created_by_email
     FROM box_requests
     ORDER BY id DESC`
  );

  const itemRows = await getRequestItemsByRequestIds(requestRows.map((row) => row.id));
  return attachItemsToRequests(requestRows, itemRows);
}

async function updateStatus(id, status) {
  const nextStatus = statusOptions.includes(status) ? status : 'Pending';

  await db.query(
    `UPDATE box_requests
     SET status = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [nextStatus, id]
  );
}

function getStatusOptions() {
  return statusOptions;
}

module.exports = {
  getReviewDetails,
  createRequest,
  getRequestById,
  getRequestsByEmail,
  getAllRequests,
  updateStatus,
  getStatusOptions
};
