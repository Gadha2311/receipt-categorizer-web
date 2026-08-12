import React from "react";
import { Routes, Route } from "react-router-dom";
import DashboardPage from "./pages/DashboardPage";
import ScanPage from "./pages/ScanPage";
import ReceiptDetailPage from "./pages/ReceiptDetailPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/scan" element={<ScanPage />} />
      <Route path="/receipt/:id" element={<ReceiptDetailPage />} />
    </Routes>
  );
}
