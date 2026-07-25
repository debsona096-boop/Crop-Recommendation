import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Predict from "./pages/Predict.jsx";
import CropLibrary from "./pages/CropLibrary.jsx";
import Insights from "./pages/Insights.jsx";
import History from "./pages/History.jsx";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col text-gray-900 dark:text-gray-100">
      <Navbar />
      <main className="flex-1 animate-fade-in">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/predict" element={<Predict />} />
          <Route path="/crops" element={<CropLibrary />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
