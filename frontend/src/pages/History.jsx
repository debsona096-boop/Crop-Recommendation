import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Clock, RefreshCw } from "lucide-react";
import { getHistory } from "../api/client.js";

export default function History() {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getHistory(30)
      .then(setRecords)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Prediction History</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            The most recent predictions served by the API, persisted in SQLite.
          </p>
        </div>
        <button onClick={load} className="btn-primary flex items-center gap-2 text-sm">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {error && (
        <p className="text-center text-rose-500 text-sm mb-6">{error}</p>
      )}

      {!error && records.length === 0 && !loading && (
        <div className="card p-10 text-center text-gray-400">
          No predictions yet. Head to the <a href="/predict" className="text-primary-600 underline">Predict</a> page to make your first one.
        </div>
      )}

      <div className="space-y-3">
        {records.map((r, i) => (
          <motion.div
            key={r.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.02 }}
            className="card p-4 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                <Clock className="w-4 h-4 text-primary-700 dark:text-primary-300" />
              </div>
              <div>
                <p className="font-medium capitalize text-gray-900 dark:text-white">{r.predicted_crop}</p>
                <p className="text-xs text-gray-400">
                  {new Date(r.created_at).toLocaleString()} · {r.model_used.replace("_", " ")}
                </p>
              </div>
            </div>
            <span className="text-sm font-semibold text-primary-600">
              {Math.round(r.confidence * 100)}%
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
