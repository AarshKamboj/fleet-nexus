require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios');
const Telemetry = require('./models/Telemetry');

const app = express();
app.use(express.json());
app.use(cors());

app.post('/api/v1/telemetry/ingest', async (req, res) => {
  try {
    const { vehicleId, soc, soh, voltage, cellTemp, vibration } = req.body;
    let isAnomaly = false;
    let anomalyType = null;

    if (cellTemp > 85.0) {
      isAnomaly = true;
      anomalyType = 'CRITICAL_BATTERY_OVERHEAT';
    } else if (soh < 70.0) {
      isAnomaly = true;
      anomalyType = 'RAPID_DEGRADATION';
    }

    const log = await Telemetry.create({
      vehicleId,
      metrics: { soc, soh, voltage, cellTemp, vibration },
      isAnomaly,
      anomalyType
    });

    if (isAnomaly) {
      axios.post(process.env.SPRING_BOOT_ERP_URL, {
        vehicleId,
        issueDescription: `Automated System Alert: ${anomalyType} detected. Cell Temp: ${cellTemp}°C`,
        priority: 'CRITICAL'
      }, {
        headers: { 'X-Internal-Secret': process.env.SHARED_SECRET }
      }).catch(err => console.error('Webhook payload error (Spring Boot offline):', err.message));
    }

    res.status(201).json({ success: true, logId: log._id, isAnomaly });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/v1/telemetry/:vehicleId/recent', async (req, res) => {
  try {
    const logs = await Telemetry.find({ vehicleId: req.params.vehicleId })
      .sort({ timestamp: -1 })
      .limit(30);
    res.json(logs.reverse());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 4000 });
    console.log('Connected to MongoDB Atlas Telemetry DB');
  } catch (err) {
    console.warn('Atlas unreachable, starting local MongoDB fallback...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    console.log('Connected to Local MongoDB Fallback');
  }

  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`Telemetry Express service running on port ${port}`);
  });
}

startServer();