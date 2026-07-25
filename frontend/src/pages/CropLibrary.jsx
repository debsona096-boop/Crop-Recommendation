import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Sprout, Beaker, Droplets, Calendar, TrendingUp, ShieldAlert, Leaf, X } from "lucide-react";
import { getAllCrops, getCropDetails } from "../api/client.js";

export default function CropLibrary() {
  const [crops, setCrops] = useState([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getAllCrops().then(setCrops).catch((e) => setError(e.message));
  }, []);

  const openCrop = async (name) => {
    setSelected(name);
    try {
      const data = await getCropDetails(name);
      setDetails(data);
    } catch (e) {
      setError(e.message);
    }
  };

  const filtered = crops.filter((c) => c.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Crop Library</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Explore agronomic details for all {crops.length || "22"} supported crops.
        </p>
      </div>

      <div className="relative max-w-md mx-auto mb-8">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          className="input-field pl-10"
          placeholder="Search crops..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {error && <p className="text-center text-rose-500 text-sm mb-4">{error}</p>}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filtered.map((crop) => (
          <motion.button
            key={crop}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => openCrop(crop)}
            className="card p-5 flex flex-col items-center gap-2 hover:border-primary-300 dark:hover:border-primary-700"
          >
            <div className="w-11 h-11 rounded-xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
              <Sprout className="w-5 h-5 text-primary-700 dark:text-primary-300" />
            </div>
            <span className="capitalize text-sm font-medium text-gray-700 dark:text-gray-200">{crop}</span>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => { setSelected(null); setDetails(null); }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="card max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 relative"
            >
              <button
                onClick={() => { setSelected(null); setDetails(null); }}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X className="w-4 h-4" />
              </button>

              {!details ? (
                <p className="text-gray-400 text-sm">Loading...</p>
              ) : (
                <>
                  <h2 className="text-2xl font-bold capitalize text-gray-900 dark:text-white mb-2">{details.crop}</h2>
                  <p className="text-gray-500 dark:text-gray-400 mb-6">{details.description}</p>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <DetailSection icon={Sprout} title="Growing Tips" items={details.growing_tips} />
                    <DetailSection icon={ShieldAlert} title="Disease Prevention" items={details.disease_prevention} />
                    <DetailSection icon={Leaf} title="Organic Tips" items={details.organic_tips} />
                    <div className="space-y-3">
                      <SingleDetail icon={Beaker} label="Fertilizer" value={details.fertilizer} />
                      <SingleDetail icon={Droplets} label="Irrigation" value={details.irrigation} />
                      <SingleDetail icon={Calendar} label="Harvest Period" value={details.harvest_period} />
                      <SingleDetail icon={TrendingUp} label="Market Demand" value={details.market_demand} />
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailSection({ icon: Icon, title, items }) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white mb-2">
        <Icon className="w-4 h-4 text-primary-600" /> {title}
      </h3>
      <ul className="space-y-1.5">
        {items?.map((item, i) => (
          <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex gap-2">
            <span className="text-primary-500">•</span> {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SingleDetail({ icon: Icon, label, value }) {
  return (
    <div className="flex gap-2">
      <Icon className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />
      <div>
        <p className="text-xs text-gray-400 uppercase">{label}</p>
        <p className="text-sm text-gray-700 dark:text-gray-200">{value}</p>
      </div>
    </div>
  );
}
