import dotenv from 'dotenv';
dotenv.config();

import mysql from 'mysql2/promise';

export const db = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE
});

try {
    const conn = await db.getConnection();
    console.log('MySQL conectado!');
    conn.release();
} catch (erro) {
    console.error('Erro MySQL:', erro.message);
}