const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: 'Area_Chica',
    multipleStatements: true
};

const connection = mysql.createConnection(dbConfig);

async function runMigration() {
    connection.connect(err => {
        if (err) {
            console.error('Error connecting to database:', err.message);
            return;
        }
        console.log('Connected to database.');

        // 1. Add `role` column if not exists
        const alterTableSql = `
      ALTER TABLE clientes 
      ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'cliente';
    `;

        connection.query(alterTableSql, async (err) => {
            if (err) {
                if (err.code === 'ER_DUP_FIELDNAME') {
                    console.log('Column "role" already exists.');
                } else {
                    console.error('Error adding column:', err.message);
                }
            } else {
                console.log('Column "role" added successfully.');
            }

            // 2. Insert Admin User
            const adminEmail = 'admin@areachica.com';
            const adminPass = 'admin123';
            const hashedPass = await bcrypt.hash(adminPass, 10);

            const checkAdminSql = 'SELECT * FROM clientes WHERE email = ?';

            connection.query(checkAdminSql, [adminEmail], (err, rows) => {
                if (rows.length > 0) {
                    console.log('Admin user already exists.');
                    // Ensure role is admin
                    connection.query('UPDATE clientes SET role = "admin" WHERE email = ?', [adminEmail], (err) => {
                        if (!err) console.log('Updated existing admin role.');
                        connection.end();
                    });
                } else {
                    const insertAdminSql = `
                  INSERT INTO clientes (nombre, email, password, telefono, role, is_verified)
                  VALUES (?, ?, ?, ?, ?, ?)
              `;
                    connection.query(insertAdminSql, ['Administrador', adminEmail, hashedPass, '0000000000', 'admin', 1], (err) => {
                        if (err) console.error('Error creating admin:', err.message);
                        else console.log('Admin user created: admin@areachica.com / admin123');
                        connection.end();
                    });
                }
            });
        });
    });
}

runMigration();
