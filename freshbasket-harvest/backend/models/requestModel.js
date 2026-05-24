const db = require('../config/db');

const statusOptions = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
const editableStatuses = new Set(['Pending']);
const boxFeeMap = {
  Small: 12.5,
  Medium: 15.1,
  Family: 21.0
};

function getStatusOptions() {
  return statusOptions;
}

function normalizeBoxSize(boxSize) {
  return ['Small', 'Medium', 'Family'].includes(boxSize) ? boxSize : 'Medium';
}

function getBoxFee(boxSize) {
  return boxFeeMap[normalizeBoxSize(boxSize)] || boxFeeMap.Medium;
}

function parseProduceIds(input) {
  const values = Array.isArray(input) ? input : String(input || '').split(',');
  return [...new Set(values
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && value > 0))];
}

async function getProduceByIds(ids = []) {
  if (!ids.length) {
    return [];
  }

  const placeholders = ids.map(() => '?').join(',');
  const rows = await db.query(
    `SELECT id, name, unit_label, price, image_url
     FROM produce_items
     WHERE is_active = 1 AND id IN (${placeholders})`,
    ids
  );

  const byId = new Map(rows.map((row) => [row.id, row]));
  return ids.filter((id) => byId.has(id)).map((id) => byId.get(id));
}

