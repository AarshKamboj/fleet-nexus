import React, { useEffect, useState } from 'react';
import { fetchWorkOrders } from '../services/api';
import { Database, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function formatDescription(desc) {
  if (!desc) return '';
  return desc.replace(/(\d+\.\d{2,})°C/g, (_, num) => `${Number(num).toFixed(1)}°C`);
}

export default function WorkOrderTable() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await fetchWorkOrders();
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('ERP Error:', err);
      }
    };
    loadOrders();
    const interval = setInterval(loadOrders, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: 0.5 }}
      className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-2xl h-full flex flex-col"
    >
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/10">
        <h3 className="text-lg font-black text-white flex items-center gap-3">
          <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
            <Database size={18} />
          </div>
          Active Work Orders
        </h3>
        <span className="text-xs font-mono font-bold text-purple-300 bg-purple-500/15 border border-purple-500/30 px-2.5 py-1 rounded-lg">
          {orders.length} Total
        </span>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-4 max-h-[340px]">
        <AnimatePresence>
          {orders
            .slice(-6)
            .reverse()
            .map((order) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                whileHover={{ scale: 1.02, x: 4 }}
                className="group relative p-4 rounded-2xl bg-black/40 border border-white/5 hover:border-purple-500/30 hover:bg-purple-500/10 transition-all"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-mono text-xs font-bold text-purple-400 bg-purple-500/10 px-2 py-1 rounded-md">
                    WO-{order.id.toString().padStart(4, '0')}
                  </span>
                  {order.priority === 'CRITICAL' && (
                    <span className="flex items-center gap-1 text-[10px] font-black tracking-widest uppercase bg-rose-500 text-white px-2 py-1 rounded-full shadow-[0_0_10px_rgba(244,63,94,0.6)] animate-pulse">
                      <AlertTriangle size={10} /> Critical
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-white mb-1">{order.vehicleId}</h4>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {formatDescription(order.issueDescription)}
                </p>
              </motion.div>
            ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}