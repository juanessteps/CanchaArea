const mysql = require('mysql2');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'Area_Chica'
};

const connection = mysql.createConnection(dbConfig);

connection.connect(err => {
    if (err) {
        console.error('Error connecting to MySQL:', err.message);
        return;
    }
    console.log('Connected to MySQL.');

    // Add password column
    const addPasswordSql = "ALTER TABLE clientes ADD COLUMN password VARCHAR(255) NOT NULL DEFAULT ''";
    connection.query(addPasswordSql, (err) => {
        if (err) console.log('Password column might already exist or error:', err.message);
        else console.log('Added password column.');

        // Add verification_token column
        const addTokenSql = "ALTER TABLE clientes ADD COLUMN verification_token VARCHAR(255)";
        connection.query(addTokenSql, (err) => {
            if (err) console.log('Token column might already exist or error:', err.message);
            else console.log('Added verification_token column.');

            // Add is_verified column
            const addVerifiedSql = "ALTER TABLE clientes ADD COLUMN is_verified BOOLEAN DEFAULT FALSE";
            connection.query(addVerifiedSql, (err) => {
                if (err) console.log('is_verified column might already exist or error:', err.message);
                else console.log('Added is_verified column.');

                console.log('Migration complete.');
                connection.end();
            });
        });
    });
});
