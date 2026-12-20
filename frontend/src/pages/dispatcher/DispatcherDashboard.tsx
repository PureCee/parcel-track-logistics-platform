import { useEffect, useState } from "react";
import {
  Package,
  Clock,
  Truck,
  CheckCircle,
  ClipboardList,
} from "lucide-react";
import { AxiosError } from "axios";

import api from "../../services/api";
import type { Shipment } from "../../types";

const DispatcherDashboard = () => {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchShipments = async () => {
      try {
        const response = await api.get("/dispatcher/shipments");

        setShipments(response.data.shipments);
      } catch (err) {
        const axiosError = err as AxiosError<{ message: string }>;

        setError(
          axiosError.response?.data?.message ||
            "Unable to load dispatcher dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchShipments();
  }, []);

  const stats = [
    {
      title: "Total Shipments",
      value: shipments.length,
      icon: Package,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Pending",
      value: shipments.filter((s) => s.status === "Pending").length,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-700",
    },
    {
      title: "Assigned",
      value: shipments.filter((s) => s.status === "Assigned").length,
      icon: ClipboardList,
      color: "bg-indigo-100 text-indigo-700",
    },
    {
      title: "In Transit",
      value: shipments.filter(
        (s) =>
          ["Picked Up", "In Transit", "Out for Delivery"].includes(s.status)
      ).length,
      icon: Truck,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Delivered",
      value: shipments.filter((s) => s.status === "Delivered").length,
      icon: CheckCircle,
      color: "bg-green-100 text-green-700",
    },
  ];

  return (
    <div className="space-y-8">

      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Dispatcher Dashboard
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Monitor shipments and coordinate delivery operations.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-3 text-3xl font-bold text-gray-800">
                    {loading ? "..." : stat.value}
                  </h3>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Shipments */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <h3 className="mb-5 text-lg font-bold text-gray-800">
          Recent Shipments
        </h3>

        {loading ? (
          <p className="py-8 text-center text-gray-500">
            Loading shipments...
          </p>
        ) : shipments.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No shipments available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-4 py-3">Tracking Number</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Recipient</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {shipments.slice(0, 5).map((shipment) => (
                  <tr key={shipment._id}>
                    <td className="px-4 py-4 font-semibold text-purple-700">
                      {shipment.trackingNumber}
                    </td>

                    <td className="px-4 py-4 text-gray-700">
                      {typeof shipment.customer === "object"
                        ? (shipment.customer as { fullName: string }).fullName
                        : "Customer"}
                    </td>

                    <td className="px-4 py-4 text-gray-700">
                      {shipment.recipientName}
                    </td>

                    <td className="px-4 py-4">
                      {shipment.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default DispatcherDashboard;