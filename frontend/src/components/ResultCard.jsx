import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sprout, Droplets, Beaker, Calendar, TrendingUp, ShieldAlert, Leaf, BarChart3,
} from "lucide-react";
import {
  RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis,
} from "recharts";

export default function ResultCard({ result }) {
  if (!result) return null;

  const confidencePct = Math.round(result.confidence * 100);
  const chartData = [{ name: "confidence", value: confidencePct, fill: "#16a34a" }];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div className="card p-6 sm:p-8 bg-gradient-to-br from-primary-600 to-primary-800 text-white border-none">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-32 h-32 relative shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  innerRadius="70%"
                  outerRadius="100%"
                  data={chartData}
                  startAngle={90}
                  endAngle={-270}
                >
                  <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                  <RadialBar background dataKey="value" cornerRadius={12} fill="#ffffff" />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-2xl font-bold">{confidencePct}%</span>
                <span className="text-[10px] uppercase tracking-wide text-primary-100">confidence</span>
              </div>
            </div>
            <div className="text-center sm:text-left">
              <p className="text-primary-100 text-sm uppercase tracking-wide font-medium">Recommended Crop</p>
              <h2 className="text-4xl font-extrabold capitalize mt-1">{result.predicted_crop}</h2>
              <p className="text-primary-100 mt-3 max-w-xl">{result.description}</p>
              <p className="text-xs text-primary-200 mt-3">Model used: {result.model_used.replace("_", " ")}</p>
            </div>
          </div>
        </div>

        {result.top_predictions?.length > 1 && (
          <div className="card p-6">
            <h3 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white mb-4">
              <BarChart3 className="w-4 h-4 text-primary-600" /> Top Alternative Matches
            </h3>
            <div className="space-y-3">
              {result.top_predictions.map((p) => (
                <div key={p.crop} className="flex items-center gap-3">
                  <span className="w-24 capitalize text-sm text-gray-600 dark:text-gray-300">{p.crop}</span>
                  <div className="flex-1 h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full transition-all duration-700"
                      style={{ width: `${p.probability * 100}%` }}
                    />
                  </div>
                  <span className="w-12 text-right text-xs text-gray-400">{Math.round(p.probability * 100)}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <InfoBlock icon={Sprout} title="Growing Tips" items={result.growing_tips} />
          <InfoBlock icon={ShieldAlert} title="Disease Prevention" items={result.disease_prevention} />
          <InfoBlock icon={Leaf} title="Organic Farming Suggestions" items={result.organic_farming_tips} />
          <div className="card p-6 space-y-4">
            <DetailRow icon={Beaker} label="Fertilizer Recommendation" value={result.fertilizer_recommendation} />
            <DetailRow icon={Droplets} label="Irrigation Recommendation" value={result.irrigation_recommendation} />
            <DetailRow icon={Calendar} label="Harvest Period" value={result.harvest_period} />
            <DetailRow icon={TrendingUp} label="Market Demand" value={result.market_demand} />
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function InfoBlock({ icon: Icon, title, items }) {
  return (
    <div className="card p-6">
      <h3 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white mb-3">
        <Icon className="w-4 h-4 text-primary-600" /> {title}
      </h3>
      <ul className="space-y-2">
        {items?.map((item, i) => (
          <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex gap-2">
            <span className="text-primary-500 mt-0.5">•</span> {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex gap-3">
      <div className="w-9 h-9 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-primary-700 dark:text-primary-300" />
      </div>
      <div>
        <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
        <p className="text-sm text-gray-700 dark:text-gray-200 mt-0.5">{value}</p>
      </div>
    </div>
  );
}
