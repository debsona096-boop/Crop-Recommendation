import React, { useState } from "react";
import PredictionForm from "../components/PredictionForm.jsx";
import ResultCard from "../components/ResultCard.jsx";
import { predictCrop } from "../api/client.js";

export default function Predict() {
  const [result, setResult] = useState(null);

  const handleResult = async (payload) => {
    const data = await predictCrop(payload);
    setResult(data);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Crop Prediction</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Enter your soil test results and local climate averages to get an instant recommendation.
        </p>
      </div>

      <PredictionForm onResult={handleResult} />

      <div className="mt-8">
        <ResultCard result={result} />
      </div>
    </div>
  );
}
