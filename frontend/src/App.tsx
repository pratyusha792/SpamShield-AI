import { Route, Routes, Navigate } from "react-router-dom";
import { AppLayout, PublicLayout } from "./components/Layout";
import Landing from "./pages/Landing";
import About from "./pages/About";
import { Login, Signup } from "./pages/Auth";
import Detector from "./pages/Detector";
import Dashboard from "./pages/Dashboard";
import HistoryPage from "./pages/History";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} /><Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} /><Route path="/signup" element={<Signup />} />
      </Route>
      <Route element={<AppLayout />}>
        <Route path="/detector" element={<Detector />} /><Route path="/dashboard" element={<Dashboard />} /><Route path="/history" element={<HistoryPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
