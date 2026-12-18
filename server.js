require('dotenv').config();
const http = require('http');
const path = require('path');
const express = require('express');
const cors = require('cors');

const connectDB = require('./src/src/config/db');
const { initSocket } = require('./src/src/config/socket');
const itemRoutes = require('./src/src/routes/itemRoutes');
const errorHandler = require('./src/src/midllewares/errorHandler');

const app = express();
const server = http.createServer(app);

connectDB();
initSocket(server);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/items', itemRoutes);


app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`DropLive running on http://localhost:${PORT}`);
});