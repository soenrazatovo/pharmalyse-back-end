require("dotenv").config();

const { createTunnel } = require('tunnel-ssh');

async function createSSHTunnel(srcAddr = 'localhost', srcPort = 3306) {
  const tunnelOptions = { autoClose: true };
  const serverOptions = { port: srcPort };
  const sshOptions = {
    host: process.env.SSH_HOST,
    port: parseInt(process.env.SSH_PORT || 22),
    username: process.env.SSH_USER,
    password: process.env.SSH_PASSWORD
  };
  const forwardOptions = {
    srcAddr,
    srcPort,
    dstAddr: process.env.DB_HOST,   // e.g. '127.0.0.1' (MySQL on the server)
    dstPort: parseInt(process.env.DB_PORT || 3306),
  };

  try {
    await createTunnel(tunnelOptions, serverOptions, sshOptions, forwardOptions);
  } catch (error) {
    if (error.code === 'EADDRINUSE') {
      // tunnel already running, reuse it
      return { srcAddr, srcPort };
    }
    throw error;
  }
  return { srcAddr, srcPort };
}

module.exports = { createSSHTunnel };