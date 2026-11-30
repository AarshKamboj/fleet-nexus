import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Zap,
  Search,
  CheckCircle2,
  Navigation,
  Plug,
  Coffee,
  Maximize2,
  X,
  Layers,
} from 'lucide-react';
import { motion } from 'framer-motion';

const PREFED_CHARGERS = [
  {
    id: 'CHG-01',
    name: 'FleetNexus Superhub — Indirapuram',
    operator: 'Tata Power EZ Charge',
    area: 'Ghaziabad, UP',
    lat: 28.6415,
    lng: 77.3714,
    powerKw: 120,
    type: 'Ultra-Fast DC',
    connectors: ['CCS2', 'CHAdeMO'],
    tariff: '₹16.50 / kWh',
    availableBays: 3,
    totalBays: 4,
    amenities: '24x7 Lounge, Cafe, Wi-Fi',
  },
  {
    id: 'CHG-02',
    name: 'Electronic City Express Plaza',
    operator: 'Statiq Fast Network',
    area: 'Noida Sector 62, UP',
    lat: 28.6271,
    lng: 77.3749,
    powerKw: 60,
    type: 'Fast DC',
    connectors: ['CCS2', 'Type-2'],
    tariff: '₹14.80 / kWh',
    availableBays: 2,
    totalBays: 4,
    amenities: 'Food Court, Restrooms',
  },
  {
    id: 'CHG-03',
    name: 'Delhi-Meerut Expressway Pitstop',
    operator: 'ChargeZone Ultra',
    area: 'Dasna, Ghaziabad',
    lat: 28.6862,
    lng: 77.5034,
    powerKw: 150,
    type: 'Ultra-Fast DC',
    connectors: ['CCS2'],
    tariff: '₹17.20 / kWh',
    availableBays: 1,
    totalBays: 4,
    amenities: 'Highway Diner, Air Fill',
  },
  {
    id: 'CHG-04',
    name: 'Anand Vihar Intercity Transit Hub',
    operator: 'Jio-bp pulse',
    area: 'East Delhi',
    lat: 28.6469,
    lng: 77.316,
    powerKw: 60,
    type: 'Fast DC',
    connectors: ['CCS2', 'GB/T'],
    tariff: '₹15.00 / kWh',
    availableBays: 4,
    totalBays: 6,
    amenities: 'Metro Access, Security',
  },
  {
    id: 'CHG-05',
    name: 'Connaught Place Central Depot',
    operator: 'Tata Power EZ Charge',
    area: 'New Delhi',
    lat: 28.6315,
    lng: 77.2167,
    powerKw: 50,
    type: 'Fast DC',
    connectors: ['CCS2', 'Type-2'],
    tariff: '₹15.50 / kWh',
    availableBays: 0,
    totalBays: 3,
    amenities: 'Covered Parking, Cafe',
  },
  {
    id: 'CHG-06',
    name: 'Cyber Hub Green Corridor',
    operator: 'Statiq Fast Network',
    area: 'Gurugram, Haryana',
    lat: 28.495,
    lng: 77.0895,
    powerKw: 120,
    type: 'Ultra-Fast DC',
    connectors: ['CCS2', 'Type-2'],
    tariff: '₹16.00 / kWh',
    availableBays: 3,
    totalBays: 5,
    amenities: 'Retail Mall, Valet',
  },
  {
    id: 'CHG-07',
    name: 'Noida-Greater Noida Expressway Bay',
    operator: 'ChargeZone Ultra',
    area: 'Sector 137, Noida',
    lat: 28.5085,
    lng: 77.4112,
    powerKw: 60,
    type: 'Fast DC',
    connectors: ['CCS2'],
    tariff: '₹14.20 / kWh',
    availableBays: 2,
    totalBays: 2,
    amenities: '24x7 Convenience Store',
  },
  {
    id: 'CHG-08',
    name: 'Vaishali Metro Park & Charge',
    operator: 'Jio-bp pulse',
    area: 'Ghaziabad, UP',
    lat: 28.6498,
    lng: 77.3398,
    powerKw: 22,
    type: 'AC Destination',
    connectors: ['Type-2'],
    tariff: '₹11.50 / kWh',
    availableBays: 3,
    totalBays: 4,
    amenities: 'Metro Station, CCTV',
  },
];

const TILE_LAYERS = {
  DARK: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    isDark: true,
  },
  STREET: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    isDark: false,
  },
  SATELLITE: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Imagery',
    isDark: false,
  },
};

