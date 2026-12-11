import { useState } from "react";
import Customers from "./pages/Customers";
import Orders from "./pages/Orders";
import Measurements from "./pages/Measurements";
import Dashboard from "./pages/Dashboard";
import BottomNav from "./components/BottomNav";

function Placeholder({ title }) {
  return (
    <div className="min-h-screen bg-[#101010] px-4 pb-28 pt-8 text-white">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-3 text-sm text-zinc-400">
        This section will be implemented next.
      </p>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("home");

  const renderPage = () => {
    switch (activeTab) {
      case "home":
        return <Dashboard />;

      case "customers":
        return <Customers />;

      case "orders":
        return <Orders />;

      case "measurements":
        return <Measurements />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-[#101010]">
      {renderPage()}

      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
      />
    </div>
  );
}
