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

    // Add reset_password_token column
    const addTokenSql = "ALTER TABLE clientes ADD COLUMN reset_password_token VARCHAR(255)";
    connection.query(addTokenSql, (err) => {
        if (err) console.log('Reset token column might already exist or error:', err.message);
        else console.log('Added reset_password_token column.');

        // Add reset_password_expires column
        const addExpiresSql = "ALTER TABLE clientes ADD COLUMN reset_password_expires DATETIME";
        connection.query(addExpiresSql, (err) => {
            if (err) console.log('Reset expires column might already exist or error:', err.message);
            else console.log('Added reset_password_expires column.');

            console.log('Migration complete.');
            connection.end();
        });
    });
});
