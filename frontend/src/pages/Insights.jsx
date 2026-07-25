import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, Cell,
} from "recharts";
import { Award, Image as ImageIcon } from "lucide-react";
import { getModelStats, getDatasetStats } from "../api/client.js";

const MODEL_COLORS = {
  decision_tree: "#94a3b8",
  random_forest: "#16a34a",
  svm: "#0ea5e9",
  xgboost: "#f59e0b",
};

export default function Insights() {
  const [stats, setStats] = useState(null);
  const [datasetStats, setDatasetStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getModelStats(), getDatasetStats()])
      .then(([s, d]) => { setStats(s); setDatasetStats(d); })
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-rose-500">
        {error} — train the model first with <code>python app/ml/train.py</code>.
      </div>
    );
  }
  if (!stats) return <div className="text-center py-20 text-gray-400">Loading model insights...</div>;

  const comparisonData = Object.entries(stats.models).map(([name, m]) => ({
    name: name.replace("_", " "),
    key: name,
    Accuracy: +(m.accuracy * 100).toFixed(2),
    Precision: +(m.precision * 100).toFixed(2),
    Recall: +(m.recall * 100).toFixed(2),
    "F1-Score": +(m.f1_score * 100).toFixed(2),
  }));

  const importanceData = stats.feature_importance
    ? Object.entries(stats.feature_importance)
        .map(([name, value]) => ({ name, value: +(value * 100).toFixed(2) }))
        .sort((a, b) => b.value - a.value)
    : [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Model Insights</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Comparison across {Object.keys(stats.models).length} trained models on {datasetStats?.total_samples} samples.
        </p>
        <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 text-sm font-medium">
          <Award className="w-4 h-4" /> Best Model: {stats.best_model.replace("_", " ")}
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Model Performance Comparison</h2>
        <ResponsiveContainer width="100%" height={360}>
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="Accuracy" fill="#16a34a" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Precision" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Recall" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            <Bar dataKey="F1-Score" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Feature Importance</h2>
          {importanceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={importanceData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={90} />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {importanceData.map((entry, i) => (
                    <Cell key={i} fill="#16a34a" fillOpacity={1 - i * 0.1} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm">Best model does not expose feature importances (e.g. SVM).</p>
          )}
        </div>

        <div className="card p-6">
          <h2 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white mb-4">
            <ImageIcon className="w-4 h-4" /> Confusion Matrix
          </h2>
          <img
            src="/static/models/confusion_matrix.png"
            alt="Confusion matrix of the best model"
            className="rounded-xl w-full border border-gray-100 dark:border-gray-800"
            onError={(e) => { e.target.style.display = "none"; }}
          />
        </div>
      </div>

      <div className="card p-6 overflow-x-auto">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Detailed Metrics Table</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100 dark:border-gray-800">
              <th className="py-2 pr-4">Model</th>
              <th className="py-2 pr-4">Accuracy</th>
              <th className="py-2 pr-4">Precision</th>
              <th className="py-2 pr-4">Recall</th>
              <th className="py-2 pr-4">F1-Score</th>
              <th className="py-2 pr-4">CV Mean Acc.</th>
              <th className="py-2 pr-4">Train Time (s)</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(stats.models).map(([name, m]) => (
              <tr key={name} className={`border-b border-gray-50 dark:border-gray-900 ${name === stats.best_model ? "bg-primary-50 dark:bg-primary-900/20" : ""}`}>
                <td className="py-2 pr-4 capitalize font-medium">{name.replace("_", " ")}</td>
                <td className="py-2 pr-4">{(m.accuracy * 100).toFixed(2)}%</td>
                <td className="py-2 pr-4">{(m.precision * 100).toFixed(2)}%</td>
                <td className="py-2 pr-4">{(m.recall * 100).toFixed(2)}%</td>
                <td className="py-2 pr-4">{(m.f1_score * 100).toFixed(2)}%</td>
                <td className="py-2 pr-4">{m.cv_mean_accuracy ? (m.cv_mean_accuracy * 100).toFixed(2) + "%" : "—"}</td>
                <td className="py-2 pr-4">{m.train_time_seconds?.toFixed(3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
