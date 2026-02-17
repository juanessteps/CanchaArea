const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const fs = require('fs');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET_KEY = process.env.JWT_SECRET || 'super_secret_key_area_chica';

app.use(cors());
app.use(bodyParser.json());

// Database connection config
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  multipleStatements: true
};

let db;

function initializeDatabase() {
  const connection = mysql.createConnection(dbConfig);

  connection.connect(err => {
    if (err) {
      console.error('Error connecting to MySQL server:', err.message);
      return;
    }

    connection.query("CREATE DATABASE IF NOT EXISTS Area_Chica", (err) => {
      if (err) {
        console.error('Error creating database:', err.message);
        return;
      }

      dbConfig.database = 'Area_Chica';
      db = mysql.createConnection(dbConfig);

      db.connect(err => {
        if (err) {
          console.error('Error connecting to Area_Chica database:', err.message);
          return;
        }
        console.log('Connected to Area_Chica database.');

        // Run setup script (will fail gracefully if tables exist due to IF NOT EXISTS, 
        // but might error on ALTER if columns exist. Ideally use migrations.)
        // For this demo, we assume the user might drop DB or we handle duplication.
        const setupScript = fs.readFileSync('./database_setup.sql', 'utf8');
        db.query(setupScript, (err) => {
          if (err) {
            console.log('Database setup warning (might be duplicate columns):', err.message);
          } else {
            console.log('Database tables verified.');
          }
        });
      });

      connection.end();
    });
  });
}

initializeDatabase();

// --- Auth Middleware ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- Email Config ---
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const getEmailTemplate = (title, message, link, linkText) => `
<!DOCTYPE html>
<html>
<head>
<style>
    body { font-family: 'Arial', sans-serif; background-color: #121212; color: #ffffff; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background-color: #1e1e1e; padding: 30px; border-radius: 10px; border: 1px solid #333; }
    .header { text-align: center; border-bottom: 2px solid #ccff00; padding-bottom: 20px; margin-bottom: 30px; }
    .logo { color: #ccff00; font-size: 24px; font-weight: bold; font-style: italic; text-decoration: none; }
    .content { line-height: 1.6; color: #cccccc; }
    .btn { display: inline-block; padding: 12px 24px; background-color: #ccff00; color: #000000; text-decoration: none; font-weight: bold; border-radius: 4px; margin-top: 20px; text-transform: uppercase; }
    .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
</style>
</head>
<body>
    <div class="container">
        <div class="header">
            <a href="#" class="logo">ÁREA CHICA</a>
        </div>
        <div class="content">
            <h2 style="color: #ffffff;">${title}</h2>
            <p>${message}</p>
            <center>
                <a href="${link}" class="btn">${linkText}</a>
            </center>
            <p style="margin-top: 30px; font-size: 14px;">Si no solicitaste esto, puedes ignorar este correo.</p>
        </div>
        <div class="footer">
            &copy; 2024 Complejo Deportivo Área Chica.
        </div>
    </div>
</body>
</html>
`;

// --- Routes ---

// REGISTER
app.post('/auth/register', async (req, res) => {
  const { nombre, email, password, telefono } = req.body;

  if (!nombre || !email || !password) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const verificationToken = Math.random().toString(36).substring(2);

  const checkSql = 'SELECT * FROM clientes WHERE email = ?';
  db.query(checkSql, [email], (err, rows) => {
    if (rows.length > 0) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    const insertSql = 'INSERT INTO clientes (nombre, email, password, telefono, verification_token) VALUES (?, ?, ?, ?, ?)';
    db.query(insertSql, [nombre, email, hashedPassword, telefono, verificationToken], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });

      // Simulate Email Sending
      console.log(`[MOCK EMAIL] Verification Link: http://localhost:5173/verify/${verificationToken}`);

      res.status(201).json({ message: 'User registered. Please verify your email.' });
    });
  });
});

// LOGIN
app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;

  const sql = 'SELECT * FROM clientes WHERE email = ?';
  db.query(sql, [email], async (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (rows.length === 0) return res.status(400).json({ error: 'User not found' });

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) return res.status(401).json({ error: 'Invalid password' });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET_KEY, { expiresIn: '1h' });
    res.json({ token, user: { id: user.id, nombre: user.nombre, email: user.email, role: user.role } });
  });
});

