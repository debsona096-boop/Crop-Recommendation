import React, { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Sparkles } from "lucide-react";

const FIELDS = [
  { name: "nitrogen", label: "Nitrogen (N)", unit: "kg/ha", placeholder: "e.g. 90", min: 0, max: 200 },
  { name: "phosphorus", label: "Phosphorus (P)", unit: "kg/ha", placeholder: "e.g. 42", min: 0, max: 200 },
  { name: "potassium", label: "Potassium (K)", unit: "kg/ha", placeholder: "e.g. 43", min: 0, max: 250 },
  { name: "temperature", label: "Temperature", unit: "°C", placeholder: "e.g. 20.8", min: -10, max: 60 },
  { name: "humidity", label: "Humidity", unit: "%", placeholder: "e.g. 82", min: 0, max: 100 },
  { name: "ph", label: "Soil pH", unit: "", placeholder: "e.g. 6.5", min: 0, max: 14 },
  { name: "rainfall", label: "Rainfall", unit: "mm", placeholder: "e.g. 202.9", min: 0, max: 500 },
];

const SAMPLE_PRESETS = {
  Rice: { nitrogen: 90, phosphorus: 42, potassium: 43, temperature: 20.87, humidity: 82, ph: 6.5, rainfall: 202.9 },
  Coffee: { nitrogen: 101, phosphorus: 28, potassium: 29, temperature: 25.5, humidity: 58.9, ph: 6.8, rainfall: 158.1 },
  Grapes: { nitrogen: 23, phosphorus: 132, potassium: 200, temperature: 23.8, humidity: 81.9, ph: 6.0, rainfall: 69.6 },
};

export default function PredictionForm({ onResult }) {
  const [formData, setFormData] = useState({
    nitrogen: "", phosphorus: "", potassium: "", temperature: "", humidity: "", ph: "", rainfall: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const applyPreset = (preset) => {
    const values = SAMPLE_PRESETS[preset];
    setFormData(Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v)])));
    setErrors({});
  };

  const validate = () => {
    const newErrors = {};
    FIELDS.forEach((field) => {
      const value = formData[field.name];
      if (value === "" || value === null) {
        newErrors[field.name] = "Required";
      } else if (isNaN(Number(value))) {
        newErrors[field.name] = "Must be a number";
      } else if (Number(value) < field.min || Number(value) > field.max) {
        newErrors[field.name] = `Must be between ${field.min} and ${field.max}`;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = Object.fromEntries(
        Object.entries(formData).map(([k, v]) => [k, parseFloat(v)])
      );
      await onResult(payload);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      onSubmit={handleSubmit}
      className="card p-6 sm:p-8"
    >
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Soil & Climate Parameters</h2>
        <div className="flex gap-2 flex-wrap">
          {Object.keys(SAMPLE_PRESETS).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => applyPreset(preset)}
              className="text-xs px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-primary-100 dark:hover:bg-primary-900/40 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
            >
              Try {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {FIELDS.map((field) => (
          <div key={field.name}>
            <label className="label-text">
              {field.label} {field.unit && <span className="text-gray-400">({field.unit})</span>}
            </label>
            <input
              type="number"
              step="any"
              placeholder={field.placeholder}
              value={formData[field.name]}
              onChange={(e) => handleChange(field.name, e.target.value)}
              className={`input-field ${errors[field.name] ? "ring-2 ring-rose-400" : ""}`}
            />
            {errors[field.name] && (
              <p className="text-xs text-rose-500 mt-1">{errors[field.name]}</p>
            )}
          </div>
        ))}
      </div>

      {apiError && (
        <div className="mt-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-sm">
          {apiError}
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary w-full mt-7 flex items-center justify-center gap-2">
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Analyzing...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" /> Predict Best Crop
          </>
        )}
      </button>
    </motion.form>
  );
}
