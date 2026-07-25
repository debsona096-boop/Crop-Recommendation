import React from "react";
import { Leaf } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 dark:border-gray-800 py-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-400">
        <div className="flex items-center gap-2">
          <Leaf className="w-4 h-4 text-primary-600" />
          <span>AgriSense Crop Recommendation System</span>
        </div>
        <p>Built with React, FastAPI & Scikit-learn — for academic/internship demonstration.</p>
      </div>
    </footer>
  );
}
