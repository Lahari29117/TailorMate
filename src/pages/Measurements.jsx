
import { useState } from "react";
import {
  Plus,
  Ruler,
  X,
  Search,
  Pencil,
  History,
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

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function MeasurementGroup({ title, fields, values, unit }) {
  return (
    <div className="rounded-xl bg-[#101010] p-4">
      <h3 className="mb-3 font-semibold text-[#D7AD62]">
        {title}
      </h3>

      <div className="grid grid-cols-2 gap-3">
        {fields.map(([field, label]) => (
          <div key={field}>
            <p className="text-xs text-zinc-400">{label}</p>
            <p className="mt-1 font-medium text-white">
              {values?.[field] !== undefined &&
              values?.[field] !== ""
                ? `${values[field]} ${unit}`
                : "—"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Measurements() {
  const { customers, measurements, addMeasurement } = useAppData();

  const [showForm, setShowForm] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [unit, setUnit] = useState("inches");
  const [shirt, setShirt] = useState({});
  const [pant, setPant] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  const [editingRecord, setEditingRecord] = useState(null);
  const [editingType, setEditingType] = useState("");

  function updateMeasurement(type, field, value) {
    const setter = type === "shirt" ? setShirt : setPant;

    setter((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function resetForm() {
    setCustomerId("");
    setShirt({});
    setPant({});
    setUnit("inches");
    setShowForm(false);
    setEditingRecord(null);
    setEditingType("");
  }

  function hasValues(values) {
    return Object.values(values || {}).some(
      (value) => value !== "" && value !== undefined && Number(value) > 0
    );
  }

  function saveMeasurements(e) {
    e.preventDefault();

    const selectedCustomer = customers.find(
      (customer) => customer.id === customerId
    );

    if (!selectedCustomer) {
      alert("Please select a customer.");
      return;
    }

    if (!hasValues(shirt) && !hasValues(pant)) {
      alert("Enter at least one measurement.");
      return;
    }

    const previousVersions = measurements.filter(
      (item) => item.customerId === customerId
    );

    const now = new Date().toISOString();

    addMeasurement({
      customerId,
      customerName: selectedCustomer.name,
      unit,
      shirt: { ...shirt },
      pant: { ...pant },
      version: previousVersions.length + 1,
      date: now,
      updatedAt: now,
    });

    resetForm();
  }

  function openEdit(record, type) {
    setEditingRecord(record);
    setEditingType(type);
    setCustomerId(record.customerId);
    setUnit(record.unit || "inches");

    setShirt(
      type === "shirt"
        ? { ...(record.shirt || {}) }
        : { ...(record.shirt || {}) }
    );

    setPant(
      type === "pant"
        ? { ...(record.pant || {}) }
        : { ...(record.pant || {}) }
    );

    setShowForm(false);
  }

  function saveEditedMeasurement(e) {
    e.preventDefault();

    if (!editingRecord || !editingType) return;

    const selectedCustomer = customers.find(
      (customer) => customer.id === editingRecord.customerId
    );

    if (!selectedCustomer) {
      alert("Customer not found.");
      return;
    }

    const editedValues = editingType === "shirt" ? shirt : pant;

    if (!hasValues(editedValues)) {
      alert("Enter at least one measurement.");
      return;
    }

    const previousVersions = measurements.filter(
      (item) => item.customerId === editingRecord.customerId
    );

    const now = new Date().toISOString();

    addMeasurement({
      customerId: editingRecord.customerId,
      customerName: selectedCustomer.name,
      unit,
      shirt: { ...shirt },
      pant: { ...pant },
      version: previousVersions.length + 1,
      date: now,
      updatedAt: now,
      editedType: editingType,
      previousVersion: editingRecord.version || previousVersions.length,
    });

    resetForm();
  }

  // Search by customer name or phone number.
  const filteredMeasurements = [...measurements]
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.date || b.createdAt || 0) -
        new Date(a.updatedAt || a.date || a.createdAt || 0)
    )
    .filter((record) => {
      const search = searchTerm.trim().toLowerCase();

      if (!search) return true;

      const customer = customers.find(
        (item) => item.id === record.customerId
      );

      const customerName = (
        customer?.name || record.customerName || ""
      ).toLowerCase();

      const customerPhone = (
        customer?.phone || ""
      ).toLowerCase();

      return (
        customerName.includes(search) ||
        customerPhone.includes(search)
      );
    });

  const isEditing = Boolean(editingRecord);

  return (
    <div className="min-h-screen bg-[#101010] px-4 pb-28 pt-8 text-white sm:px-6 lg:px-10">

      {/* HEADER */}
      <header className="mb-7 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Measurements</h1>
          <p className="mt-1 text-sm text-zinc-400">
            View and manage customer measurements
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          disabled={customers.length === 0}
          className="flex items-center gap-2 rounded-xl bg-[#D7AD62] px-4 py-3 text-sm font-semibold text-black disabled:opacity-40"
        >
          <Plus size={18} />
          Add
        </button>
      </header>

      {/* CUSTOMER WARNING */}
      {customers.length === 0 && (
        <div className="mb-5 rounded-xl border border-yellow-700/40 bg-yellow-500/10 p-4 text-sm text-yellow-300">
          Add a customer first before recording measurements.
        </div>
      )}

      {/* ADD / EDIT FORM */}
      {(showForm || isEditing) && (
        <form
          onSubmit={isEditing ? saveEditedMeasurement : saveMeasurements}
          className="mb-6 space-y-5 rounded-2xl border border-zinc-800 bg-[#202020] p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">
                {isEditing
                  ? `Edit ${editingType === "shirt" ? "Shirt" : "Pant"} Measurements`
                  : "New Measurement Record"}
              </h2>

              {isEditing && (
                <p className="mt-1 text-xs text-zinc-400">
                  Saving creates a new version and keeps the old record.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={resetForm}
              aria-label="Close form"
              className="text-zinc-400"
            >
              <X size={20} />
            </button>
          </div>

          {/* CUSTOMER */}
          <div>
            <label className="mb-2 block text-sm text-zinc-400">
              Customer
            </label>

            <select
              required
              disabled={isEditing}
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-[#101010] p-3 text-white disabled:opacity-70"
            >
              <option value="">Choose a customer</option>

              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} - {customer.phone}
                </option>
              ))}
            </select>
          </div>

          {/* UNIT */}
          <div>
            <label className="mb-2 block text-sm text-zinc-400">
              Measurement Unit
            </label>

            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-[#101010] p-3 text-white"
            >
              <option value="inches">Inches</option>
              <option value="cm">Centimeters</option>
            </select>
          </div>

          {/* SHIRT MEASUREMENTS */}
          {(!isEditing || editingType === "shirt") && (
            <div className="rounded-xl border border-zinc-800 p-4">
              <h3 className="mb-4 font-semibold text-[#D7AD62]">
                Shirt Measurements
              </h3>

              <div className="grid grid-cols-2 gap-3">
                {shirtFields.map(([field, label]) => (
                  <div key={field}>
                    <label className="mb-1 block text-xs text-zinc-400">
                      {label}
                    </label>

                    <input
                      type="text"
                      inputMode="decimal"
                      value={shirt[field] ?? ""}
                      onChange={(e) =>
                        updateMeasurement("shirt", field, e.target.value)
                      }
                      placeholder="Enter value"
                      className="w-full rounded-lg border border-zinc-700 bg-[#101010] p-2.5 text-white outline-none focus:border-[#D7AD62]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PANT MEASUREMENTS */}
          {(!isEditing || editingType === "pant") && (
            <div className="rounded-xl border border-zinc-800 p-4">
              <h3 className="mb-4 font-semibold text-[#D7AD62]">
                Pant Measurements
              </h3>

              <div className="grid grid-cols-2 gap-3">
                {pantFields.map(([field, label]) => (
                  <div key={field}>
                    <label className="mb-1 block text-xs text-zinc-400">
                      {label}
                    </label>

                    <input
                      type="text"
                      inputMode="decimal"
                      value={pant[field] ?? ""}
                      onChange={(e) =>
                        updateMeasurement("pant", field, e.target.value)
                      }
                      placeholder="Enter value"
                      className="w-full rounded-lg border border-zinc-700 bg-[#101010] p-2.5 text-white outline-none focus:border-[#D7AD62]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#D7AD62] p-3 font-semibold text-black"
          >
            {isEditing ? "Save New Version" : "Save Measurements"}
          </button>
        </form>
      )}

      {/* SEARCH */}
      <div className="mb-5 space-y-4">
        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <Ruler size={17} className="text-[#D7AD62]" />
          {filteredMeasurements.length} Measurement Records
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-[#202020] px-3">
          <Search size={19} className="shrink-0 text-zinc-400" />

          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by customer name or phone number..."
            className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-zinc-500"
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Clear search"
              className="text-zinc-400 hover:text-white"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* MEASUREMENT RECORDS */}
      <div className="grid gap-4 xl:grid-cols-2">
        {filteredMeasurements.map((record) => {
          const customer = customers.find(
            (item) => item.id === record.customerId
          );

          const customerName =
            customer?.name || record.customerName || "Unknown Customer";

          const lastUpdated =
            record.updatedAt || record.date || record.createdAt;

          return (
            <div
              key={record.id}
              className="rounded-2xl border border-zinc-800 bg-[#202020] p-5"
            >
              {/* CUSTOMER DETAILS */}
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">
                    {customerName}
                  </h2>

                  <p className="mt-1 text-xs text-zinc-500">
                    Last updated: {formatDate(lastUpdated)}
                  </p>

                  <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500">
                    <History size={13} />
                    Version {record.version || 1}
                  </p>
                </div>

                <span className="rounded-lg bg-[#D7AD62]/10 px-3 py-1 text-xs text-[#D7AD62]">
                  {record.unit || "inches"}
                </span>
              </div>

              {/* SHIRT AND PANT */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <MeasurementGroup
                    title="Shirt"
                    fields={shirtFields}
                    values={record.shirt || {}}
                    unit={record.unit || "inches"}
                  />

                  <button
                    onClick={() => openEdit(record, "shirt")}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D7AD62]/40 bg-[#D7AD62]/10 p-2.5 text-sm font-medium text-[#D7AD62] hover:bg-[#D7AD62]/20"
                  >
                    <Pencil size={15} />
                    Edit Shirt
                  </button>
                </div>

                <div>
                  <MeasurementGroup
                    title="Pant"
                    fields={pantFields}
                    values={record.pant || {}}
                    unit={record.unit || "inches"}
                  />

                  <button
                    onClick={() => openEdit(record, "pant")}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D7AD62]/40 bg-[#D7AD62]/10 p-2.5 text-sm font-medium text-[#D7AD62] hover:bg-[#D7AD62]/20"
                  >
                    <Pencil size={15} />
                    Edit Pant
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredMeasurements.length === 0 && (
          <p className="col-span-full py-10 text-center text-sm text-zinc-500">
            {searchTerm
              ? "No matching customer or measurement records found."
              : "No measurements recorded yet."}
          </p>
        )}
      </div>
    </div>
  );
}
