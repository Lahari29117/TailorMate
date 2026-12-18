
import { useState } from "react";
import {
  Camera,
  Search,
  User,
  Phone,
  Image,
  RefreshCw,
  Loader2,
  Ruler,
} from "lucide-react";
import {
  Camera as CapacitorCamera,
  CameraResultType,
  CameraSource,
} from "@capacitor/camera";
import { useAppData } from "../context/AppDataContext";

export default function Measurements() {
  const {
    customers,
    measurements,
    addMeasurement,
    updateMeasurement,
  } = useAppData();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [capturing, setCapturing] = useState(false);

  const selectedCustomer = customers.find(
    (customer) => customer.id === selectedCustomerId
  );

  const filteredCustomers = customers.filter((customer) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      customer.name?.toLowerCase().includes(search) ||
      customer.phone?.toLowerCase().includes(search)
    );
  });

  const photoRecord = measurements.find(
    (measurement) =>
      measurement.customerId === selectedCustomerId &&
      measurement.photoDataUrl
  );

  async function capturePhoto() {
    if (!selectedCustomer) {
      alert("Please select a customer first.");
      return;
    }

    try {
      setCapturing(true);

      const photo = await CapacitorCamera.getPhoto({
        quality: 60,
        width: 1200,
        height: 1200,
        correctOrientation: true,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });

      if (!photo.dataUrl) {
        throw new Error("Camera did not return an image.");
      }

      const photoDataUrl = photo.dataUrl;

      if (photoRecord) {
        updateMeasurement(photoRecord.id, {
          photoDataUrl,
          customerName: selectedCustomer.name,
          updatedAt: new Date().toISOString(),
        });
      } else {
        addMeasurement({
          customerId: selectedCustomer.id,
          customerName: selectedCustomer.name,
          photoDataUrl,
          date: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }

      alert(
        photoRecord
          ? "Measurement photo updated successfully!"
          : "Measurement photo saved successfully!"
      );
    } catch (error) {
      console.error("Camera error:", error);

      if (error?.message !== "User cancelled photos app") {
        alert(
          "Unable to capture photo. Please allow camera permission and try again."
        );
      }
    } finally {
      setCapturing(false);
    }
  }

  function formatDate(date) {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="min-h-screen bg-[#101010] px-4 pb-28 pt-8 text-white sm:px-6 lg:px-10">

      {/* HEADER */}
      <header className="mb-7">
        <h1 className="text-2xl font-bold">Measurements</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Save customer measurement records using photos
        </p>
      </header>

      {/* SEARCH */}
      <div className="mb-6">
        <label className="mb-2 block text-sm text-zinc-400">
          Search Customer
        </label>

        <div className="flex items-center gap-3 rounded-xl border border-zinc-700 bg-[#202020] px-4">
          <Search size={19} className="text-[#D7AD62]" />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSelectedCustomerId("");
            }}
            placeholder="Search by name or phone number..."
            className="w-full bg-transparent py-4 text-white outline-none placeholder:text-zinc-500"
          />
        </div>
      </div>

      {/* CUSTOMER SEARCH RESULTS */}
      {!selectedCustomerId && (
        <div className="mb-6 space-y-3">
          {filteredCustomers.map((customer) => (
            <button
              key={customer.id}
              type="button"
              onClick={() => setSelectedCustomerId(customer.id)}
              className="flex w-full items-center justify-between rounded-xl border border-zinc-800 bg-[#202020] p-4 text-left transition hover:border-[#D7AD62]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D7AD62]/10 text-[#D7AD62]">
                  <User size={20} />
                </div>

                <div>
                  <p className="font-semibold">{customer.name}</p>
                  <p className="mt-1 flex items-center gap-2 text-sm text-zinc-400">
                    <Phone size={13} />
                    {customer.phone}
                  </p>
                </div>
              </div>

              <span className="text-sm text-[#D7AD62]">
                Select →
              </span>
            </button>
          ))}

          {customers.length === 0 && (
            <div className="rounded-xl border border-zinc-800 bg-[#202020] p-6 text-center text-sm text-zinc-400">
              Add a customer first to save measurements.
            </div>
          )}

          {customers.length > 0 && filteredCustomers.length === 0 && (
            <p className="py-8 text-center text-sm text-zinc-500">
              No customers found.
            </p>
          )}
        </div>
      )}

      {/* SELECTED CUSTOMER */}
      {selectedCustomer && (
        <div className="space-y-5">

          <div className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-[#202020] p-4">
            <div>
              <p className="text-xs text-zinc-400">Selected Customer</p>
              <h2 className="mt-1 text-lg font-semibold">
                {selectedCustomer.name}
              </h2>
              <p className="mt-1 flex items-center gap-2 text-sm text-zinc-400">
                <Phone size={13} />
                {selectedCustomer.phone}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedCustomerId("")}
              className="rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300"
            >
              Change
            </button>
          </div>

          {/* PHOTO SECTION */}
          <div className="rounded-2xl border border-zinc-800 bg-[#202020] p-5">

            <div className="mb-4 flex items-center gap-2">
              <Ruler size={19} className="text-[#D7AD62]" />
              <h3 className="font-semibold">
                Measurement Record
              </h3>
            </div>

            {photoRecord?.photoDataUrl ? (
              <div>
                <div className="overflow-hidden rounded-xl border border-zinc-700 bg-[#101010]">
                  <img
                    src={photoRecord.photoDataUrl}
                    alt={`${selectedCustomer.name}'s measurement record`}
                    className="max-h-[500px] w-full object-contain"
                  />
                </div>

                <div className="mt-4 text-xs text-zinc-400">
                  Last updated:{" "}
                  {formatDate(
                    photoRecord.updatedAt || photoRecord.date
                  )}
                </div>

                <button
                  type="button"
                  onClick={capturePhoto}
                  disabled={capturing}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D7AD62] p-3 font-semibold text-black disabled:opacity-50"
                >
                  {capturing ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <RefreshCw size={18} />
                  )}

                  {capturing ? "Opening Camera..." : "Change Photo"}
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-zinc-700 bg-[#101010] px-5 py-10 text-center">
                <Image
                  size={42}
                  className="mx-auto mb-3 text-zinc-600"
                />

                <p className="font-medium">
                  No measurement photo saved
                </p>

                <p className="mt-2 text-sm text-zinc-500">
                  Capture a photo of the customer's paper measurement record.
                </p>

                <button
                  type="button"
                  onClick={capturePhoto}
                  disabled={capturing}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D7AD62] p-3 font-semibold text-black disabled:opacity-50"
                >
                  {capturing ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Camera size={18} />
                  )}

                  {capturing ? "Opening Camera..." : "Take Measurement Photo"}
                </button>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
