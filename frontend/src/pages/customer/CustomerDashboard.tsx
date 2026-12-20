import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Clock,
  CheckCircle,
  Truck,
  Plus,
  ArrowRight,
} from "lucide-react";
import { AxiosError } from "axios";

import api from "../../services/api";
import type { Shipment } from "../../types";

const CustomerDashboard = () => {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchShipments = async () => {
      try {
        const response = await api.get("/shipments/my-shipments");

        setShipments(response.data.shipments);
      } catch (err) {
        const axiosError = err as AxiosError<{ message: string }>;

        setError(
          axiosError.response?.data?.message ||
            "Unable to load dashboard information."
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
      title: "In Transit",
      value: shipments.filter(
        (s) => ["Picked Up", "In Transit", "Out for Delivery"].includes(s.status)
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

  const recentShipments = shipments.slice(0, 5);

  return (
    <div className="space-y-8">

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Customer Dashboard
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor your parcel deliveries.
          </p>
        </div>

        <Link
          to="/customer/create-shipment"
          className="flex items-center justify-center gap-2 rounded-lg bg-purple-700 px-5 py-3 font-semibold text-white transition hover:bg-purple-800"
        >
          <Plus size={19} />
          Create Shipment
        </Link>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.title} className="rounded-xl bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <h3 className="mt-3 text-3xl font-bold text-gray-800">
                    {loading ? "..." : stat.value}
                  </h3>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={25} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              Recent Shipments
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Your latest parcel delivery activities.
            </p>
          </div>

          <Link
            to="/customer/shipments"
            className="flex items-center gap-2 text-sm font-semibold text-purple-700 hover:text-purple-900"
          >
            View All
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <p className="py-10 text-center text-gray-500">
            Loading shipments...
          </p>
        ) : recentShipments.length === 0 ? (
          <div className="py-12 text-center">
            <Package size={45} className="mx-auto mb-4 text-gray-300" />

            <h4 className="font-semibold text-gray-700">
              No shipments yet
            </h4>

            <p className="mt-2 text-sm text-gray-500">
              Your shipment activities will appear here.
            </p>

            <Link
              to="/customer/create-shipment"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800"
            >
              <Plus size={17} />
              Create Your First Shipment
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-4 py-3">Tracking Number</th>
                  <th className="px-4 py-3">Recipient</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {recentShipments.map((shipment) => (
                  <tr key={shipment._id}>
                    <td className="px-4 py-4 font-semibold text-purple-700">
                      {shipment.trackingNumber}
                    </td>

                    <td className="px-4 py-4 text-gray-700">
                      {shipment.recipientName}
                    </td>

                    <td className="px-4 py-4">
                      {shipment.status}
                    </td>

                    <td className="px-4 py-4">
                      <Link
                        to={`/customer/shipments/${shipment._id}`}
                        className="font-semibold text-purple-700 hover:text-purple-900"
                      >
                        View Details
                      </Link>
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

export default CustomerDashboard;