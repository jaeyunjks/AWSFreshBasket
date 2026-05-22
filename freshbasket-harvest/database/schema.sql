-- FreshBasket Harvest local MySQL schema
-- Run this after creating database `freshbasket_harvest`

CREATE TABLE IF NOT EXISTS produce_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(40) NOT NULL,
  unit_label VARCHAR(30) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description VARCHAR(255) NOT NULL,
  image_url TEXT NOT NULL,
  badge VARCHAR(40) DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS box_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(140) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  delivery_suburb VARCHAR(120) NOT NULL,
  notes TEXT,
  box_size ENUM('Small', 'Medium', 'Family') NOT NULL DEFAULT 'Medium',
  estimated_total DECIMAL(10,2) NOT NULL,
  status ENUM('Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Pending',
  created_by_email VARCHAR(255) NOT NULL DEFAULT 'guest',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS box_request_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  produce_item_id INT,
  item_name VARCHAR(140) NOT NULL,
  quantity_label VARCHAR(80) NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  line_total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_box_request_items_request
    FOREIGN KEY (request_id) REFERENCES box_requests(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_box_request_items_produce
    FOREIGN KEY (produce_item_id) REFERENCES produce_items(id)
    ON DELETE SET NULL
);

CREATE INDEX idx_box_requests_status ON box_requests(status);
CREATE INDEX idx_box_requests_created_by ON box_requests(created_by_email);
CREATE INDEX idx_box_request_items_request ON box_request_items(request_id);
