require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const apiRoutes = require('./routes/api');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const publicDir = path.join(__dirname, '..', 'public');
const htmlPath = path.join(publicDir, 'index4.html');
const clientScriptPath = path.join(publicDir, 'js', 'motobond-client.js');

connectDB();

app.use(cors());
app.use(express.json());

// Log API requests & responses in VS Code terminal
app.use('/api', (req, res, next) => {
  console.log(`[API] ${req.method} ${req.originalUrl}`, req.body || {});
  next();
});

app.get('/favicon.ico', (req, res) => res.status(204).end());
app.use(express.static(publicDir, { index: false }));
app.use('/api', apiRoutes);

app.get('/', (req, res) => {
  if (!fs.existsSync(htmlPath)) {
    return res.status(404).send('Place your index4.html file inside public/index4.html');
  }
  let html = fs.readFileSync(htmlPath, 'utf8');
  if (fs.existsSync(clientScriptPath) && !html.includes('/js/motobond-client.js')) {
    const tag = '\n<script src="/js/motobond-client.js"></script>\n';
    html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, `${tag}</body>`) : html + tag;
  }
  res.set('Cache-Control', 'no-store');
  return res.type('html').send(html);
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});