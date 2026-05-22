-- FreshBasket Harvest seed data

INSERT INTO produce_items (name, category, unit_label, price, description, image_url, badge, is_active)
VALUES
('Vine Tomatoes', 'Vegetables', 'kg', 4.50, 'Sweet, sun-ripened tomatoes from the Hawkesbury region.', 'https://lh3.googleusercontent.com/aida-public/AB6AXuAsvcp5nm1_qW448GTiLG8-2SnGHAIsqBEGhsnARU9xTcpC9XPyojmJu27H8pOEuBwY6HsNgk58LudcBjtzN-UVbtPRcRkqh0x8JDpd5VEilgfPH9dlQ-MekLWofyN6fMESgPjdvDIFWpUjhqX8YNh5wLC83TSgzT3OK4-JrDVHktIL3nRUV2qU_oXMrsEWQtwkkPjwRSm0CQ1BqGY0KI40jFUz5jyS4zS4mxIL4sGpy2qmH5TX0Oi5vlcRyhOVu3ua_Of38EhWdKIS', 'Seasonal', 1),
('Hass Avocados', 'Fruits', 'ea', 2.80, 'Buttery avocados from North Coast orchards.', 'https://lh3.googleusercontent.com/aida-public/AB6AXuAzufEXNPb-FNuOy1A-Ro-BXr6IUjuLTssmBiiimUPGeFz80gL8h-HfvIiX39skRFN55P9J9Q1OODNFGRnv2PVpH_jUXjOi37dWvf4vqs829TR4Vpn44_d5MYvM6cMshsDw4gD_nnNd63zdw-0ZHuH7eudS-XsTEhSAtvslE2szuzX6qczXe78jxwItphGSiIoh_dRr2OA7RtAhJQFfs1mWgxzhp3-yBjy0u-z_USYKc27fWWAUQy2TpKNHIUTNL7aXGPNy63s7C5OQ', 'Fresh Today', 1),
('Strawberries', 'Fruits', 'box', 6.20, 'Small-batch strawberries hand-picked at dawn.', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCTmuCHWtbk1N1_lM3clRLTgpfbHDOhaX6bQqyMQU2ui8YCH2Saw32RVHGppzm63IKLUVvRhYtTxP9n4a-I9c-2D_RgIGAWQ_emr712pLw_JQoN3zc5WFw0bqLL-NjMqNQTvemzfTViaxJrzt9DFiXVns26QvxA3UPJbzJ_ywroPE2ulmF9wc63y0lr6iq8ViH89jyahgorwoSnONy9z3qpBXsQK4vkSQ9ILLhq80WdPnqgyaYDAEn0dM5Y82yOWlwaPgJ7ZxtuCFn-', 'Limited', 1),
('Broccoli', 'Vegetables', 'head', 3.20, 'Crunchy stalks and deep green florets.', 'https://lh3.googleusercontent.com/aida-public/AB6AXuDiFvCxRuHdTz7KrzJ_kT9Z9jPvC66mCNJRsucMQk-ySU2Q_021i6MXy9yGMs-Ob8caTAxIHT1dNo30t2z7FwFlDN-ssfve7oqVDDVJcyErXRmOE1_miej7lAjRR650I0sajDH8rzawHuS2co6K6w55SP4k7r-efsx4xfJ8PbZ_4KbUoLduCNnSeqDDf53HR-HFvSCJQtyb7z_-wYnrkbhdUBew2Zj7jKDP-OFOHb0an1d5QnIebRtFIhi4-JGfjXnsjnDXka_Z5hGy', NULL, 1),
('Carrots', 'Vegetables', 'kg', 4.00, 'Organic carrots, ideal for roasting and soups.', 'https://lh3.googleusercontent.com/aida-public/AB6AXuBZJA0GGG_nuhMnzsEeCZw4kAFvLzhVOi9QHRSYU08SUgUBEkK_0VZX1b_bVa78l9-_okFFv77AqNwP-5BFIftwfaE8JDoIY_IKG_e8nZLce1DL1L64POTN7RhLqkyqqxhLSUyKkEb4mz15ZASFsFACi1DoM5EE7LOS-Hv9HGNqJyX-KhK1DyiuKfu75QZ00pVhnqzZ6tbvs9vEryJAkpcewDCW5qNlnRHAOVue8kwJ-7mUtfSv0MPe3lPn8yIe3NTQXZSUb4qqHG7b', NULL, 1),
('Butter Lettuce', 'Vegetables', 'head', 2.00, 'Tender hydroponic leaves for premium salads.', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCAj0tzOCqrYM19cz-sdqbahjUfyfhU8edRY6YNBRFbFpVl4FEyJL8-XXYWZdJizlCcwVMgNCMwIWwVoQBAKPB3dsb7dMeZGnmH8rFEZnWiSIxwGDm58OSY2UCsmwKy671rFjkEFdBU3yWmzD1K0W7B4BrDeJXDPtSFcFh27HVo05gnAs3hzBUKo8LW-xFy7AqsFt7ehEIB-JazKrMCwYlpmXtrx2XXkFmWZIRwBRj644rCBDd3iXvTbqaZ1qdj8j7aXrSks7mIs4wK', NULL, 1);

INSERT INTO box_requests (customer_name, phone, delivery_suburb, notes, box_size, estimated_total, status, created_by_email)
VALUES
('Amelia Hart', '0412 884 210', 'Surry Hills', 'Please include extra vine tomatoes if available.', 'Medium', 32.50, 'Pending', 'customer@email.com'),
('Jordan Lee', '0420 330 119', 'Paddington', 'Swap coriander out if unavailable.', 'Family', 58.20, 'Preparing', 'customer@email.com'),
('Mia Chen', '0433 221 442', 'Newtown', 'Leave at front porch if not home.', 'Small', 24.80, 'Completed', 'customer@email.com');

INSERT INTO box_request_items (request_id, produce_item_id, item_name, quantity_label, unit_price, line_total)
VALUES
(1, 1, 'Vine Tomatoes', '1.5kg', 4.50, 6.75),
(1, 2, 'Hass Avocados', '2x', 2.80, 5.60),
(1, 6, 'Butter Lettuce', '1x', 2.00, 2.00),
(1, 5, 'Carrots', '500g', 4.00, 4.00),
(1, 3, 'Strawberries', '1 box', 6.20, 6.20),
(2, 2, 'Hass Avocados', '4x', 2.80, 11.20),
(2, 4, 'Broccoli', '2 heads', 3.20, 6.40),
(2, 5, 'Carrots', '1kg', 4.00, 4.00),
(3, 3, 'Strawberries', '1 box', 6.20, 6.20),
(3, 6, 'Butter Lettuce', '1 head', 2.00, 2.00),
(3, 5, 'Carrots', '1kg', 4.00, 4.00);
