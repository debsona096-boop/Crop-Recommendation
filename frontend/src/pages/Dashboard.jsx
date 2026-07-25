import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sprout, Database, Cpu, TrendingUp, ArrowRight, FlaskConical } from "lucide-react";
import StatCard from "../components/StatCard.jsx";
import { getDatasetStats, getModelStats } from "../api/client.js";

export default function Dashboard() {
  const [datasetStats, setDatasetStats] = useState(null);
  const [modelStats, setModelStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getDatasetStats(), getModelStats()])
      .then(([ds, ms]) => {
        setDatasetStats(ds);
        setModelStats(ms);
      })
      .catch((err) => setError(err.message));
  }, []);

  const bestModelMetrics = modelStats?.models?.[modelStats.best_model];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <span className="inline-block px-4 py-1.5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 text-sm font-medium mb-4">
          AI-Powered Precision Agriculture
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Grow Smarter with <span className="text-primary-600">AgriSense</span>
        </h1>
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
          Get instant, machine-learning-backed crop recommendations from your soil's NPK values,
          pH, temperature, humidity, and rainfall — complete with fertilizer, irrigation, and
          harvest guidance.
        </p>
        <Link
          to="/predict"
          className="btn-primary inline-flex items-center gap-2 mt-8 text-base"
        >
          Get a Recommendation <ArrowRight className="w-4 h-4" />
        </Link>
      </motion.div>

      {error && (
        <div className="mb-8 p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-sm text-center">
          {error} — make sure the backend API is running and the model has been trained
          (<code>python app/ml/train.py</code>).
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
        <StatCard
          icon={Sprout}
          label="Crops Supported"
          value={datasetStats?.total_crops ?? "—"}
          sublabel="Distinct crop classes"
          color="primary"
        />
        <StatCard
          icon={Database}
          label="Training Samples"
          value={datasetStats?.total_samples ?? "—"}
          sublabel="Soil & climate records"
          color="blue"
        />
        <StatCard
          icon={Cpu}
          label="Best Model"
          value={modelStats?.best_model?.replace("_", " ") ?? "—"}
          sublabel="Auto-selected by F1-score"
          color="amber"
        />
        <StatCard
          icon={TrendingUp}
          label="Model Accuracy"
          value={bestModelMetrics ? `${(bestModelMetrics.accuracy * 100).toFixed(1)}%` : "—"}
          sublabel="On held-out test data"
          color="rose"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <FeatureCard
          icon={FlaskConical}
          title="7 Soil & Climate Inputs"
          description="Nitrogen, Phosphorus, Potassium, Temperature, Humidity, pH, and Rainfall drive every prediction."
        />
        <FeatureCard
          icon={Cpu}
          title="4 ML Models Compared"
          description="Decision Tree, Random Forest, SVM, and XGBoost are trained and benchmarked automatically."
        />
        <FeatureCard
          icon={Sprout}
          title="Actionable Guidance"
          description="Every prediction includes fertilizer, irrigation, harvest timing, and organic farming tips."
        />
      </div>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="card p-6"
    >
      <div className="w-11 h-11 rounded-xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center mb-4">
        <Icon className="w-5 h-5 text-primary-700 dark:text-primary-300" />
      </div>
      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{title}</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </motion.div>
  );
}