export default function EvChargerMap({ isFullModal = false, onOpenModal, onCloseModal }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersRef = useRef({});

  const [chargers, setChargers] = useState(PREFED_CHARGERS);
  const [selectedCharger, setSelectedCharger] = useState(PREFED_CHARGERS[0]);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [mapStyle, setMapStyle] = useState('DARK');
  const [reservedId, setReservedId] = useState(null);

  const filteredChargers = chargers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.area.toLowerCase().includes(search.toLowerCase()) ||
      c.operator.toLowerCase().includes(search.toLowerCase());

    if (filter === 'AVAILABLE') return matchesSearch && c.availableBays > 0;
    if (filter === 'ULTRA') return matchesSearch && c.powerKw >= 100;
    return matchesSearch;
  });

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [28.615, 77.33],
      zoom: isFullModal ? 12 : 11,
      zoomControl: true,
    });

    const layerConfig = TILE_LAYERS[mapStyle];
    tileLayerRef.current = L.tileLayer(layerConfig.url, {
      attribution: layerConfig.attribution,
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;

    // Force Leaflet to recalculate container dimensions so no gray tiles appear
    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [isFullModal]);

  // Switch map tile layer dynamically
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
    }
    const layerConfig = TILE_LAYERS[mapStyle];
    tileLayerRef.current = L.tileLayer(layerConfig.url, {
      attribution: layerConfig.attribution,
      maxZoom: 19,
    }).addTo(map);

    map.invalidateSize();
  }, [mapStyle]);

  // Render charger markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    filteredChargers.forEach((hub) => {
      const isSelected = selectedCharger?.id === hub.id;
      const pinColor =
        hub.availableBays === 0
          ? '#f43f5e'
          : hub.availableBays === 1
          ? '#f59e0b'
          : '#10b981';

      const icon = L.divIcon({
        className: 'custom-ev-pin',
        html: `
          <div style="
            width: ${isSelected ? '38px' : '32px'};
            height: ${isSelected ? '38px' : '32px'};
            border-radius: 9999px;
            background: ${pinColor};
            border: ${isSelected ? '3px solid #ffffff' : '3px solid #020617'};
            box-shadow: 0 0 18px ${pinColor};
            display: flex;
            align-items: center;
            justify-content: center;
            color: #020617;
            font-weight: 900;
            font-size: 13px;
            cursor: pointer;
          ">⚡</div>
        `,
        iconSize: [isSelected ? 38 : 32, isSelected ? 38 : 32],
        iconAnchor: [isSelected ? 19 : 16, isSelected ? 19 : 16],
      });

      const marker = L.marker([hub.lat, hub.lng], { icon })
        .addTo(map)
        .bindPopup(
          `<div style="min-width: 200px; padding: 2px;">
            <div style="font-weight: 800; font-size: 13px; color: #ffffff;">${hub.name}</div>
            <div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">${hub.operator} • ${hub.powerKw} kW</div>
            <div style="margin-top: 8px; font-size: 12px; font-weight: 700; color: ${
              hub.availableBays > 0 ? '#34d399' : '#fb7185'
            };">
              ${hub.availableBays}/${hub.totalBays} Bays Free • ${hub.tariff}
            </div>
          </div>`
        );

      marker.on('click', () => {
        setSelectedCharger(hub);
      });

      markersRef.current[hub.id] = marker;
    });
  }, [filteredChargers, selectedCharger]);

  const handleSelectHub = (hub) => {
    setSelectedCharger(hub);
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo([hub.lat, hub.lng], 13, { duration: 1.0 });
      const marker = markersRef.current[hub.id];
      if (marker) marker.openPopup();
    }
  };

  const handleReserveSlot = (hubId) => {
    setChargers((prev) =>
      prev.map((c) => {
        if (c.id === hubId && c.availableBays > 0) {
          const updatedBays = c.availableBays - 1;
          const updated = { ...c, availableBays: updatedBays };
          setSelectedCharger(updated);
          return updated;
        }
        return c;
      })
    );
    setReservedId(hubId);
    setTimeout(() => setReservedId(null), 3000);
  };

  const totalOpenBays = chargers.reduce((acc, c) => acc + c.availableBays, 0);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={
        isFullModal
          ? 'h-full flex flex-col bg-[#020617] p-4 lg:p-6 overflow-hidden'
          : 'w-full bg-white/5 backdrop-blur-xl p-6 lg:p-8 rounded-3xl border border-white/10 shadow-2xl space-y-6'
      }
    >
      {/* Header & Filter Controls */}
      <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            <MapPin size={22} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-xl font-black text-white">
                Public & Fleet EV Charging Network Map
              </h3>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {totalOpenBays} Bays Available Live
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Click any pin or charging hub to inspect connectors, tariffs, and reserve a bay
            </p>
          </div>
        </div>

        {/* Search, Filters & Full-Screen Map Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search area or operator..."
              className="bg-black/40 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-cyan-400"
            />
          </div>

          {[
            { id: 'ALL', label: `All (${chargers.length})` },
            { id: 'AVAILABLE', label: 'Available' },
            { id: 'ULTRA', label: '100kW+ Fast' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400'
                  : 'bg-black/30 text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}

          {/* Map Layer Switcher */}
          <div className="flex items-center bg-black/40 border border-white/10 rounded-xl p-0.5">
            <Layers size={13} className="text-slate-400 mx-2" />
            {['DARK', 'STREET', 'SATELLITE'].map((style) => (
              <button
                key={style}
                onClick={() => setMapStyle(style)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition cursor-pointer ${
                  mapStyle === style
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {style}
              </button>
            ))}
          </div>

          {!isFullModal && onOpenModal && (
            <button
              onClick={onOpenModal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition shadow-[0_0_15px_rgba(34,211,238,0.4)] cursor-pointer"
            >
              <Maximize2 size={14} /> Full Map View
            </button>
          )}

          {isFullModal && onCloseModal && (
            <button
              onClick={onCloseModal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30 transition cursor-pointer"
            >
              <X size={15} /> Close Map View
            </button>
          )}
        </div>
      </div>

      {/* Main Split View: Station Directory (Left) + Map & Spotlight Card (Right) */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 gap-6 ${
          isFullModal ? 'flex-1 min-h-0 pt-4' : ''
        }`}
      >
        {/* Scrollable Station List */}
        <div
          className={`lg:col-span-4 space-y-3 overflow-y-auto pr-1 ${
            isFullModal ? 'h-full' : 'max-h-[460px]'
          }`}
        >
          {filteredChargers.map((hub) => {
            const isSelected = selectedCharger?.id === hub.id;
            return (
              <div
                key={hub.id}
                onClick={() => handleSelectHub(hub)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500/15 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.15)]'
                    : 'bg-black/40 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h4 className="font-bold text-sm text-white">{hub.name}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {hub.operator} • {hub.area}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                      hub.availableBays === 0
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : hub.availableBays === 1
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {hub.availableBays}/{hub.totalBays} Free
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-3 pt-2.5 border-t border-white/5 text-[11px] text-slate-300">
                  <span className="flex items-center gap-1 text-cyan-300 font-bold">
                    <Zap size={12} /> {hub.powerKw} kW
                  </span>
                  <span>{hub.connectors.join(', ')}</span>
                  <span className="ml-auto font-bold text-emerald-300">{hub.tariff}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Leaflet Map + Selected Charger Spotlight */}
        <div className="lg:col-span-8 flex flex-col gap-4 h-full">
          <div
            ref={mapContainerRef}
            className={`w-full rounded-2xl border border-white/15 overflow-hidden z-10 ${
              TILE_LAYERS[mapStyle].isDark ? 'dark-map-tiles' : ''
            } ${isFullModal ? 'flex-1 min-h-[300px]' : 'h-[350px]'}`}
          />

          {/* Selected Charger Details Bar */}
          {selectedCharger && (
            <div className="p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/30 flex flex-wrap justify-between items-center gap-4 shrink-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-cyan-400">
                    {selectedCharger.id}
                  </span>
                  <h4 className="font-black text-white text-sm">{selectedCharger.name}</h4>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Plug size={13} className="text-cyan-400" />
                    {selectedCharger.connectors.join(' / ')} ({selectedCharger.type})
                  </span>
                  <span className="flex items-center gap-1">
                    <Coffee size={13} className="text-purple-400" />
                    {selectedCharger.amenities}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {reservedId === selectedCharger.id ? (
                  <span className="flex items-center gap-1.5 text-xs font-black text-emerald-300 bg-emerald-500/20 border border-emerald-500/40 px-4 py-2 rounded-xl">
                    <CheckCircle2 size={15} /> Bay Reserved!
                  </span>
                ) : (
                  <button
                    disabled={selectedCharger.availableBays === 0}
                    onClick={() => handleReserveSlot(selectedCharger.id)}
                    className={`flex items-center gap-1.5 text-xs font-black px-4 py-2.5 rounded-xl border transition cursor-pointer ${
                      selectedCharger.availableBays === 0
                        ? 'bg-slate-800 text-slate-500 border-white/5 cursor-not-allowed'
                        : 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border-cyan-400/50'
                    }`}
                  >
                    <Navigation size={14} />
                    {selectedCharger.availableBays === 0
                      ? 'Station Full'
                      : `Reserve Charging Bay (${selectedCharger.tariff})`}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}