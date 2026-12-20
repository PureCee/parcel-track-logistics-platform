import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AxiosError } from "axios";
import {
  Package,
  MapPin,
  Clock,
  CheckCircle,
  ArrowLeft,
} from "lucide-react";

import api from "../../services/api";
import type { Shipment, ShipmentStatus } from "../../types";

interface TrackingEvent {
  _id: string;
  status: ShipmentStatus;
  description: string;
  updatedBy?: {
    fullName: string;
    role: string;
  };
  createdAt: string;
}

interface ShipmentDetailsResponse {
  shipment: Shipment;
  trackingHistory: TrackingEvent[];
}

const ShipmentDetails = () => {
  const { id } = useParams();

  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [history, setHistory] = useState<TrackingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchShipment = async () => {
      try {
        const response = await api.get<ShipmentDetailsResponse>(
          `/shipments/${id}`
        );

        setShipment(response.data.shipment);
        setHistory(response.data.trackingHistory);
      } catch (err) {
        const axiosError = err as AxiosError<{ message: string }>;

        setError(
          axiosError.response?.data?.message ||
            "Unable to retrieve shipment details."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchShipment();
    }
  }, [id]);

  const getStatusStyle = (status: string) => {
    const styles: Record<string, string> = {
      Pending: "bg-yellow-100 text-yellow-700",
      Confirmed: "bg-blue-100 text-blue-700",
      Assigned: "bg-indigo-100 text-indigo-700",
      "Picked Up": "bg-purple-100 text-purple-700",
      "In Transit": "bg-sky-100 text-sky-700",
      "Out for Delivery": "bg-orange-100 text-orange-700",
      Delivered: "bg-green-100 text-green-700",
      Cancelled: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  if (loading) {
    return <p className="p-6 text-gray-500">Loading shipment details...</p>;
  }

  if (error || !shipment) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow-sm">
        <p className="text-red-600">
          {error || "Shipment not found."}
        </p>

        <Link
          to="/customer/shipments"
          className="mt-5 inline-flex items-center gap-2 text-purple-700 hover:text-purple-900"
        >
          <ArrowLeft size={17} />
          Back to My Shipments
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      <Link
        to="/customer/shipments"
        className="inline-flex items-center gap-2 text-sm font-medium text-purple-700 hover:text-purple-900"
      >
        <ArrowLeft size={17} />
        Back to My Shipments
      </Link>

      {/* Header */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row">
          <div>
            <p className="text-sm text-gray-500">
              Tracking Number
            </p>

            <h2 className="mt-1 text-2xl font-bold text-gray-800">
              {shipment.trackingNumber}
            </h2>
          </div>

          <span className={`h-fit w-fit rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(shipment.status)}`}>
            {shipment.status}
          </span>
        </div>

        <div className="mt-6 grid gap-5 border-t pt-6 sm:grid-cols-3">
          <div>
            <p className="text-sm text-gray-500">Delivery Option</p>
            <p className="mt-1 font-semibold text-gray-800">
              {shipment.deliveryOption}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Weight</p>
            <p className="mt-1 font-semibold text-gray-800">
              {shipment.weight} kg
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Estimated Delivery</p>
            <p className="mt-1 font-semibold text-gray-800">
              {new Date(shipment.estimatedDeliveryDate).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Sender and Recipient */}
      <div className="grid gap-6 md:grid-cols-2">

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-3 text-purple-700">
              <MapPin size={22} />
            </div>

            <h3 className="text-lg font-bold text-gray-800">
              Sender Information
            </h3>
          </div>

          <p className="font-semibold text-gray-800">
            {shipment.senderName}
          </p>

          <p className="mt-2 text-sm text-gray-600">
            {shipment.senderPhone}
          </p>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            {shipment.senderAddress}
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-3 text-green-700">
              <MapPin size={22} />
            </div>

            <h3 className="text-lg font-bold text-gray-800">
              Recipient Information
            </h3>
          </div>

          <p className="font-semibold text-gray-800">
            {shipment.recipientName}
          </p>

          <p className="mt-2 text-sm text-gray-600">
            {shipment.recipientPhone}
          </p>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            {shipment.recipientAddress}
          </p>
        </div>

      </div>

      {/* Parcel Information */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <Package className="text-purple-700" size={24} />

          <h3 className="text-lg font-bold text-gray-800">
            Parcel Information
          </h3>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">Description</p>
            <p className="mt-1 font-medium text-gray-800">
              {shipment.parcelDescription}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Category</p>
            <p className="mt-1 font-medium text-gray-800">
              {shipment.category}
            </p>
          </div>
        </div>
      </div>

      {/* Tracking History */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <Clock className="text-purple-700" size={24} />

          <h3 className="text-lg font-bold text-gray-800">
            Tracking History
          </h3>
        </div>

        {history.length === 0 ? (
          <p className="text-sm text-gray-500">
            No tracking history available.
          </p>
        ) : (
          <div className="space-y-6">
            {history.map((event, index) => (
              <div key={event._id} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-700">
                  {index === history.length - 1 ? (
                    <CheckCircle size={20} />
                  ) : (
                    <Package size={20} />
                  )}
                </div>

                <div className="flex-1 border-b border-gray-100 pb-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <h4 className="font-semibold text-gray-800">
                      {event.status}
                    </h4>

                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(event.status)}`}>
                      {event.status}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-gray-600">
                    {event.description}
                  </p>

                  {event.updatedBy && (
                    <p className="mt-2 text-xs text-gray-500">
                      Updated by: {event.updatedBy.fullName}
                      {" "}({event.updatedBy.role})
                    </p>
                  )}

                  <p className="mt-2 text-xs text-gray-400">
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

export default ShipmentDetails;