// FORGOT PASSWORD
app.post('/auth/forgot-password', (req, res) => {
  const { email } = req.body;

  if (!email) return res.status(400).json({ error: 'Email required' });

  const sql = 'SELECT * FROM clientes WHERE email = ?';
  db.query(sql, [email], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (rows.length === 0) return res.status(404).json({ error: 'Email not found' });

    const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
    const expires = new Date(Date.now() + 3600000); // 1 hour

    const updateSql = 'UPDATE clientes SET reset_password_token = ?, reset_password_expires = ? WHERE email = ?';
    db.query(updateSql, [token, expires, email], (err) => {
      if (err) return res.status(500).json({ error: err.message });

      // Simulate Email
      console.log(`[MOCK EMAIL] Reset Password Link: http://localhost:5173/reset-password/${token}`);

      res.json({ message: 'Password reset link sent to email.' });
    });
  });
});

// RESET PASSWORD
app.post('/auth/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) return res.status(400).json({ error: 'Missing fields' });

  const sql = 'SELECT * FROM clientes WHERE reset_password_token = ? AND reset_password_expires > NOW()';
  db.query(sql, [token], async (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (rows.length === 0) return res.status(400).json({ error: 'Invalid or expired token' });

    const user = rows[0];
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updateSql = 'UPDATE clientes SET password = ?, reset_password_token = NULL, reset_password_expires = NULL WHERE id = ?';
    db.query(updateSql, [hashedPassword, user.id], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Password updated successfully' });
    });
  });
});

// GET /canchas
app.get('/canchas', (req, res) => {
  const { tipo_grama, tamano } = req.query;
  let sql = 'SELECT * FROM canchas WHERE 1=1';
  const params = [];

  if (tipo_grama) {
    sql += ' AND tipo_grama = ?';
    params.push(tipo_grama);
  }
  if (tamano) {
    sql += ' AND tamano = ?';
    params.push(tamano);
  }

  db.query(sql, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ canchas: rows });
  });
});

// POST /reservar (PROTECTED)
app.post('/reservar', authenticateToken, (req, res) => {
  const { cancha_id, fecha, hora_inicio } = req.body;
  const cliente_id = req.user.id; // Get ID from token

  if (!cancha_id || !fecha || hora_inicio === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // 1. Check availability
  const checkSql = `
    SELECT count(*) as count 
    FROM reservas 
    WHERE cancha_id = ? AND fecha = ? AND hora_inicio = ?
  `;

  db.query(checkSql, [cancha_id, fecha, hora_inicio], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (rows[0].count > 0) {
      return res.status(409).json({ error: 'La cancha ya está reservada para esa hora.' });
    }

    // 2. Get price from canchas table
    const priceSql = 'SELECT precio_hora FROM canchas WHERE id = ?';
    db.query(priceSql, [cancha_id], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Cancha not found' });
      }

      const precio_final = rows[0].precio_hora;

      // 3. Create reservation
      const insertSql = `
            INSERT INTO reservas (cancha_id, cliente_id, fecha, hora_inicio, precio_final)
            VALUES (?, ?, ?, ?, ?)
        `;

      db.query(insertSql, [cancha_id, cliente_id, fecha, hora_inicio, precio_final], function (err, result) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
          message: 'Reserva creada exitosamente',
          reserva_id: result.insertId,
          precio: precio_final
        });
      });
    });
  });
});

// ADMIN: Get all reservations
app.get('/admin/reservas', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied' });
  }

  const sql = `
    SELECT r.id, r.fecha, r.hora_inicio, r.precio_final, 
           c.nombre as cancha_nombre, 
           cl.nombre as cliente_nombre, cl.email as cliente_email
    FROM reservas r
    JOIN canchas c ON r.cancha_id = c.id
    JOIN clientes cl ON r.cliente_id = cl.id
    ORDER BY r.fecha DESC, r.hora_inicio ASC
  `;

  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ reservas: rows });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
