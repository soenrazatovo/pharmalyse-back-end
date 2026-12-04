const express = require("express")
const router = express.Router()

const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const db = require('../config/db');

const REFRESH_TOKEN_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const REFRESH_TOKEN_LIFESPAN = "7d";
const ACCESS_TOKEN_LIFESPAN = "15m";


router.post('/signup', (req, res) => {
    const { firstname, surname, email, password } = req.body;
    if ( !firstname || !surname || !email || !password) {
        return res.status(400).json({ message: 'Le nom, l’adresse e-mail et le mot de passe sont obligatoires.' });
    }

    const sql = 'SELECT id FROM users WHERE email = ?';
    
    db.query(sql, [email], (err, result) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        // Invalid email
        if (result.length != 0) {
            return res.status(401).json({ message: 'Un compte existe déjà pour cette adresse e-mail.' });
        }

        try {
            const passwordHash = bcrypt.hashSync(password, 12);
            const sqlInsert = 'INSERT INTO users(firstname, surname, email, password) VALUES (?,?,?,?)'

            db.query(sqlInsert, [firstname, surname, email, passwordHash], (err, result) => {
                if (err) {
                    return res.status(500).json({ message: err.message });
                }
                return res.json({ message: 'Compte créé avec succès.'})
            })
        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    });
});

router.post('/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'L’adresse e-mail et le mot de passe sont obligatoires.' });
    }

    const sql = 'SELECT id, firstname, surname, email, role, password FROM users WHERE email = ?';
    
    db.query(sql, [email], (err, result) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        // Invalid email
        if (result.length === 0) {
            return res.status(401).json({ message: 'L’adresse e-mail et/ou le mot de passe sont invalides.' });
        }
        
        try {
            if (!bcrypt.compareSync(password, result[0].password)) {
                return res.status(401).json({ message: 'L’adresse e-mail et/ou le mot de passe sont invalides.' });
            }

            const user = { id: result[0].id, firstname: result[0].firstname, surname: result[0].surname, email: result[0].email, role: result[0].role };

            const accessToken = jwt.sign({ user }, process.env.ACCESS_TOKEN_SECRET, {
                expiresIn: ACCESS_TOKEN_LIFESPAN
            });
            const refreshToken = jwt.sign({ user }, process.env.REFRESH_TOKEN_SECRET, {
                expiresIn: REFRESH_TOKEN_LIFESPAN
            });

            res.cookie('refreshToken', refreshToken, REFRESH_TOKEN_COOKIE_OPTIONS);
            res.json({ message: 'Connexion réussie.', accessToken });
        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    });

});

router.delete('/logout', (req, res) => {
    res.clearCookie('refreshToken', REFRESH_TOKEN_COOKIE_OPTIONS);
    res.json({ message: 'Déconnexion réussie.' });
});

router.post('/refresh', (req, res) => {
    const refreshToken = req.cookies?.refreshToken; // read via cookie-parser
    if (!refreshToken) return res.status(401).json({ message: 'Aucun jeton de renouvellement n’a été fourni.' });

    try {
        const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
        const accessToken = jwt.sign({ user: decoded.user }, process.env.ACCESS_TOKEN_SECRET, {
            expiresIn: ACCESS_TOKEN_LIFESPAN
        });

        res.json({ message: 'Jeton renouvelé avec succès.', accessToken });
    } catch (error) {
        res.clearCookie('refreshToken', REFRESH_TOKEN_COOKIE_OPTIONS);
        res.status(401).json({ message: 'Le jeton de renouvellement est invalide ou expiré.' });
    }
});

module.exports = router