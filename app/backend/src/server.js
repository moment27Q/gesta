import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';

const app = express();

const port = Number(process.env.PORT ?? 4000);
const databaseUrl = process.env.DATABASE_URL;
const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
const geminiApiKey = process.env.GEMINI_API_KEY;
const geminiModel = process.env.GEMINI_MODEL ?? 'gemini-1.5-flash';

if (!databaseUrl) {
  console.error('Missing DATABASE_URL environment variable.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: databaseUrl,
});

app.use(cors({ origin: corsOrigin }));
app.use(express.json());

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

app.get('/health', asyncHandler(async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true, service: 'inventory-backend' });
}));

app.get('/api/dashboard/stats', asyncHandler(async (_req, res) => {
  const summary = await pool.query(
    `
    SELECT
      COUNT(*)::int AS total_products,
      COALESCE(SUM(quantity * cost_price), 0)::numeric(12,2) AS total_stock_value,
      COUNT(*) FILTER (WHERE quantity <= min_stock)::int AS low_stock_count
    FROM products
    `
  );

  const movements = await pool.query(
    `
    SELECT
      COUNT(*)::int AS today_movements,
      COUNT(*) FILTER (WHERE type = 'IN')::int AS in_movements,
      COUNT(*) FILTER (WHERE type = 'OUT')::int AS out_movements
    FROM stock_movements
    WHERE created_at::date = CURRENT_DATE
    `
  );

  res.json({
    totalProducts: summary.rows[0].total_products,
    totalStockValue: Number(summary.rows[0].total_stock_value),
    lowStockCount: summary.rows[0].low_stock_count,
    todayMovements: movements.rows[0].today_movements,
    inMovements: movements.rows[0].in_movements,
    outMovements: movements.rows[0].out_movements,
  });
}));

app.post('/api/ai/ask', asyncHandler(async (req, res) => {
  if (!geminiApiKey) {
    return res.status(400).json({ message: 'GEMINI_API_KEY is not configured' });
  }

  const { question, context } = req.body ?? {};
  if (!question || typeof question !== 'string') {
    return res.status(400).json({ message: 'question is required' });
  }

  const prompt = [
    'Eres un asistente de inventario para un sistema llamado Gesta.',
    'Responde en espanol, claro y practico, usando el contexto dado.',
    'Si faltan datos, dilo explicitamente y da una recomendacion accionable.',
    '',
    'CONTEXTO:',
    JSON.stringify(context ?? {}, null, 2),
    '',
    `PREGUNTA: ${question}`,
  ].join('\n');

  const geminiResponse = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiApiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  if (!geminiResponse.ok) {
    const errorText = await geminiResponse.text();
    return res.status(502).json({ message: 'Gemini request failed', detail: errorText });
  }

  const data = await geminiResponse.json();
  const answer =
    data?.candidates?.[0]?.content?.parts?.map((part) => part?.text).filter(Boolean).join('\n') ||
    'No pude generar respuesta en este momento.';

  res.json({ answer });
}));

app.get('/api/categories', asyncHandler(async (_req, res) => {
  const result = await pool.query('SELECT * FROM categories ORDER BY name ASC');
  res.json(result.rows);
}));

app.post('/api/categories', asyncHandler(async (req, res) => {
  const { name, description = '' } = req.body;
  if (!name) {
    return res.status(400).json({ message: 'name is required' });
  }

  const result = await pool.query(
    'INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *',
    [name, description]
  );

  res.status(201).json(result.rows[0]);
}));

app.put('/api/categories/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description = '' } = req.body;

  const result = await pool.query(
    `UPDATE categories
     SET name = $1, description = $2
     WHERE id = $3
     RETURNING *`,
    [name, description, id]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: 'Category not found' });
  }

  res.json(result.rows[0]);
}));

app.delete('/api/categories/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('DELETE FROM categories WHERE id = $1', [id]);

  if (result.rowCount === 0) {
    return res.status(404).json({ message: 'Category not found' });
  }

  res.status(204).send();
}));

app.get('/api/suppliers', asyncHandler(async (_req, res) => {
  const result = await pool.query('SELECT * FROM suppliers ORDER BY name ASC');
  res.json(result.rows);
}));

