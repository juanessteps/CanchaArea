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

    // 1. Get all courts
    const sql = 'SELECT * FROM canchas ORDER BY id ASC';
    connection.query(sql, (err, rows) => {
        if (err) {
            console.error('Error querying canchas:', err.message);
            connection.end();
            return;
        }

        const seenNames = new Set();
        const idsToDelete = [];

        // 2. Identify duplicates (keep the first one found, which has the lowest ID due to ORDER BY)
        rows.forEach(court => {
            if (seenNames.has(court.nombre)) {
                idsToDelete.push(court.id);
            } else {
                seenNames.add(court.nombre);
            }
        });

        console.log(`Found ${rows.length} total courts.`);
        console.log(`Found ${idsToDelete.length} duplicates to delete.`);

        if (idsToDelete.length === 0) {
            console.log('No duplicates found.');
            connection.end();
            return;
        }

        // 3. Delete duplicates
        const deleteSql = `DELETE FROM canchas WHERE id IN (${idsToDelete.join(',')})`;
        connection.query(deleteSql, (err, result) => {
            if (err) {
                console.error('Error deleting duplicates:', err.message);
            } else {
                console.log(`Successfully deleted ${result.affectedRows} duplicate courts.`);

                // 4. Add UNIQUE constraint to prevent future duplicates
                const alterSql = 'ALTER TABLE canchas ADD UNIQUE (nombre)';
                connection.query(alterSql, (err) => {
                    if (err) {
                        // Ignore if it already exists or other non-critical error for now, 
                        // but good to know. The mainly important part is the DELETE.
                        // If we have duplicates, ALTER would fail, but we just deleted them.
                        console.log('Warning adding unique constraint (might already exist):', err.message);
                    } else {
                        console.log('Successfully added UNIQUE constraint to "nombre" column.');
                    }
                    connection.end();
                });
            }
        });
    });
});
