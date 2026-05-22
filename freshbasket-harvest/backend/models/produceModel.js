const db = require('../config/db');

async function getAllProduceItems() {
  const rows = await db.query(
    `SELECT id, name, category, unit_label, price, description, image_url, badge
     FROM produce_items
     WHERE is_active = 1
     ORDER BY id ASC`
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    unitLabel: row.unit_label,
    price: Number(row.price),
    description: row.description,
    imageUrl: row.image_url,
    badge: row.badge
  }));
}

module.exports = {
  getAllProduceItems
};
