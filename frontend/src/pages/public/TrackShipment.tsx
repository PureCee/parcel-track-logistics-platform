import { useState } from "react";
import { AxiosError } from "axios";
import api from "../../services/api";
import type { ShipmentStatus } from "../../types";
import { Search, Package, Clock, CheckCircle } from "lucide-react";

interface TrackingEvent {
  status: ShipmentStatus;
  description: string;
  createdAt: string;
}

interface TrackingResult {
  trackingNumber: string;
  status: ShipmentStatus;
  deliveryOption: string;
  createdAt: string;
  updatedAt: string;
  history: TrackingEvent[];
}

const TrackShipment = () => {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [shipment, setShipment] = useState<TrackingResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!trackingNumber.trim()) {
      setError("Please enter a tracking number.");
      return;
    }

    setLoading(true);
    setError("");
    setShipment(null);

    try {
      const response = await api.get(
        `/shipments/track/${encodeURIComponent(trackingNumber.trim())}`,
      );

      setShipment({
        ...response.data.shipment,
        history: response.data.trackingHistory ?? [],
      });
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;

      setError(
        axiosError.response?.data?.message ||
          "Unable to find this shipment. Please check your tracking number.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <Package className="mx-auto mb-4 h-12 w-12 text-purple-700" />

          <h1 className="text-3xl font-bold text-gray-800">
            Track Your Parcel
          </h1>

          <p className="mt-3 text-gray-500">
            Enter your tracking number to check your delivery progress.
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="flex flex-col gap-3 rounded-xl bg-white p-5 shadow-sm sm:flex-row"
        >
          <input
            type="text"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder="Enter tracking number"
            className="flex-1 rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
          />

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white transition hover:bg-purple-800 disabled:opacity-60"
          >
            <Search size={18} />
            {loading ? "Tracking..." : "Track Parcel"}
          </button>
        </form>

        {error && (
          <div className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {shipment && (
          <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row">
              <div>
                <p className="text-sm text-gray-500">Tracking Number</p>

                <h2 className="mt-1 text-lg font-bold text-gray-800">
                  {shipment.trackingNumber}
                </h2>
              </div>

              <div>
                <p className="text-sm text-gray-500">Current Status</p>

                <span className="mt-1 inline-block rounded-full bg-purple-100 px-3 py-1 text-sm font-semibold text-purple-700">
                  {shipment.status}
                </span>
              </div>
            </div>

            <div className="mb-6 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-gray-500">Delivery Option</p>
                <p className="mt-1 font-medium text-gray-800">
                  {shipment.deliveryOption}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Date Created</p>
                <p className="mt-1 font-medium text-gray-800">
                  {new Date(shipment.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <h3 className="mb-5 text-lg font-bold text-gray-800">
              Tracking History
            </h3>

            <div className="space-y-6">
              {(shipment.history ?? []).map((event, index) => (
                <div key={`${event.createdAt}-${index}`} className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-700">
                    {index === 0 ? (
                      <Package size={20} />
                    ) : index === shipment.history.length - 1 ? (
                      <CheckCircle size={20} />
                    ) : (
                      <Clock size={20} />
                    )}
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-800">
                      {event.status}
                    </h4>

                    <p className="mt-1 text-sm text-gray-600">
                      {event.description}
                    </p>

                    <p className="mt-2 text-xs text-gray-400">
                      {new Date(event.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackShipment;
