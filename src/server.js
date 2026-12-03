
require('dotenv').config();

const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');

const { connectDB } = require('./config/db');
const apiRoutes = require('./routes/api');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Public folder paths
const publicDir = path.join(__dirname, '..', 'public');
const htmlPath = path.join(publicDir, 'index4.html');
const clientScriptPath = path.join(
  publicDir,
  'js',
  'motobond-client.js'
);

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB diagnostic
console.log(
  'Mongo URI loaded:',
  process.env.MONGO_URI?.startsWith('mongodb+srv://')
);

console.log(
  'MongoDB target:',
  process.env.MONGO_URI?.startsWith('mongodb+srv://')
    ? 'MongoDB Atlas'
    : process.env.MONGO_URI?.startsWith('mongodb://')
      ? 'Local MongoDB'
      : 'Unknown / Not configured'
);

// Log API requests
app.use('/api', (req, res, next) => {
  console.log(`[API] ${req.method} ${req.originalUrl}`);
  next();
});

// Favicon
app.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

// Static files
app.use(express.static(publicDir, { index: false }));

// API routes
app.use('/api', apiRoutes);

// Home page
app.get('/', (req, res) => {
  if (!fs.existsSync(htmlPath)) {
    return res
      .status(404)
      .send('Place your index4.html file inside public/index4.html');
  }

  let html = fs.readFileSync(htmlPath, 'utf8');

  if (
    fs.existsSync(clientScriptPath) &&
    !html.includes('/js/motobond-client.js')
  ) {
    const tag = '\n<script src="/js/motobond-client.js"></script>\n';

    html = /<\/body>/i.test(html)
      ? html.replace(/<\/body>/i, `${tag}</body>`)
      : html + tag;
  }

  res.set('Cache-Control', 'no-store');
  return res.type('html').send(html);
});

// Error handler
app.use(errorHandler);

// Start server after MongoDB connects
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Application startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
