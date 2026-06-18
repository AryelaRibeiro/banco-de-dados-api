import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { db } from '../config/mysql.js';

const router = express.Router();

router.post('/cadastro', async (req, res) => {

    try {

        const { nome, email, senha } = req.body;

        const [usuarios] = await db.query(
            'SELECT * FROM usuarios WHERE email = ?',
            [email]
        );

        if (usuarios.length > 0) {
            return res.status(400).json({
                erro: 'Email já cadastrado'
            });
        }

        const hash = await bcrypt.hash(senha, 10);

        await db.query(
            'INSERT INTO usuarios(nome,email,senha) VALUES(?,?,?)',
            [nome, email, hash]
        );

        res.status(201).json({
            mensagem: 'Usuário criado'
        });

    } catch (erro) {

        console.error(erro);

        res.status(500).json({
            erro: 'Erro interno'
        });

    }

});

router.post('/login', async (req, res) => {

    try {

        const { email, senha } = req.body;

        const [usuarios] = await db.query(
            'SELECT * FROM usuarios WHERE email = ?',
            [email]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                erro: 'Usuário não encontrado'
            });
        }

        const usuario = usuarios[0];

        const senhaValida =
            await bcrypt.compare(
                senha,
                usuario.senha
            );

        if (!senhaValida) {
            return res.status(401).json({
                erro: 'Senha inválida'
            });
        }

        const token = jwt.sign(
            {
                id: usuario.id,
                email: usuario.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '24h'
            }
        );

        res.json({ token });

    } catch (erro) {

        console.error(erro);

        res.status(500).json({
            erro: 'Erro interno'
        });

    }

});

router.post('/esqueci-senha', async (req, res) => {

    try {

        const token = crypto.randomUUID();

        const expira =
            new Date(Date.now() + 3600000);

        await db.query(
            `UPDATE usuarios
             SET reset_token = ?,
                 reset_expira = ?
             WHERE email = ?`,
            [
                token,
                expira,
                req.body.email
            ]
        );

        res.json({
            mensagem: 'Token gerado',
            token
        });

    } catch (erro) {

        console.error(erro);

        res.status(500).json({
            erro: 'Erro interno'
        });

    }

});

export default router;