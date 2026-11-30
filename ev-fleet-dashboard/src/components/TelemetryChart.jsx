import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { fetchRecentTelemetry } from '../services/api';
import { Activity } from 'lucide-react';
import { motion } from 'framer-motion';

const VEHICLES = [
  'EV-1001', 'EV-1002', 'EV-1003', 'EV-1004', 'EV-1005',
  'EV-1006', 'EV-1007', 'EV-1008', 'EV-1009', 'EV-1010',
];

export default function TelemetryChart({ selectedVehicle = 'EV-1001', onSelectVehicle }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const logs = await fetchRecentTelemetry(selectedVehicle);
        const formatted = logs.map((log) => {
          const rawSoc = Number(log.metrics.soc);
          const scaledSoc = rawSoc <= 1 ? rawSoc * 100 : rawSoc;
          return {
            time: new Date(log.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }),
            cellTemp: Number(Number(log.metrics.cellTemp).toFixed(1)),
            soc: Number(scaledSoc.toFixed(1)),
          };
        });
        setData(formatted);
      } catch (err) {
        console.error('Telemetry Error:', err);
      }
    };
    loadData();
    const interval = setInterval(loadData, 2000);
    return () => clearInterval(interval);
  }, [selectedVehicle]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="bg-white/5 backdrop-blur-xl p-6 lg:p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden h-full flex flex-col"
    >
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8 relative z-10">
        <div>
          <h3 className="text-xl font-black text-white flex items-center gap-3">
            <div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400">
              <Activity size={20} />
            </div>
            Live {selectedVehicle} Telemetry
          </h3>
          <p className="text-sm font-medium text-slate-400 mt-2">
            MongoDB Time-Series Stream • 2000ms Poll
          </p>
        </div>

        <div className="flex items-center gap-4">
          {onSelectVehicle && (
            <select
              value={selectedVehicle}
              onChange={(e) => onSelectVehicle(e.target.value)}
              className="bg-slate-900/90 text-cyan-300 text-xs font-bold px-3.5 py-2 rounded-xl border border-cyan-500/30 outline-none focus:border-cyan-400 cursor-pointer"
            >
              {VEHICLES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          )}

          <div className="hidden sm:flex items-center gap-5 bg-black/20 px-4 py-2 rounded-xl border border-white/5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]"></span>
              SoC %
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]"></span>
              Temp °C
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-[300px] w-full relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.55} />
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorSoc" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
            <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                backdropFilter: 'blur(10px)',
                borderRadius: '16px',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
              }}
              itemStyle={{ color: '#fff', fontWeight: 'bold' }}
            />
            <Area
              type="monotone"
              dataKey="soc"
              name="SoC (%)"
              stroke="#22d3ee"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorSoc)"
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="cellTemp"
              name="Cell Temp (°C)"
              stroke="#f43f5e"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorTemp)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}