const http = require('http');

function makeRequest(options, data) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body || '{}') }));
        });
        req.on('error', reject);
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

async function runTests() {
    console.log('Running tests...');

    // 1. Get Canchas
    console.log('\n--- 1. Testing GET /canchas ---');
    const canchas = await makeRequest({
        hostname: 'localhost',
        port: 3000,
        path: '/canchas',
        method: 'GET'
    });
    console.log('Status:', canchas.status);
    console.log('Count:', canchas.body.canchas ? canchas.body.canchas.length : 0);

    if (canchas.body.canchas && canchas.body.canchas.length > 0) {
        const canchaId = canchas.body.canchas[0].id;

        // 2. Reserve Cancha
        console.log(`\n--- 2. Testing POST /reservar (Valid) for Cancha ID ${canchaId} ---`);
        const reservation = await makeRequest({
            hostname: 'localhost',
            port: 3000,
            path: '/reservar',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, {
            cancha_id: canchaId,
            cliente_id: 1, // Assumes seeded client ID 1 exists
            fecha: '2023-12-01',
            hora_inicio: 14
        });
        console.log('Status:', reservation.status);
        console.log('Response:', reservation.body);

        // 3. Reserve Same Cancha Same Time (Conflict)
        console.log('\n--- 3. Testing POST /reservar (Conflict) ---');
        const conflict = await makeRequest({
            hostname: 'localhost',
            port: 3000,
            path: '/reservar',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, {
            cancha_id: canchaId,
            cliente_id: 1,
            fecha: '2023-12-01',
            hora_inicio: 14
        });
        console.log('Status:', conflict.status);
        console.log('Response:', conflict.body);
    }
}

// Wait for server to start potentiall
setTimeout(runTests, 2000);
