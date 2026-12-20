import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  MapPin,
  User,
  Clock,
  CheckCircle,
  Truck,
} from "lucide-react";

import api from "../../services/api";
import type { Shipment, ShipmentStatus } from "../../types";

interface TrackingEvent {
  _id: string;
  status: ShipmentStatus;
  description: string;
  updatedBy: {
    fullName: string;
    role: string;
  };
  createdAt: string;
}


const DeliveryDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [history, setHistory] = useState<TrackingEvent[]>([]);
  const [newStatus, setNewStatus] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchDelivery = async () => {
    try {
      const response = await api.get(`/courier/deliveries/${id}`);

      setShipment(response.data.shipment);
      setHistory(
        response.data.trackingHistory ||
        response.data.history ||
        []
      );
    } catch (error) {
      console.error("Failed to fetch delivery:", error);
      setError("Unable to load delivery details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDelivery();
  }, [id]);

  const statusOptions: Record<string, string> = {
    Assigned: "Picked Up",
    "Picked Up": "In Transit",
    "In Transit": "Out for Delivery",
    "Out for Delivery": "Delivered",
  };

  const nextStatus = shipment
    ? statusOptions[shipment.status]
    : undefined;

  const handleStatusUpdate = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!newStatus) {
      setError("Please select a delivery status.");
      return;
    }

    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      await api.patch(`/courier/deliveries/${id}/status`, {
        status: newStatus,
        description,
      });

      setSuccess("Delivery status updated successfully.");
      setDescription("");
      setNewStatus("");

      await fetchDelivery();
    } catch (error: any) {
      setError(
        error.response?.data?.message ||
        "Unable to update delivery status."
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-slate-500">
        Loading delivery details...
      </div>
    );
  }

  if (!shipment) {
    return (
      <div className="rounded-xl bg-white p-8 text-center">
        <p className="text-slate-600">
          {error || "Delivery not found."}
        </p>

        <Link
          to="/courier/deliveries"
          className="mt-4 inline-block text-purple-700 hover:underline"
        >
          Back to deliveries
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate("/courier/deliveries")}
        className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-purple-700"
      >
        <ArrowLeft size={18} />
        Back to Deliveries
      </button>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Delivery Details
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Tracking Number: {shipment.trackingNumber}
          </p>
        </div>

        <span className="w-fit rounded-full bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700">
          {shipment.status}
        </span>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Sender Information */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-3 text-purple-700">
              <User size={20} />
            </div>

            <h2 className="font-semibold text-slate-900">
              Sender Information
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <p>
              <span className="text-slate-500">Name:</span>{" "}
              <strong>{shipment.senderName}</strong>
            </p>

            <p>
              <span className="text-slate-500">Phone:</span>{" "}
              {shipment.senderPhone}
            </p>

            <p>
              <span className="text-slate-500">Address:</span>{" "}
              {shipment.senderAddress}
            </p>

            <p>
              <span className="text-slate-500">City:</span>{" "}
              {shipment.senderCity}
            </p>
          </div>
        </div>

        {/* Recipient Information */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-3 text-green-700">
              <MapPin size={20} />
            </div>

            <h2 className="font-semibold text-slate-900">
              Recipient Information
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <p>
              <span className="text-slate-500">Name:</span>{" "}
              <strong>{shipment.recipientName}</strong>
            </p>

            <p>
              <span className="text-slate-500">Phone:</span>{" "}
              {shipment.recipientPhone}
            </p>

            <p>
              <span className="text-slate-500">Address:</span>{" "}
              {shipment.recipientAddress}
            </p>

            <p>
              <span className="text-slate-500">City:</span>{" "}
              {shipment.recipientCity}
            </p>
          </div>
        </div>

        {/* Parcel Information */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-3 text-amber-700">
              <Package size={20} />
            </div>

            <h2 className="font-semibold text-slate-900">
              Parcel Information
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <p>
              <span className="text-slate-500">Description:</span>{" "}
              {shipment.parcelDescription}
            </p>

            <p>
              <span className="text-slate-500">Weight:</span>{" "}
              {shipment.weight} kg
            </p>

            <p>
              <span className="text-slate-500">Category:</span>{" "}
              {shipment.category}
            </p>

            <p>
              <span className="text-slate-500">Delivery Option:</span>{" "}
              {shipment.deliveryOption}
            </p>
          </div>
        </div>

        {/* Delivery Update */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
              <Truck size={20} />
            </div>

            <h2 className="font-semibold text-slate-900">
              Update Delivery Status
            </h2>
          </div>

          {nextStatus ? (
            <form onSubmit={handleStatusUpdate} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Next Status
                </label>

                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500"
                >
                  <option value="">Select status</option>
                  <option value={nextStatus}>{nextStatus}</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Delivery Note (Optional)
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder="Add an update about this delivery..."
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500"
                />
              </div>

              <button
                type="submit"
                disabled={updating}
                className="w-full rounded-lg bg-purple-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {updating ? "Updating..." : "Update Status"}
              </button>
            </form>
          ) : (
            <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
              <CheckCircle size={20} className="mb-2" />
              {shipment.status === "Delivered"
                ? "This delivery has been completed."
                : "No further status updates are available."}
            </div>
          )}
        </div>
      </div>

      {/* Tracking History */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <Clock size={21} className="text-purple-700" />

          <h2 className="font-semibold text-slate-900">
            Delivery Tracking History
          </h2>
        </div>

        {history.length === 0 ? (
          <p className="text-sm text-slate-500">
            No tracking history available.
          </p>
        ) : (
          <div className="space-y-6">
            {history.map((event, index) => (
              <div key={event._id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="rounded-full bg-purple-100 p-2 text-purple-700">
                    <CheckCircle size={17} />
                  </div>

                  {index !== history.length - 1 && (
                    <div className="mt-2 h-full w-px bg-slate-200" />
                  )}
                </div>

                <div className="pb-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {event.status}
                  </h3>

                  <p className="mt-1 text-sm text-slate-600">
                    {event.description}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    Updated by {event.updatedBy?.fullName || "System"} ·{" "}
                    {new Date(event.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryDetails;