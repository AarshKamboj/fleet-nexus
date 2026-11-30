const fs = require('fs');
const csv = require('csv-parser');
const axios = require('axios');

const records = [];

// Parse Kaggle CSV file on startup
fs.createReadStream('ev_data.csv')
  .pipe(csv())
  .on('data', (row) => {
    records.push({
      // Generate random EV ID since the CSV tracks raw battery metrics
      vehicleId: 'EV-' + (Math.floor(Math.random() * 10) + 1001),
      soc: parseFloat(row.SoC || row.soc || 80),
      soh: parseFloat(row.SoH || row.soh || 95),
      voltage: parseFloat(row.Battery_Voltage || row.voltage || 400),
      cellTemp: parseFloat(row.Battery_Temperature || row.cell_temp || 35),
      vibration: parseFloat(row.Motor_Vibration || row.vibration || 0.02)
    });
  })
  .on('end', () => {
    console.log(`Loaded ${records.length} Kaggle dataset records into memory.`);
    console.log('Starting live telemetry stream to Express gateway...');

    let idx = 0;
    setInterval(() => {
      if (records.length === 0) return;
      const payload = records[idx % records.length];

      axios.post(${process.env.TELEMETRY_API_URL || 'http://localhost:5000'}/api/v1/telemetry/ingest, payload)
        .then(res => {
          const anomalyTag = res.data.isAnomaly ? 'ðŸš¨ ANOMALY DETECTED' : 'OK';
          console.log(`[KAGGLE STREAM] ${payload.vehicleId} | SoC: ${payload.soc}% | Temp: ${payload.cellTemp}Â°C | Status: ${anomalyTag}`);
        })
        .catch(err => console.error('Streaming error (Express offline):', err.message));

      idx++;
    }, 250);
  });
