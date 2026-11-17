require("dotenv").config();
const { createSSHTunnel } = require('./config/sshTunnel');

const db = require('./config/db');
const app = require('./app');

const LOCAL = process.env.LOCAL === 'true';
const PORT = 3000;

async function start() {
    if (!LOCAL) {
        await createSSHTunnel();
        console.log("SSH tunnel established");
    } else {
        console.log("Local mode — skipping SSH tunnel");
    }

    db.getConnection((err) => {
        if (err) throw err;
        console.log("Connected to database");
    })

    app.listen(PORT, () => console.log(`App listening on port ${PORT}`));
}



start();