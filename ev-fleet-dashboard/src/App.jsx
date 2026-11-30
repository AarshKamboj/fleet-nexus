import React, { useEffect, useState } from 'react';
import TelemetryChart from './components/TelemetryChart';
import WorkOrderTable from './components/WorkOrderTable';
import EvChargerMap from './components/EvChargerMap';
import EvBusinessHub from './components/EvBusinessHub';
import {
  fetchFleetSummary,
  fetchRecentTelemetry,
  fetchWorkOrders,
  injectThermalAnomaly,
} from './services/api';
import {
  Zap,
  Car,
  Battery,
  ShieldAlert,
  Cpu,
  Wifi,
  Flame,
  Gauge,
  Thermometer,
  Map,
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function App() {
  const [selectedVehicle, setSelectedVehicle] = useState('EV-1001');
  const [fleet, setFleet] = useState([]);
  const [injecting, setInjecting] = useState(false);
  const [toast, setToast] = useState(null);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [stats, setStats] = useState({
    activeUnits: 10,
    avgSoc: '84.2%',
    openWorkOrders: 0,
    erpOnline: true,
    estRangeKm: 310,
    remainingCycles: 1420,
  });

  useEffect(() => {
    const syncMetrics = async () => {
      try {
        const [telemetryLogs, orders, summary] = await Promise.all([
          fetchRecentTelemetry(selectedVehicle),
          fetchWorkOrders(),
          fetchFleetSummary(),
        ]);

        if (Array.isArray(summary)) {
          setFleet(summary);
        }

        let latestSoc = 84.2;
        let latestSoh = 94.0;
        if (telemetryLogs && telemetryLogs.length > 0) {
          const latest = telemetryLogs[telemetryLogs.length - 1].metrics;
          latestSoc = latest.soc <= 1 ? latest.soc * 100 : latest.soc;
          latestSoh = latest.soh <= 1 ? latest.soh * 100 : latest.soh;
        }

        const openCount = Array.isArray(orders)
          ? orders.filter((o) => o.status !== 'RESOLVED').length
          : 0;

        setStats({
          activeUnits: summary.length || 10,
          avgSoc: `${Number(latestSoc).toFixed(1)}%`,
          openWorkOrders: openCount,
          erpOnline: true,
          estRangeKm: Math.round((latestSoc / 100) * (latestSoh / 100) * 380),
          remainingCycles: Math.max(120, Math.round((latestSoh - 60) * 42)),
        });
      } catch (err) {
        setStats((prev) => ({ ...prev, erpOnline: false }));
      }
    };

    syncMetrics();
    const interval = setInterval(syncMetrics, 2500);
    return () => clearInterval(interval);
  }, [selectedVehicle]);

  const handleInjectFault = async () => {
    try {
      setInjecting(true);
      await injectThermalAnomaly(selectedVehicle);
      setToast(`Injected 92.6°C thermal spike into ${selectedVehicle} → ERP Webhook Fired!`);
      setTimeout(() => setToast(null), 4000);
    } catch (err) {
      setToast('Failed to reach Telemetry Service on Port 5000');
      setTimeout(() => setToast(null), 4000);
    } finally {
      setInjecting(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-100 font-sans relative overflow-x-hidden selection:bg-cyan-500/30">
      <div className="fixed inset-0 bg-[#020617] -z-20"></div>
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-cyan-600/20 blur-[120px] rounded-full -z-10 mix-blend-screen"></div>
      <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 blur-[120px] rounded-full -z-10 mix-blend-screen"></div>

      {/* Full-Screen Charger Map View Modal */}
      {mapModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#020617]">
          <EvChargerMap isFullModal={true} onCloseModal={() => setMapModalOpen(false)} />
        </div>
      )}

      {/* Live Notification Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-rose-600/95 text-white text-xs font-bold px-5 py-3.5 rounded-2xl shadow-2xl border border-rose-400/40 backdrop-blur-xl animate-bounce">
          {toast}
        </div>
      )}

      {/* Top Glass Navigation */}
      <motion.header
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="sticky top-0 z-40 mx-4 mt-4 lg:mx-8 lg:mt-6 h-20 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl flex items-center justify-between px-6 shadow-2xl"
      >
        <div className="flex items-center gap-4">
          <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-[0_0_20px_rgba(34,211,238,0.4)]">
            <Cpu size={24} className="text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-cyan-200">
                FleetNexus
              </h1>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                Enterprise
              </span>
            </div>
            <p className="text-xs font-medium text-cyan-400/80 tracking-widest uppercase">
              Predictive Maintenance & EV Network
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Dedicated Map View Button */}
          <button
            onClick={() => setMapModalOpen(true)}
            className="flex items-center gap-2 bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-300 border border-cyan-400/50 px-4 py-2 rounded-xl text-xs font-black tracking-wide transition shadow-[0_0_15px_rgba(34,211,238,0.25)] cursor-pointer"
          >
            Map View
          </button>

          {/* Interactive Demo Trigger */}
          <button
            onClick={handleInjectFault}
            disabled={injecting}
            className="flex items-center gap-2 bg-rose-500/20 hover:bg-rose-500/35 text-rose-300 border border-rose-500/40 px-4 py-2 rounded-xl text-xs font-black tracking-wide transition shadow-[0_0_15px_rgba(244,63,94,0.25)] cursor-pointer"
          >
            <Flame size={15} className="text-rose-400" />
            {injecting ? 'Triggering...' : `Simulate Overheat (${selectedVehicle})`}
          </button>

          <div className="hidden lg:flex items-center gap-2 bg-black/40 border border-white/5 px-4 py-2 rounded-full text-xs font-bold text-slate-300">
            <Wifi
              size={14}
              className={stats.erpOnline ? 'text-emerald-400' : 'text-rose-400'}
            />
            Spring Boot ERP:{' '}
            <span className={stats.erpOnline ? 'text-emerald-400' : 'text-rose-400'}>
              {stats.erpOnline ? 'SYNCED' : 'OFFLINE'}
            </span>
          </div>

          <div className="relative p-3 bg-white/5 border border-white/10 rounded-xl">
            <ShieldAlert size={20} className="text-slate-300" />
            {stats.openWorkOrders > 0 && (
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse"></span>
            )}
          </div>
        </div>
      </motion.header>

      {/* Main Content Grid (Full Width) */}
      <main className="max-w-7xl mx-auto p-4 lg:p-8 mt-2 space-y-8">
        {/* Top 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Active Fleet Nodes"
            value={stats.activeUnits}
            subtext="MongoDB live telemetry streams"
            icon={Car}
            color="cyan"
            delay={0.1}
          />
          <StatCard
            title={`${selectedVehicle} Live SoC`}
            value={stats.avgSoc}
            subtext={`Est. Range: ${stats.estRangeKm} km`}
            icon={Battery}
            color="emerald"
            delay={0.15}
          />
          <StatCard
            title="Predicted Battery RUL"
            value={`${stats.remainingCycles} cyc`}
            subtext="AI degradation life estimate"
            icon={Gauge}
            color="purple"
            delay={0.2}
          />
          <StatCard
            title="Unresolved Work Orders"
            value={stats.openWorkOrders}
            subtext="ACID-persisted in PostgreSQL"
            icon={Zap}
            color="rose"
            delay={0.25}
          />
        </div>

        {/* Charts & Work Order Lifecycle Feed */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2">
            <TelemetryChart
              selectedVehicle={selectedVehicle}
              onSelectVehicle={setSelectedVehicle}
            />
          </div>
          <div className="xl:col-span-1">
            <WorkOrderTable />
          </div>
        </div>

        {/* Full-Width Interactive EV Charging Map */}
        <EvChargerMap onOpenModal={() => setMapModalOpen(true)} />

        {/* Full-Width Sustainability & Smart Depot Charging Hub */}
        <EvBusinessHub />

        {/* Live 10-Vehicle Fleet Matrix */}
        <section className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-2xl">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-5">
            <div>
              <h3 className="text-lg font-black text-white">Live Fleet Matrix</h3>
              <p className="text-xs text-slate-400">
                Click any vehicle node to inspect its real-time telemetry stream
              </p>
            </div>
            <span className="text-xs font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-lg">
              {fleet.length} Units Reporting
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
            {fleet.map((v) => {
              const m = v.metrics || {};
              const socVal = m.soc <= 1 ? m.soc * 100 : m.soc;
              const isHot = m.cellTemp > 85 || v.isAnomaly;
              const isSelected = v.vehicleId === selectedVehicle;

              return (
                <button
                  key={v.vehicleId}
                  onClick={() => setSelectedVehicle(v.vehicleId)}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-500/15 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]'
                      : isHot
                      ? 'bg-rose-950/30 border-rose-500/40 hover:border-rose-400'
                      : 'bg-black/40 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-mono text-xs font-black text-white">{v.vehicleId}</span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isHot ? 'bg-rose-500 animate-ping' : 'bg-emerald-400'
                      }`}
                    ></span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span className="flex items-center gap-1 text-slate-400">
                        <Thermometer size={12} /> Temp
                      </span>
                      <span className={isHot ? 'text-rose-400 font-bold' : 'font-semibold'}>
                        {Number(m.cellTemp || 0).toFixed(1)}°C
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span className="text-slate-400">SoC / SoH</span>
                      <span className="font-semibold">
                        {Number(socVal || 0).toFixed(0)}% / {Number(m.soh || 0).toFixed(0)}%
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400 text-[11px]">
                      <span>Voltage</span>
                      <span>{Number(m.voltage || 0).toFixed(1)}V</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

function StatCard({ title, value, subtext, icon: Icon, color, delay }) {
  const gradients = {
    cyan: 'from-cyan-500/20 to-blue-500/5 border-cyan-500/30 text-cyan-400',
    emerald: 'from-emerald-500/20 to-teal-500/5 border-emerald-500/30 text-emerald-400',
    purple: 'from-purple-500/20 to-indigo-500/5 border-purple-500/30 text-purple-400',
    rose: 'from-rose-500/20 to-pink-500/5 border-rose-500/30 text-rose-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br border backdrop-blur-md p-5 shadow-xl ${gradients[color]}`}
    >
      <div className="relative z-10 flex justify-between items-start">
        <div>
          <p className="text-xs font-bold text-slate-300 tracking-wide">{title}</p>
          <h4 className="text-3xl font-black text-white mt-2">{value}</h4>
          <p className="text-[11px] font-medium mt-1.5 opacity-80">{subtext}</p>
        </div>
        <div className="p-3 rounded-2xl bg-white/10 border border-white/5">
          <Icon size={22} />
        </div>
      </div>
    </motion.div>
  );
}