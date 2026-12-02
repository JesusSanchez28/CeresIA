require('dotenv').config();
const mysql = require('mysql2');

const db = mysql.createPool({
    host: (process.env.DB_HOST || '127.0.0.1').trim(),
    user: (process.env.DB_USER || 'root').trim(),
    password: (process.env.DB_PASSWORD || '').trim(),
    database: (process.env.DB_NAME || 'ceresia').trim(),
    port: Number((process.env.DB_PORT || '3306').trim()),
    ssl: (process.env.DB_SSL || '').trim() === 'true' ? { rejectUnauthorized: true } : undefined,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

db.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Error al conectar a la base de datos MySQL:', err.code, err.message);
        return;
    }
    console.log('✅ ¡Conectado exitosamente a la base de datos MySQL de CeresIA!');

    const createTablaUsuario = `
        CREATE TABLE IF NOT EXISTS usuario (
            id_usuario INT(11) NOT NULL AUTO_INCREMENT,
            nombre VARCHAR(100) NOT NULL,
            correo VARCHAR(100) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            rol VARCHAR(50) DEFAULT 'Agricultor',
            verificado TINYINT(1) DEFAULT 0,
            codigo_verificacion VARCHAR(10) DEFAULT NULL,
            suelo_preferido VARCHAR(100) DEFAULT 'Franco arcilloso',
            fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id_usuario)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `;

    connection.query(createTablaUsuario, (errCreate) => {
        if (errCreate) {
            console.warn('⚠️ Aviso tabla usuario:', errCreate.message);
        }

        const columnasUsuario = [
            { nombre: 'rol', definicion: "VARCHAR(50) DEFAULT 'Agricultor'" },
            { nombre: 'verificado', definicion: 'TINYINT(1) DEFAULT 0' },
            { nombre: 'codigo_verificacion', definicion: 'VARCHAR(10) DEFAULT NULL' },
            { nombre: 'suelo_preferido', definicion: "VARCHAR(100) DEFAULT 'Franco arcilloso'" }
        ];

        columnasUsuario.forEach(({ nombre, definicion }) => {
            const checkSql = `
                SELECT COUNT(*) AS existe
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = 'usuario'
                  AND COLUMN_NAME = ?
            `;
            connection.query(checkSql, [nombre], (errCheck, rows) => {
                if (!errCheck && rows?.[0]?.existe === 0) {
                    connection.query(`ALTER TABLE usuario ADD COLUMN ${nombre} ${definicion}`, (errAlter) => {
                        if (errAlter) console.warn(`⚠️ Aviso columna ${nombre}:`, errAlter.message);
                    });
                }
            });
        });

        connection.release();
    });
});

module.exports = db;