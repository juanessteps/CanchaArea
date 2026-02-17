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

    const sql = 'SELECT * FROM canchas';
    connection.query(sql, (err, rows) => {
        if (err) {
            console.error('Error querying canchas:', err.message);
        } else {
            console.log('Total courts found:', rows.length);
            console.log('Courts:');
            rows.forEach(c => {
                console.log(`${c.id}: ${c.nombre} (${c.tipo_grama} - ${c.tamano})`);
            });

            // Check for duplicates based on name
            const names = rows.map(r => r.nombre);
            const duplicates = names.filter((item, index) => names.indexOf(item) !== index);
            if (duplicates.length > 0) {
                console.log('Duplicate names found:', [...new Set(duplicates)]);
            } else {
                console.log('No duplicate names found.');
            }
        }
        connection.end();
    });
});
