import axios from 'axios';

const TELEMETRY_BASE = import.meta.env.VITE_TELEMETRY_API_URL || 'http://localhost:5000';
const ERP_BASE = import.meta.env.VITE_ERP_API_URL || 'http://localhost:8080';

const FLEET_IDS = [
  'EV-1001', 'EV-1002', 'EV-1003', 'EV-1004', 'EV-1005',
  'EV-1006', 'EV-1007', 'EV-1008', 'EV-1009', 'EV-1010',
];

export const fetchRecentTelemetry = async (vehicleId) => {
  const res = await axios.get(`${TELEMETRY_BASE}/api/v1/telemetry/${vehicleId}/recent`);
  return res.data;
};

export const fetchFleetSummary = async () => {
  try {
    const res = await axios.get(`${TELEMETRY_BASE}/api/v1/telemetry/fleet/summary`);
    return res.data;
  } catch {
    // Fallback if server.js hasn't been restarted with /fleet/summary yet
    const results = await Promise.all(
      FLEET_IDS.map(async (id) => {
        try {
          const res = await axios.get(`${TELEMETRY_BASE}/api/v1/telemetry/${id}/recent`);
          const logs = res.data;
          if (Array.isArray(logs) && logs.length > 0) {
            return logs[logs.length - 1];
          }
        } catch {
          // Ignore individual vehicle fetch failure
        }
        return null;
      })
    );
    return results.filter(Boolean);
  }
};

export const injectThermalAnomaly = async (vehicleId) => {
  const payload = {
    vehicleId,
    soc: 48.5,
    soh: 82.0,
    voltage: 371.4,
    cellTemp: 92.6,
    vibration: 0.094,
  };
  const res = await axios.post(`${TELEMETRY_BASE}/api/v1/telemetry/ingest`, payload);
  return res.data;
};

export const fetchDigitalTwin = async (vehicleId) => {
  const res = await axios.get(`${TELEMETRY_BASE}/api/v1/telemetry/${vehicleId}/digital-twin`);
  return res.data;
};

export const fetchWorkOrders = async () => {
  const res = await axios.get(`${ERP_BASE}/api/v1/work-orders`);
  return res.data;
};

export const updateWorkOrderStatus = async (id, status) => {
  const res = await axios.patch(`${ERP_BASE}/api/v1/work-orders/${id}/status`, { status });
  return res.data;
};