const mysql = require('mysql2');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: 'Area_Chica'
};

const connection = mysql.createConnection(dbConfig);

connection.connect(err => {
    if (err) {
        console.error('Error connecting to database:', err.message);
        return;
    }
    console.log('Connected to database.');

    const sql = 'SELECT * FROM reservas';
    connection.query(sql, (err, rows) => {
        if (err) {
            console.error('Error querying reservas:', err.message);
        } else {
            console.log('Total reservations found:', rows.length);
            rows.forEach(r => {
                console.log(`Reservation ${r.id} for court ${r.cancha_id} on ${r.fecha}`);
            });
        }
        connection.end();
    });
});
