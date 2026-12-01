const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Jeton manquant.' });
    }

    const token = header.split(" ")[1];

    try {
        req.user = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        next();
    } catch {
        return res.status(401).json({ message: "Le jeton est invalide ou expiré." });
    }
}


module.exports = requireAuth;