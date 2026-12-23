const dotenv = require('dotenv');

dotenv.config();

const app = require('./app');

const PORT = process.env.PORT || 3002;
// Só o backend deve chegar a este serviço. Se correrem em máquinas diferentes, defina HOST e feche a porta ao exterior.
const HOST = process.env.HOST || '127.0.0.1';

app.listen(PORT, HOST, () => {
  console.log(`Server is running on http://${HOST}:${PORT}`);
});
