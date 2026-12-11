
import { useState } from "react";
import {
  Plus,
  Users,
  Phone,
  Ruler,
  X,
  ArrowLeft,
  Search,
} from "lucide-react";
import { useAppData } from "../context/AppDataContext";

const shirtFields = [
  ["neck", "Neck"],
  ["chest", "Chest"],
  ["shoulder", "Shoulder"],
  ["sleeve", "Sleeve"],
  ["length", "Shirt Length"],
  ["waist", "Waist"],
  ["cuff", "Cuff"],
];

const pantFields = [
  ["waist", "Waist"],
  ["hip", "Hip"],
  ["thigh", "Thigh"],
  ["knee", "Knee"],
  ["bottom", "Bottom"],
  ["length", "Pant Length"],
  ["inseam", "Inseam"],
];

function MeasurementCard({ title, fields, values, unit }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-[#101010] p-4">
      <h3 className="mb-4 font-semibold text-[#D7AD62]">
        {title}
      </h3>

      <div className="grid grid-cols-2 gap-4">
        {fields.map(([field, label]) => (
          <div key={field}>
            <p className="text-xs text-zinc-500">{label}</p>
            <p className="mt-1 font-medium text-white">
              {values?.[field] !== "" &&
              values?.[field] !== undefined &&
              values?.[field] !== null
                ? `${values[field]} ${unit || "in"}`
                : "—"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Customers() {
  const { customers, addCustomer, measurements } = useAppData();

  const [showForm, setShowForm] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim() || !phone.trim()) return;

    addCustomer({
      name: name.trim(),
      phone: phone.trim(),
    });

    setName("");
    setPhone("");
    setShowForm(false);
  }

  const customerMeasurements = selectedCustomer
    ? measurements
        .filter((item) => item.customerId === selectedCustomer.id)
        .sort(
          (a, b) =>
            new Date(b.date || b.createdAt) -
            new Date(a.date || a.createdAt)
        )
    : [];

  const filteredCustomers = customers.filter((customer) => {
    const search = searchTerm.trim().toLowerCase();

    return (
      customer.name.toLowerCase().includes(search) ||
      customer.phone.toLowerCase().includes(search)
    );
  });

  if (selectedCustomer) {
    return (
      <div className="min-h-screen bg-[#101010] px-4 pb-28 pt-8 text-white sm:px-6 lg:px-10">

        <button
          onClick={() => setSelectedCustomer(null)}
          className="mb-6 flex items-center gap-2 text-sm text-[#D7AD62]"
        >
          <ArrowLeft size={18} />
          Back to Customers
        </button>

        {/* CUSTOMER DETAILS */}
        <div className="mb-7 rounded-2xl border border-zinc-800 bg-[#202020] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#D7AD62]/10 p-3">
              <Users size={25} className="text-[#D7AD62]" />
            </div>

            <div>
              <h1 className="text-2xl font-bold">
                {selectedCustomer.name}
              </h1>

              <p className="mt-1 flex items-center gap-2 text-sm text-zinc-400">
                <Phone size={14} />
                {selectedCustomer.phone}
              </p>
            </div>
          </div>
        </div>

        {/* MEASUREMENTS */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Ruler className="text-[#D7AD62]" size={20} />
              Measurements
            </h2>

            <span className="text-xs text-zinc-500">
              {customerMeasurements.length} records
            </span>
          </div>

          {customerMeasurements.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-[#202020] p-5 text-center text-sm text-zinc-400">
              No measurements saved yet.

              <p className="mt-2 text-xs">
                Add measurements from the Measurements section.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {customerMeasurements.map((record) => (
                <div
                  key={record.id}
                  className="rounded-2xl border border-zinc-800 bg-[#202020] p-4"
                >
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">
                        Measurement Version {record.version || 1}
                      </h3>

                      <p className="mt-1 text-xs text-zinc-500">
                        Last updated:{" "}
                        {new Date(
                          record.updatedAt ||
                          record.date ||
                          record.createdAt
                        ).toLocaleDateString()}
                      </p>
                    </div>

                    <span className="rounded-lg bg-[#D7AD62]/10 px-3 py-1 text-xs text-[#D7AD62]">
                      {record.unit || "in"}
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <MeasurementCard
                      title="Shirt Measurements"
                      fields={shirtFields}
                      values={record.shirt}
                      unit={record.unit}
                    />

                    <MeasurementCard
                      title="Pant Measurements"
                      fields={pantFields}
                      values={record.pant}
                      unit={record.unit}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#101010] px-4 pb-28 pt-8 text-white sm:px-6 lg:px-10">

      {/* HEADER */}
      <header className="mb-7 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Customers</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage your tailoring customers
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-xl bg-[#D7AD62] px-4 py-3 text-sm font-semibold text-black"
        >
          <Plus size={18} />
          Add New
        </button>
      </header>

      {/* ADD CUSTOMER FORM */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 rounded-2xl border border-zinc-800 bg-[#202020] p-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">New Customer</h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-zinc-400"
            >
              <X size={20} />
            </button>
          </div>

          <label className="mb-2 block text-sm text-zinc-400">
            Customer Name
          </label>

          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter customer name"
            className="mb-4 w-full rounded-xl border border-zinc-700 bg-[#101010] p-3 outline-none focus:border-[#D7AD62]"
          />

          <label className="mb-2 block text-sm text-zinc-400">
            Phone Number
          </label>

          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter phone number"
            className="mb-5 w-full rounded-xl border border-zinc-700 bg-[#101010] p-3 outline-none focus:border-[#D7AD62]"
          />

          <button
            type="submit"
            className="w-full rounded-xl bg-[#D7AD62] p-3 font-semibold text-black"
          >
            Save Customer
          </button>
        </form>
      )}

      {/* SEARCH */}
      <div className="relative mb-5">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
        />

        <input
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by name or phone number..."
          className="w-full rounded-xl border border-zinc-800 bg-[#202020] py-3 pl-11 pr-4 text-sm text-white outline-none focus:border-[#D7AD62]"
        />
      </div>

      {/* CUSTOMER COUNT */}
      <div className="mb-5 flex items-center gap-2 text-sm text-zinc-400">
        <Users size={17} className="text-[#D7AD62]" />
        {filteredCustomers.length} Customers
      </div>

      {/* CUSTOMER CARDS */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredCustomers.map((customer) => {
          const customerMeasurements = measurements.filter(
            (item) => item.customerId === customer.id
          );

          const hasShirt = customerMeasurements.some((item) =>
            Object.values(item.shirt || {}).some(
              (value) => value !== "" &&
                value !== null &&
                value !== undefined &&
                Number(value) > 0
            )
          );

          const hasPant = customerMeasurements.some((item) =>
            Object.values(item.pant || {}).some(
              (value) => value !== "" &&
                value !== null &&
                value !== undefined &&
                Number(value) > 0
            )
          );

          return (
            <div
              key={customer.id}
              className="rounded-2xl border border-zinc-800 bg-[#202020] p-5"
            >
              {/* NAME AND PHONE */}
              <div className="mb-5 flex items-start gap-3">
                <div className="rounded-xl bg-[#D7AD62]/10 p-3">
                  <Users size={22} className="text-[#D7AD62]" />
                </div>

                <div>
                  <h2 className="text-lg font-semibold">
                    {customer.name}
                  </h2>

                  <p className="mt-1 flex items-center gap-2 text-sm text-zinc-400">
                    <Phone size={14} />
                    {customer.phone}
                  </p>
                </div>
              </div>

              {/* MEASUREMENT AVAILABILITY */}
              <div className="mb-5 flex items-center justify-between gap-2 border-t border-zinc-800 pt-4">
                <span className="flex items-center gap-2 text-sm text-zinc-400">
                  <Ruler size={16} />
                  Measurements
                </span>

                <div className="flex gap-2">
                  <span
                    className={`rounded-lg px-2 py-1 text-xs ${
                      hasShirt
                        ? "bg-green-500/10 text-green-400"
                        : "bg-zinc-700 text-zinc-400"
                    }`}
                  >
                    Shirt {hasShirt ? "✓" : "—"}
                  </span>

                  <span
                    className={`rounded-lg px-2 py-1 text-xs ${
                      hasPant
                        ? "bg-green-500/10 text-green-400"
                        : "bg-zinc-700 text-zinc-400"
                    }`}
                  >
                    Pant {hasPant ? "✓" : "—"}
                  </span>
                </div>
              </div>

              {/* VIEW DETAILS */}
              <button
                type="button"
                onClick={() => setSelectedCustomer(customer)}
                className="w-full rounded-xl border border-[#D7AD62]/50 bg-[#D7AD62]/10 p-3 text-sm font-semibold text-[#D7AD62] transition hover:bg-[#D7AD62]/20"
              >
                View Customer Details →
              </button>
            </div>
          );
        })}
      </div>

      {filteredCustomers.length === 0 && (
        <div className="py-12 text-center text-sm text-zinc-500">
          {customers.length === 0
            ? "No customers yet. Add your first customer!"
            : "No customers match your search."}
        </div>
      )}
    </div>
  );
}
