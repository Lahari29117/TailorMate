
import { useState } from "react";
import {
  Plus,
  ClipboardList,
  CalendarDays,
  Phone,
  X,
  Search,
  User,
} from "lucide-react";
import { useAppData } from "../context/AppDataContext";

export default function Orders() {
  const { customers, orders, addOrder } = useAppData();

  const [showForm, setShowForm] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [shirts, setShirts] = useState(0);
  const [pants, setPants] = useState(0);
  const [delivery, setDelivery] = useState("");
  const [total, setTotal] = useState("");
  const [paid, setPaid] = useState("");

  const selectedCustomer = customers.find(
    (customer) => customer.id === customerId
  );

  const filteredCustomers = customers.filter((customer) => {
    const search = customerSearch.toLowerCase().trim();

    return (
      customer.name?.toLowerCase().includes(search) ||
      customer.phone?.toLowerCase().includes(search)
    );
  });

  function resetForm() {
    setCustomerId("");
    setCustomerSearch("");
    setShirts(0);
    setPants(0);
    setDelivery("");
    setTotal("");
    setPaid("");
    setShowForm(false);
  }

  function handleSubmit(e) {
    e.preventDefault();

    const totalAmount = Number(total);
    const paidAmount = Number(paid);
    const shirtCount = Number(shirts);
    const pantCount = Number(pants);

    if (!customerId || !delivery) {
      alert("Please select a customer and delivery date.");
      return;
    }

    if (
      !Number.isInteger(shirtCount) ||
      !Number.isInteger(pantCount) ||
      shirtCount < 0 ||
      pantCount < 0 ||
      shirtCount + pantCount === 0
    ) {
      alert("Please enter valid shirt and pant quantities.");
      return;
    }

    if (
      total.trim() === "" ||
      paid.trim() === "" ||
      !Number.isFinite(totalAmount) ||
      !Number.isFinite(paidAmount) ||
      totalAmount < 0 ||
      paidAmount < 0 ||
      paidAmount > totalAmount
    ) {
      alert("Please enter valid payment amounts. Paid cannot exceed total.");
      return;
    }

    if (!selectedCustomer) {
      alert("Customer not found.");
      return;
    }

    addOrder({
      customerId,
      customerName: selectedCustomer.name,
      shirts: shirtCount,
      pants: pantCount,
      delivery,
      total: totalAmount,
      paid: paidAmount,
    });

    resetForm();
  }

  function paymentStatus(order) {
    const orderTotal = Number(order.total || 0);
    const orderPaid = Number(order.paid || 0);

    if (orderTotal > 0 && orderPaid >= orderTotal) return "Paid";
    if (orderPaid > 0) return "Partially Paid";
    return "Unpaid";
  }

  function remaining(order) {
    return Math.max(
      0,
      Number(order.total || 0) - Number(order.paid || 0)
    );
  }

  function formatDate(date) {
    if (!date) return "Not specified";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="min-h-screen bg-[#101010] px-4 pb-28 pt-8 text-white sm:px-6 lg:px-10">

      {/* HEADER */}
      <header className="mb-7 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Orders</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage orders and customer payments
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          disabled={customers.length === 0}
          className="flex items-center gap-2 rounded-xl bg-[#D7AD62] px-4 py-3 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={18} />
          New Order
        </button>
      </header>

      {customers.length === 0 && (
        <div className="mb-5 rounded-xl border border-yellow-700/40 bg-yellow-500/10 p-4 text-sm text-yellow-300">
          Add a customer first before creating an order.
        </div>
      )}

      {/* NEW ORDER FORM */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 space-y-4 rounded-2xl border border-zinc-800 bg-[#202020] p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Create New Order</h2>

            <button
              type="button"
              onClick={resetForm}
              aria-label="Close form"
              className="text-zinc-400"
            >
              <X size={20} />
            </button>
          </div>

          {/* CUSTOMER SEARCH */}
          <div>
            <label className="mb-2 block text-sm text-zinc-400">
              Search Customer
            </label>

            {selectedCustomer ? (
              <div className="flex items-center justify-between rounded-xl border border-[#D7AD62]/50 bg-[#101010] p-3">
                <div>
                  <p className="font-semibold">
                    {selectedCustomer.name}
                  </p>
                  <p className="mt-1 text-sm text-zinc-400">
                    {selectedCustomer.phone}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCustomerId("");
                    setCustomerSearch("");
                  }}
                  className="rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300"
                >
                  Change
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 rounded-xl border border-zinc-700 bg-[#101010] px-3">
                  <Search size={18} className="text-[#D7AD62]" />

                  <input
                    type="text"
                    required
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Enter customer name or phone..."
                    className="w-full bg-transparent p-3 text-white outline-none placeholder:text-zinc-500"
                  />
                </div>

                {customerSearch.trim() !== "" && (
                  <div className="mt-2 max-h-48 space-y-2 overflow-y-auto">
                    {filteredCustomers.map((customer) => (
                      <button
                        key={customer.id}
                        type="button"
                        onClick={() => {
                          setCustomerId(customer.id);
                          setCustomerSearch("");
                        }}
                        className="flex w-full items-center gap-3 rounded-xl border border-zinc-800 bg-[#101010] p-3 text-left hover:border-[#D7AD62]"
                      >
                        <User size={18} className="text-[#D7AD62]" />

                        <div>
                          <p className="font-medium">
                            {customer.name}
                          </p>
                          <p className="text-xs text-zinc-400">
                            {customer.phone}
                          </p>
                        </div>
                      </button>
                    ))}

                    {filteredCustomers.length === 0 && (
                      <p className="p-3 text-sm text-zinc-500">
                        No matching customers found.
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* QUANTITIES */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-sm text-zinc-400">
                Number of Shirts
              </label>

              <input
                type="number"
                min="0"
                step="1"
                value={shirts}
                onChange={(e) => setShirts(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-[#101010] p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-zinc-400">
                Number of Pants
              </label>

              <input
                type="number"
                min="0"
                step="1"
                value={pants}
                onChange={(e) => setPants(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-[#101010] p-3"
              />
            </div>
          </div>

          {/* DELIVERY DATE */}
          <div>
            <label className="mb-2 block text-sm text-zinc-400">
              Delivery Date
            </label>

            <input
              required
              type="date"
              value={delivery}
              onChange={(e) => setDelivery(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-[#101010] p-3"
            />
          </div>

          {/* PAYMENT */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-sm text-zinc-400">
                Total Amount (₹)
              </label>

              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-zinc-700 bg-[#101010] p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-zinc-400">
                Paid Amount (₹)
              </label>

              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={paid}
                onChange={(e) => setPaid(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-zinc-700 bg-[#101010] p-3"
              />
            </div>
          </div>

          {/* REMAINING PAYMENT */}
          <div className="rounded-xl bg-[#101010] p-3 text-sm">
            <p className="text-zinc-400">Remaining Amount</p>
            <p className="mt-1 text-lg font-bold text-[#D7AD62]">
              ₹{Math.max(0, Number(total || 0) - Number(paid || 0))}
            </p>
          </div>

          <button
            type="submit"
            disabled={!customerId}
            className="w-full rounded-xl bg-[#D7AD62] p-3 font-semibold text-black disabled:opacity-50"
          >
            Save Order
          </button>
        </form>
      )}

      {/* ORDER COUNT */}
      <div className="mb-5 flex items-center gap-2 text-sm text-zinc-400">
        <ClipboardList size={17} className="text-[#D7AD62]" />
        {orders.length} Total Orders
      </div>

      {/* ORDER CARDS */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[...orders].reverse().map((order) => {
          const customer = customers.find(
            (item) => item.id === order.customerId
          );

          const customerName =
            customer?.name || order.customerName || "Unknown Customer";
          const customerPhone =
            customer?.phone || "Phone not available";
          const status = paymentStatus(order);

          return (
            <div
              key={order.id}
              className="rounded-2xl border border-zinc-800 bg-[#202020] p-5"
            >
              <div className="mb-5">
                <h2 className="text-lg font-semibold">
                  {customerName}
                </h2>

                <p className="mt-1 flex items-center gap-2 text-sm text-zinc-400">
                  <Phone size={14} />
                  {customerPhone}
                </p>
              </div>

              <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#101010] p-3">
                  <p className="text-xs text-zinc-400">Shirts</p>
                  <p className="mt-1 text-xl font-bold">
                    {order.shirts ?? 0}
                  </p>
                </div>

                <div className="rounded-xl bg-[#101010] p-3">
                  <p className="text-xs text-zinc-400">Pants</p>
                  <p className="mt-1 text-xl font-bold">
                    {order.pants ?? 0}
                  </p>
                </div>
              </div>

              <div className="mb-4 flex items-center gap-2 text-sm text-zinc-400">
                <CalendarDays size={16} className="text-[#D7AD62]" />
                Delivery: {formatDate(order.delivery)}
              </div>

              <div className="space-y-3 border-t border-zinc-800 pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Total Amount</span>
                  <span>
                    ₹{Number(order.total || 0).toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-zinc-400">Paid Amount</span>
                  <span className="text-green-400">
                    ₹{Number(order.paid || 0).toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-zinc-400">Remaining Amount</span>
                  <span className="text-red-400">
                    ₹{remaining(order).toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-zinc-800 pt-3">
                  <span className="text-zinc-400">Payment Status</span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      status === "Paid"
                        ? "bg-green-500/10 text-green-400"
                        : status === "Partially Paid"
                        ? "bg-yellow-500/10 text-yellow-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {status}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {orders.length === 0 && (
          <div className="col-span-full py-12 text-center">
            <ClipboardList
              size={35}
              className="mx-auto mb-3 text-zinc-600"
            />
            <p className="text-sm text-zinc-400">No orders yet.</p>
            <p className="mt-1 text-xs text-zinc-500">
              Create your first order using the New Order button.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
