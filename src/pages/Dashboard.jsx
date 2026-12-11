
import {
  Settings,
  Scissors,
  TrendingUp,
  Users,
  ClipboardList,
  Shirt,
  CalendarDays,
  Wallet,
} from "lucide-react";

import StatCard from "../components/StatCard";
import PriorityCard from "../components/PriorityCard";
import { useAppData } from "../context/AppDataContext";

export default function Dashboard() {
  const { customers, orders } = useAppData();

  const totalCustomers = customers.length;
  const totalOrders = orders.length;

  const totalShirts = orders.reduce(
    (sum, order) => sum + (Number(order.shirts) || 0), 0
  );

  const totalPants = orders.reduce(
    (sum, order) => sum + (Number(order.pants) || 0), 0
  );

  const totalRevenue = orders.reduce(
    (sum, order) => sum + (Number(order.total) || 0), 0
  );

  const totalCollected = orders.reduce(
    (sum, order) => sum + (Number(order.paid) || 0), 0
  );

  const pendingPayments = Math.max(0, totalRevenue - totalCollected);

  const dashboardStats = [
    { title: "Total Customers", value: totalCustomers, icon: "users" },
    { title: "Total Orders", value: totalOrders, icon: "calendar" },
    { title: "Shirts Ordered", value: totalShirts, icon: "shirt" },
    { title: "Pants Ordered", value: totalPants, icon: "shirt" },
    { title: "Total Revenue", value: `₹${totalRevenue.toLocaleString("en-IN")}`, icon: "wallet" },
    { title: "Amount Collected", value: `₹${totalCollected.toLocaleString("en-IN")}`, icon: "wallet" },
    { title: "Pending Payments", value: `₹${pendingPayments.toLocaleString("en-IN")}`, icon: "wallet" },
  ];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const priorityDeliveries = orders
    .filter((order) => {
      if (!order.delivery) return false;
      const date = new Date(`${order.delivery}T00:00:00`);
      return !Number.isNaN(date.getTime()) && date >= today;
    })
    .sort(
      (a, b) =>
        new Date(`${a.delivery}T00:00:00`) -
        new Date(`${b.delivery}T00:00:00`)
    )
    .map((order) => {
      const customer = customers.find(
        (item) => item.id === order.customerId
      );

      const deliveryDate = new Date(`${order.delivery}T00:00:00`);

      return {
        ...order,
        customerName: customer?.name || order.customerName || "Unknown Customer",
        phone: customer?.phone || "",
        status:
          deliveryDate.getTime() === today.getTime()
            ? "Due Today"
            : "Upcoming",
      };
    });

  const dueTodayCount = priorityDeliveries.filter(
    (order) => order.status === "Due Today"
  ).length;

  return (
    <div className="min-h-screen bg-[#101010] px-4 pb-28 pt-6 text-white sm:px-6 lg:px-10">

      <header className="mb-8 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Scissors className="text-[#D7AD62]" size={22} />
            <h1 className="text-2xl font-bold tracking-wide">
              Relax Tailors
            </h1>
          </div>
          <p className="mt-2 text-sm text-zinc-400">
            Your tailoring shop dashboard
          </p>
        </div>

        <button
          aria-label="Settings"
          className="rounded-xl border border-zinc-800 bg-[#202020] p-3 text-zinc-300 hover:text-[#D7AD62]"
        >
          <Settings size={21} />
        </button>
      </header>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Shop Overview</h2>
          <span className="text-xs text-zinc-500">Live Data</span>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {dashboardStats.map((stat) => (
            <StatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
            />
          ))}
        </div>
      </section>

      <section className="mt-9">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">
              Priority Deliveries
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Your upcoming customer deliveries
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-full bg-[#D7AD62]/10 px-3 py-2 text-xs text-[#D7AD62]">
            <TrendingUp size={14} />
            {dueTodayCount} Due Today
          </div>
        </div>

        {priorityDeliveries.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-[#202020] p-6 text-center">
            <p className="text-sm text-zinc-400">
              No upcoming deliveries.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {priorityDeliveries.map((order) => (
              <PriorityCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
