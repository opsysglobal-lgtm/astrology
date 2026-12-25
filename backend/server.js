require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { testConnection } = require('./config/db');
const healthRoutes = require('./routes/healthRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const adminRoutes = require('./routes/adminRoutes');
const predictionRoutes = require('./routes/rashiPredictionRoutes');
const birthChartRoutes = require('./routes/birthChartRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json());

app.use('/api', healthRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/birth-chart', birthChartRoutes);

app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON payload' });
  }
  return next(err);
});

app.use('/api', (req, res) => {
  return res.status(404).json({ message: 'API route not found' });
});

app.listen(PORT, async () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  const { connected } = await testConnection();
  if (connected) {
    console.log('MySQL connection verified successfully.');
  } else {
    console.warn('Warning: MySQL connection is not established yet. Check backend/.env configuration.');
  }
});