function buildReviewData(boxSize, produceRows) {
  const normalizedBoxSize = normalizeBoxSize(boxSize);
  const selectedItems = produceRows.map((row) => ({
    produceItemId: row.id,
    name: row.name,
    quantity: `1 x ${row.unit_label}`,
    unitPrice: Number(row.price || 0),
    lineTotal: Number(row.price || 0),
    imageUrl: row.image_url
  }));

  const subtotal = Number(selectedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
  const boxFee = getBoxFee(normalizedBoxSize);
  const estimatedTotal = Number((subtotal + boxFee).toFixed(2));

  return {
    boxSize: normalizedBoxSize,
    selectedItems,
    subtotal,
    boxFee,
    estimatedTotal
  };
}

async function getReviewDetails(boxSize, produceIds) {
  const ids = parseProduceIds(produceIds);
  const produceRows = await getProduceByIds(ids);
  return buildReviewData(boxSize, produceRows);
}

function validateRequestInput(payload = {}) {
  const errors = [];
  if (!String(payload.fullName || '').trim()) errors.push('Full name is required.');
  if (!String(payload.phone || '').trim()) errors.push('Phone is required.');
  if (!String(payload.deliverySuburb || '').trim()) errors.push('Delivery suburb is required.');
  if (!['Small', 'Medium', 'Family'].includes(payload.boxSize)) errors.push('Please choose a valid box size.');
  if (!parseProduceIds(payload.selectedProduceIds).length) errors.push('Please select at least one produce item.');
  return errors;
}

async function createRequest(payload = {}) {
  const produceIds = parseProduceIds(payload.selectedProduceIds);
  const reviewDetails = await getReviewDetails(payload.boxSize, produceIds);

  if (!reviewDetails.selectedItems.length) {
    throw new Error('No valid produce items were selected.');
  }

  const pool = db.getPool();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [requestResult] = await connection.execute(
      `INSERT INTO box_requests
       (customer_name, phone, delivery_suburb, notes, box_size, estimated_total, status, created_by_email)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?)`,
      [
        String(payload.fullName).trim(),
        String(payload.phone).trim(),
        String(payload.deliverySuburb).trim(),
        String(payload.notes || '').trim(),
        reviewDetails.boxSize,
        reviewDetails.estimatedTotal,
        payload.createdBy || 'guest'
      ]
    );

    const requestId = requestResult.insertId;

    for (const item of reviewDetails.selectedItems) {
      await connection.execute(
        `INSERT INTO box_request_items
         (request_id, produce_item_id, item_name, quantity_label, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [requestId, item.produceItemId, item.name, item.quantity, item.unitPrice, item.lineTotal]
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
  if (!requestIds.length) return [];
  const placeholders = requestIds.map(() => '?').join(',');

  return db.query(
    `SELECT
       bri.id,
       bri.request_id,
       bri.produce_item_id,
       bri.item_name,
       bri.quantity_label,
       bri.unit_price,
       bri.line_total,
       pi.image_url
     FROM box_request_items bri
     LEFT JOIN produce_items pi ON pi.id = bri.produce_item_id
     WHERE bri.request_id IN (${placeholders})
     ORDER BY bri.id ASC`,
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
      lineTotal: Number(item.line_total),
      imageUrl: item.image_url || ''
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
    customerEmail: request.created_by_email,
    createdAt: request.created_at,
    selectedItems: itemMap.get(request.id) || []
  }));
}

async function getRequestById(id) {
  const rows = await db.query(
    `SELECT id, customer_name, phone, delivery_suburb, notes, box_size, estimated_total, status, created_by_email, created_at
     FROM box_requests
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  if (!rows.length) return null;

  const itemRows = await getRequestItemsByRequestIds([rows[0].id]);
  return attachItemsToRequests(rows, itemRows)[0];
}

async function getCustomerRequestById(id, email) {
  const rows = await db.query(
    `SELECT id, customer_name, phone, delivery_suburb, notes, box_size, estimated_total, status, created_by_email, created_at
     FROM box_requests
     WHERE id = ? AND created_by_email = ?
     LIMIT 1`,
    [id, email]
  );
  if (!rows.length) return null;

  const itemRows = await getRequestItemsByRequestIds([rows[0].id]);
  return attachItemsToRequests(rows, itemRows)[0];
}

async function getRequestsByEmail(email) {
  const rows = await db.query(
    `SELECT id, customer_name, phone, delivery_suburb, notes, box_size, estimated_total, status, created_by_email, created_at
     FROM box_requests
     WHERE created_by_email = ?
     ORDER BY id DESC`,
    [email]
  );

  const itemRows = await getRequestItemsByRequestIds(rows.map((row) => row.id));
  return attachItemsToRequests(rows, itemRows);
}

async function getAllRequests(status = '') {
  const hasStatus = statusOptions.includes(status);
  const rows = await db.query(
    `SELECT id, customer_name, phone, delivery_suburb, notes, box_size, estimated_total, status, created_by_email, created_at
     FROM box_requests
     ${hasStatus ? 'WHERE status = ?' : ''}
     ORDER BY id DESC`,
    hasStatus ? [status] : []
  );

  const itemRows = await getRequestItemsByRequestIds(rows.map((row) => row.id));
  return attachItemsToRequests(rows, itemRows);
}

async function updateStatus(id, status) {
  if (!statusOptions.includes(status)) {
    return { ok: false, reason: 'invalid_status' };
  }

  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return { ok: false, reason: 'invalid_id' };
  }

  const result = await db.query(
    `UPDATE box_requests SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [status, numericId]
  );
  return result.affectedRows > 0 ? { ok: true } : { ok: false, reason: 'not_found' };
}

async function updateCustomerRequest(id, email, payload = {}) {
  const existing = await getCustomerRequestById(id, email);
  if (!existing) return { ok: false, reason: 'not_found' };
  if (!editableStatuses.has(existing.status)) return { ok: false, reason: 'not_editable' };

  const produceIds = parseProduceIds(payload.selectedProduceIds);
  const reviewDetails = await getReviewDetails(payload.boxSize, produceIds);

  const pool = db.getPool();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    await connection.execute(
      `UPDATE box_requests
       SET phone = ?, delivery_suburb = ?, notes = ?, box_size = ?, estimated_total = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND created_by_email = ?`,
      [
        String(payload.phone).trim(),
        String(payload.deliverySuburb).trim(),
        String(payload.notes || '').trim(),
        reviewDetails.boxSize,
        reviewDetails.estimatedTotal,
        id,
        email
      ]
    );

    await connection.execute('DELETE FROM box_request_items WHERE request_id = ?', [id]);

    for (const item of reviewDetails.selectedItems) {
      await connection.execute(
        `INSERT INTO box_request_items (request_id, produce_item_id, item_name, quantity_label, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, item.produceItemId, item.name, item.quantity, item.unitPrice, item.lineTotal]
      );
    }

    await connection.commit();
    return { ok: true };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function cancelCustomerRequest(id, email) {
  const existing = await getCustomerRequestById(id, email);
  if (!existing) return { ok: false, reason: 'not_found' };
  if (!editableStatuses.has(existing.status)) return { ok: false, reason: 'not_editable' };

  await db.query(
    `UPDATE box_requests SET status = 'Cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND created_by_email = ?`,
    [id, email]
  );

  return { ok: true };
}

module.exports = {
  getStatusOptions,
  parseProduceIds,
  getReviewDetails,
  validateRequestInput,
  createRequest,
  getRequestById,
  getCustomerRequestById,
  getRequestsByEmail,
  getAllRequests,
  updateStatus,
  updateCustomerRequest,
  cancelCustomerRequest,
  getBoxFee
};
