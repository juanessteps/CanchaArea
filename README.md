# Sistema de Reservas - Área Chica

Sistema completo para la gestión de reservas de complejo deportivo.

## Características
-   **Frontend**: React + Vite + Material UI (Dark Theme)
-   **Backend**: Node.js + Express
-   **Base de Datos**: MySQL
-   **Autenticación**: JWT + Roles (Admin/Cliente)

## Requisitos Previos
-   Node.js (v18+)
-   MySQL Server

## Configuración

1.  **Base de Datos**:
    Ejecuta el script `database_setup.sql` en tu servidor MySQL para crear la base de datos y tablas.

2.  **Variables de Entorno**:
    Crea un archivo `.env` en la raíz con:
    ```
    DB_HOST=localhost
    DB_USER=root
    DB_PASS=tu_contraseña
    DB_NAME=Area_Chica
    JWT_SECRET=tu_secreto_seguro
    EMAIL_USER=tu_email@gmail.com
    EMAIL_PASS=tu_password_aplicacion
    ```

3.  **Instalación**:
    ```bash
    # Instalar dependencias del servidor
    npm install

    # Instalar dependencias del cliente
    cd client
    npm install
    ```

## Ejecución

Para iniciar tanto el servidor como el cliente (en terminales separadas):

**Servidor (Backend)**:
```bash
npm start
# Corre en http://localhost:3000
```

**Cliente (Frontend)**:
```bash
cd client
npm run dev
# Corre en http://localhost:5173
```

## Usuarios de Prueba
-   **Admin**: `admin@areachica.com` / `admin123`