app.post('/api/suppliers', asyncHandler(async (req, res) => {
  const {
    name,
    contact = '',
    email = '',
    phone = '',
    address = '',
  } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'name is required' });
  }

  const result = await pool.query(
    `INSERT INTO suppliers (name, contact, email, phone, address)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [name, contact, email, phone, address]
  );

  res.status(201).json(result.rows[0]);
}));

app.put('/api/suppliers/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    name,
    contact = '',
    email = '',
    phone = '',
    address = '',
  } = req.body;

  const result = await pool.query(
    `UPDATE suppliers
     SET name = $1, contact = $2, email = $3, phone = $4, address = $5
     WHERE id = $6
     RETURNING *`,
    [name, contact, email, phone, address, id]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: 'Supplier not found' });
  }

  res.json(result.rows[0]);
}));

app.delete('/api/suppliers/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('DELETE FROM suppliers WHERE id = $1', [id]);

  if (result.rowCount === 0) {
    return res.status(404).json({ message: 'Supplier not found' });
  }

  res.status(204).send();
}));

app.get('/api/products', asyncHandler(async (req, res) => {
  const { lowStock } = req.query;

  let query = 'SELECT * FROM products';
  const params = [];

  if (lowStock === 'true') {
    query += ' WHERE quantity <= min_stock';
  }

  query += ' ORDER BY name ASC';

  const result = await pool.query(query, params);
  res.json(result.rows);
}));

app.post('/api/products', asyncHandler(async (req, res) => {
  const {
    sku,
    name,
    description = '',
    categoryId,
    supplierId,
    quantity = 0,
    minStock = 0,
    maxStock = 0,
    unitPrice = 0,
    costPrice = 0,
    unit = 'pieza',
    location = '',
  } = req.body;

  if (!sku || !name || !categoryId || !supplierId) {
    return res.status(400).json({
      message: 'sku, name, categoryId and supplierId are required',
    });
  }

  const result = await pool.query(
    `
    INSERT INTO products (
      sku, name, description, category_id, supplier_id,
      quantity, min_stock, max_stock, unit_price, cost_price, unit, location
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    RETURNING *
    `,
    [
      sku,
      name,
      description,
      categoryId,
      supplierId,
      quantity,
      minStock,
      maxStock,
      unitPrice,
      costPrice,
      unit,
      location,
    ]
  );

  res.status(201).json(result.rows[0]);
}));

app.put('/api/products/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    sku,
    name,
    description = '',
    categoryId,
    supplierId,
    quantity = 0,
    minStock = 0,
    maxStock = 0,
    unitPrice = 0,
    costPrice = 0,
    unit = 'pieza',
    location = '',
  } = req.body;

  const result = await pool.query(
    `
    UPDATE products
    SET
      sku = $1,
      name = $2,
      description = $3,
      category_id = $4,
      supplier_id = $5,
      quantity = $6,
      min_stock = $7,
      max_stock = $8,
      unit_price = $9,
      cost_price = $10,
      unit = $11,
      location = $12
    WHERE id = $13
    RETURNING *
    `,
    [
      sku,
      name,
      description,
      categoryId,
      supplierId,
      quantity,
      minStock,
      maxStock,
      unitPrice,
      costPrice,
      unit,
      location,
      id,
    ]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.json(result.rows[0]);
}));

app.delete('/api/products/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('DELETE FROM products WHERE id = $1', [id]);

  if (result.rowCount === 0) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.status(204).send();
}));

app.get('/api/movements', asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit ?? 50);

  const result = await pool.query(
    `
    SELECT *
    FROM stock_movements
    ORDER BY created_at DESC
    LIMIT $1
    `,
    [limit]
  );

  res.json(result.rows);
}));

app.post('/api/movements', asyncHandler(async (req, res) => {
  const {
    productId,
    type,
    quantity,
    reason = '',
    reference = '',
    notes = '',
    createdBy = 'system',
  } = req.body;

  if (!productId || !type || !quantity) {
    return res.status(400).json({
      message: 'productId, type and quantity are required',
    });
  }

  const result = await pool.query(
    `
    INSERT INTO stock_movements (
      product_id, type, quantity, reason, reference, notes, created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *
    `,
    [productId, type, quantity, reason, reference, notes, createdBy]
  );

  res.status(201).json(result.rows[0]);
}));

app.get('/api/alerts', asyncHandler(async (req, res) => {
  const { unread } = req.query;
  const params = [];

  let query = 'SELECT * FROM alerts';
  if (unread === 'true') {
    query += ' WHERE read = false';
  }

  query += ' ORDER BY created_at DESC';

  const result = await pool.query(query, params);
  res.json(result.rows);
}));

app.patch('/api/alerts/:id/read', asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await pool.query(
    'UPDATE alerts SET read = true WHERE id = $1 RETURNING *',
    [id]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: 'Alert not found' });
  }

  res.json(result.rows[0]);
}));

app.use((err, _req, res, _next) => {
  if (err?.code === '23505') {
    return res.status(409).json({ message: 'Duplicate value', detail: err.detail });
  }

  if (err?.code === '23503') {
    return res.status(400).json({ message: 'Invalid relation', detail: err.detail });
  }

  if (err?.code === 'P0001') {
    return res.status(400).json({ message: err.message });
  }

  console.error(err);
  res.status(500).json({ message: 'Unexpected server error' });
});

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
