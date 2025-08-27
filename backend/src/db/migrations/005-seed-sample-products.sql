-- Seed sample products for inventory management testing
INSERT INTO products (name, sku, category, stock, stock_threshold, status, image_url) VALUES
-- Electronics
('MacBook Pro 14"', 'MBP-14-2024', 'Electronics', 25, 5, 'active', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500'),
('iPhone 15 Pro', 'IPH-15-PRO', 'Electronics', 50, 10, 'active', 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500'),
('iPad Air', 'IPD-AIR-2024', 'Electronics', 30, 8, 'active', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500'),
('AirPods Pro', 'APP-2024', 'Electronics', 100, 15, 'active', 'https://images.unsplash.com/photo-1606220838315-056192d5e927?w=500'),
('Dell Monitor 27"', 'DELL-MON-27', 'Electronics', 15, 3, 'active', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500'),
('Mechanical Keyboard', 'MECH-KB-001', 'Electronics', 75, 20, 'active', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500'),
('Wireless Mouse', 'WL-MOUSE-001', 'Electronics', 80, 25, 'active', 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500'),
('USB-C Cable', 'USB-C-001', 'Electronics', 200, 50, 'active', 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=500'),

-- Office Supplies
('Notebook A4', 'NB-A4-001', 'Office Supplies', 150, 30, 'active', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500'),
('Black Pen Pack', 'PEN-BLK-10', 'Office Supplies', 300, 50, 'active', 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=500'),
('Stapler', 'STAPLER-001', 'Office Supplies', 25, 5, 'active', 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=500'),
('Paper Clips', 'CLIP-001', 'Office Supplies', 100, 20, 'active', 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=500'),
('Desk Organizer', 'ORG-DESK-001', 'Office Supplies', 40, 8, 'active', 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=500'),
('Whiteboard Markers', 'WB-MARK-4', 'Office Supplies', 60, 15, 'active', 'https://images.unsplash.com/photo-1607703703674-df96af81dffa?w=500'),

-- Furniture
('Office Chair Pro', 'CHAIR-PRO-001', 'Furniture', 20, 3, 'active', 'https://images.unsplash.com/photo-1549497538-303791108f95?w=500'),
('Standing Desk', 'DESK-STD-001', 'Furniture', 12, 2, 'active', 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500'),
('Bookshelf', 'SHELF-001', 'Furniture', 18, 3, 'active', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500'),
('File Cabinet', 'CAB-FILE-001', 'Furniture', 15, 2, 'active', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500'),
('Conference Table', 'TBL-CONF-001', 'Furniture', 5, 1, 'active', 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500'),

-- Clothing
('Cotton T-Shirt', 'TSHIRT-CTN-001', 'Clothing', 120, 25, 'active', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500'),
('Jeans', 'JEANS-001', 'Clothing', 80, 15, 'active', 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500'),
('Hoodie', 'HOODIE-001', 'Clothing', 60, 12, 'active', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500'),
('Sneakers', 'SNEAK-001', 'Clothing', 45, 8, 'active', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500'),
('Baseball Cap', 'CAP-001', 'Clothing', 90, 18, 'active', 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500'),

-- Books
('JavaScript Guide', 'BOOK-JS-001', 'Books', 35, 5, 'active', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500'),
('Python Cookbook', 'BOOK-PY-001', 'Books', 28, 5, 'active', 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500'),
('Design Patterns', 'BOOK-DP-001', 'Books', 22, 3, 'active', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500'),
('Clean Code', 'BOOK-CC-001', 'Books', 40, 8, 'active', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500'),

-- Some low stock items to test alerts
('Printer Toner', 'TONER-001', 'Office Supplies', 2, 5, 'active', 'https://images.unsplash.com/photo-1612198537683-d0b4ca8b9bb6?w=500'),
('Office Phone', 'PHONE-001', 'Electronics', 1, 3, 'active', 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=500'),
('Emergency Kit', 'EMER-001', 'Safety', 3, 10, 'active', 'https://images.unsplash.com/photo-1603793303277-ed67787cfa5e?w=500'),

-- Some discontinued items
('Old Laptop', 'LAPTOP-OLD-001', 'Electronics', 8, 2, 'discontinued', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500'),
('Vintage Typewriter', 'TYPE-VINT-001', 'Office Supplies', 3, 1, 'discontinued', 'https://images.unsplash.com/photo-1486312338219-ce68e2c6b44d?w=500');