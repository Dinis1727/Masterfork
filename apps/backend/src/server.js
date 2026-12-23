const fs = require('node:fs');
const path = require('node:path');

// Tem de correr antes de carregar a aplicação, que lê a JWT_SECRET ao arrancar
const envFile = path.join(__dirname, '../.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const { startServer } = require('./app');

const port = Number.parseInt(process.env.PORT || '3001', 10);
startServer(port);
