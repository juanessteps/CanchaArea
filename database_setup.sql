-- Create Canchas table
CREATE TABLE IF NOT EXISTS canchas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL UNIQUE,
    tipo_grama VARCHAR(50) NOT NULL,
    tamano VARCHAR(50) NOT NULL,
    precio_hora INT NOT NULL
);

-- Create Clientes table
CREATE TABLE IF NOT EXISTS clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    telefono VARCHAR(50),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    verification_token VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE
);

-- Create Reservas table
CREATE TABLE IF NOT EXISTS reservas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cancha_id INT NOT NULL,
    cliente_id INT NOT NULL,
    fecha DATE NOT NULL,
    hora_inicio INT NOT NULL,
    precio_final INT NOT NULL,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cancha_id) REFERENCES canchas(id),
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

-- Seed Canchas
INSERT INTO canchas (nombre, tipo_grama, tamano, precio_hora) VALUES 
('Cancha 1', 'Sintética', 'F5', 60000),
('Cancha 2', 'Sintética', 'F5', 60000),
('Cancha 3', 'Sintética', 'F6', 80000),
('Cancha 4', 'Sintética', 'F6', 80000),
('Cancha 5', 'Sintética', 'F6', 80000),
('Cancha 6', 'Sintética', 'F7', 100000),
('Cancha 7', 'Sintética', 'F9', 120000),
('Cancha 8', 'Natural', 'F7', 110000),
('Cancha 9', 'Natural', 'F11', 180000)
ON DUPLICATE KEY UPDATE nombre=nombre;

-- Seed a sample client
INSERT INTO clientes (nombre, telefono, email) VALUES 
('Juan Perez', '555-1234', 'juan@example.com')
ON DUPLICATE KEY UPDATE nombre=nombre;
