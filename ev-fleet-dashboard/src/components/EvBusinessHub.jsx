import React, { useEffect, useState } from 'react';
import {
  Leaf,
  IndianRupee,
  BatteryCharging,
  Clock,
  TreePine,
  Zap,
  CheckCircle2,
  Sliders,
} from 'lucide-react';
import { motion } from 'framer-motion';

const INITIAL_BAYS = [
  { bayId: 'BAY-01', chargerType: '60 kW DC Fast', vehicleId: 'EV-1007', soc: 34, status: 'CHARGING' },
  { bayId: 'BAY-02', chargerType: '60 kW DC Fast', vehicleId: 'EV-1010', soc: 22, status: 'CHARGING' },
  { bayId: 'BAY-03', chargerType: '22 kW AC Depot', vehicleId: null, soc: null, status: 'AVAILABLE' },
  { bayId: 'BAY-04', chargerType: '22 kW AC Depot', vehicleId: null, soc: null, status: 'AVAILABLE' },
];

export default function EvBusinessHub() {
  const [fleetScale, setFleetScale] = useState(25); // Interactive slider for demo
  const [liveKmDriven, setLiveKmDriven] = useState(1480);
  const [bays, setBays] = useState(INITIAL_BAYS);
  const [offPeakMode, setOffPeakMode] = useState(true);

  // Increment live fleet distance smoothly every 2 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveKmDriven((prev) => Number((prev + 1.4).toFixed(1)));
      setBays((prevBays) =>
        prevBays.map((bay) => {
          if (bay.status === 'CHARGING' && bay.soc < 95) {
            return { ...bay, soc: Math.min(95, bay.soc + 1) };
          }
          return bay;
        })
      );
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  // Business Calculations (India Commercial EV vs Diesel Benchmarks)
  // Diesel ~ ₹7.80/km vs EV ~ ₹1.20/km -> ₹6.60 saved per km
  const scaleMultiplier = fleetScale / 10;
  const totalKm = Math.round(liveKmDriven * scaleMultiplier);
  const rupeesSaved = Math.round(totalKm * 6.6);
  // ~0.18 kg CO2 saved per km compared to light commercial diesel
  const co2SavedKg = Math.round(totalKm * 0.18);
  const treesEquivalent = Math.max(1, Math.round(co2SavedKg / 21));
  const carbonCredits = (co2SavedKg / 1000).toFixed(2);

  // Assign idle low-battery vehicles to open depot bays
  const handleAutoSchedule = () => {
    const standbyEvs = [
      { id: 'EV-1005', soc: 42 },
      { id: 'EV-1009', soc: 55 },
    ];
    let idx = 0;
    setBays((prev) =>
      prev.map((bay) => {
        if (bay.status === 'AVAILABLE' && idx < standbyEvs.length) {
          const ev = standbyEvs[idx++];
          return { ...bay, vehicleId: ev.id, soc: ev.soc, status: 'CHARGING' };
        }
        return bay;
      })
    );
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      {/* SECTION 1: Green Sustainability & Diesel Savings Ledger */}
      <div className="bg-white/5 backdrop-blur-xl p-6 lg:p-8 rounded-3xl border border-white/10 shadow-2xl">
        <div className="flex flex-wrap justify-between items-center gap-4 pb-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Leaf size={22} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white">
                Green Fleet ESG & Fuel Savings Ledger
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Live operational ROI comparing electric fleet vs. conventional diesel vehicles
              </p>
            </div>
          </div>

          {/* Interactive Fleet Scale Simulator for Viva */}
          <div className="flex items-center gap-4 bg-black/40 border border-white/10 px-4 py-2.5 rounded-2xl">
            <Sliders size={15} className="text-emerald-400" />
            <div className="text-xs">
              <span className="text-slate-400">Simulate Fleet Size: </span>
              <strong className="text-emerald-300 font-black">{fleetScale} EVs</strong>
            </div>
            <input
              type="range"
              min="10"
              max="500"
              step="10"
              value={fleetScale}
              onChange={(e) => setFleetScale(Number(e.target.value))}
              className="w-28 accent-emerald-400 cursor-pointer"
            />
          </div>
        </div>

        {/* 4 Non-Technical Business KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="p-5 rounded-2xl bg-emerald-950/30 border border-emerald-500/25">
            <div className="flex justify-between items-center text-emerald-400 text-xs font-bold">
              <span>Fuel Cost Saved vs. Diesel</span>
              <IndianRupee size={16} />
            </div>
            <p className="text-3xl font-black text-white mt-2">
              ₹{rupeesSaved.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-emerald-300/80 mt-1">
              Across {totalKm.toLocaleString('en-IN')} zero-emission km
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-cyan-950/30 border border-cyan-500/25">
            <div className="flex justify-between items-center text-cyan-400 text-xs font-bold">
              <span>Tailpipe CO₂ Prevented</span>
              <Leaf size={16} />
            </div>
            <p className="text-3xl font-black text-white mt-2">
              {co2SavedKg.toLocaleString('en-IN')} <span className="text-sm font-normal">kg</span>
            </p>
            <p className="text-[11px] text-cyan-300/80 mt-1">
              Verified ESG sustainability metric
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-teal-950/30 border border-teal-500/25">
            <div className="flex justify-between items-center text-teal-400 text-xs font-bold">
              <span>Equivalent Trees Planted</span>
              <TreePine size={16} />
            </div>
            <p className="text-3xl font-black text-white mt-2">
              {treesEquivalent.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-teal-300/80 mt-1">
              Annual urban carbon absorption
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-purple-950/30 border border-purple-500/25">
            <div className="flex justify-between items-center text-purple-400 text-xs font-bold">
              <span>Carbon Credits Earned</span>
              <Zap size={16} />
            </div>
            <p className="text-3xl font-black text-white mt-2">{carbonCredits} tCO₂e</p>
            <p className="text-[11px] text-purple-300/80 mt-1">
              Eligible for green corporate trading
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 2: Depot Smart Charging Bay & Tariff Scheduler */}
      <div className="bg-white/5 backdrop-blur-xl p-6 lg:p-8 rounded-3xl border border-white/10 shadow-2xl">
        <div className="flex flex-wrap justify-between items-center gap-4 pb-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <BatteryCharging size={22} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white">
                Depot Smart Charging & Tariff Optimizer
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Prevents depot grid overload and schedules charging during low-cost electricity hours
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setOffPeakMode((prev) => !prev)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                offPeakMode
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}
            >
              {offPeakMode
                ? 'Off-Peak Tariff Active (₹4.50/kWh — 48% Cheaper)'
                : 'Peak Daytime Tariff (₹8.80/kWh)'}
            </button>

            <button
              onClick={handleAutoSchedule}
              className="px-4 py-2 rounded-xl text-xs font-black bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 transition cursor-pointer"
            >
              + Auto-Dock Low-Battery EVs
            </button>
          </div>
        </div>

        {/* 4 Visual Depot Charging Bays */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {bays.map((bay) => {
            const isCharging = bay.status === 'CHARGING';
            const minsLeft = isCharging ? Math.max(5, Math.round((85 - bay.soc) * 0.9)) : 0;

            return (
              <div
                key={bay.bayId}
                className={`p-5 rounded-2xl border transition-all ${
                  isCharging
                    ? 'bg-cyan-950/25 border-cyan-500/40'
                    : 'bg-black/40 border-white/10'
                }`}
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="font-mono text-xs font-black text-white">{bay.bayId}</span>
                  <span
                    className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                      isCharging
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {bay.status}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 mb-3">{bay.chargerType}</p>

                {isCharging ? (
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-white">{bay.vehicleId}</span>
                      <span className="font-black text-cyan-300">{bay.soc}% Charged</span>
                    </div>

                    {/* Visual Charge Progress Bar */}
                    <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
                        style={{ width: `${bay.soc}%` }}
                      />
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-1">
                      <Clock size={12} className="text-cyan-400" />
                      <span>Est. {minsLeft} mins to target 85%</span>
                    </div>
                  </div>
                ) : (
                  <div className="py-4 flex flex-col items-center justify-center text-center text-slate-500">
                    <CheckCircle2 size={20} className="text-emerald-400/60 mb-1" />
                    <span className="text-xs font-medium">Ready for Next Vehicle</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}