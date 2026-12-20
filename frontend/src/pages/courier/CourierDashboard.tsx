import { useEffect, useState } from "react";
import {
  Package,
  Clock,
  Truck,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../../services/api";
import type { Shipment } from "../../types";

const CourierDashboard = () => {
  const [deliveries, setDeliveries] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDeliveries = async () => {
      try {
        const response = await api.get("/courier/deliveries");
        setDeliveries(response.data.shipments ?? []);
      } catch (error) {
        console.error("Failed to fetch deliveries:", error);
        setError("Unable to load your deliveries.");
      } finally {
        setLoading(false);
      }
    };

    fetchDeliveries();
  }, []);

  const stats = [
    {
      title: "Total Deliveries",
      value: deliveries.length,
      icon: Package,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Pending Pickup",
      value: deliveries.filter((d) => d.status === "Assigned").length,
      icon: Clock,
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: "In Transit",
      value: deliveries.filter((d) =>
        ["Picked Up", "In Transit", "Out for Delivery"].includes(d.status)
      ).length,
      icon: Truck,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Delivered",
      value: deliveries.filter((d) => d.status === "Delivered").length,
      icon: CheckCircle,
      color: "bg-green-100 text-green-700",
    },
  ];

  const recentDeliveries = deliveries.slice(0, 5);

  if (loading) {
    return (
      <div className="p-6 text-center text-slate-500">
        Loading courier dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Courier Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your assigned deliveries and track your progress.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.title}</p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="font-semibold text-slate-900">
              Recent Deliveries
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your latest assigned deliveries.
            </p>
          </div>

          <Link
            to="/courier/deliveries"
            className="flex items-center gap-2 text-sm font-medium text-purple-700 hover:text-purple-900"
          >
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {recentDeliveries.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No deliveries assigned to you yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Tracking Number</th>
                  <th className="px-6 py-4">Recipient</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recentDeliveries.map((delivery) => (
                  <tr key={delivery._id}>
                    <td className="px-6 py-4 font-medium text-purple-700">
                      {delivery.trackingNumber}
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {delivery.recipientName}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700">
                        {delivery.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <Link
                        to={`/courier/deliveries/${delivery._id}`}
                        className="font-medium text-purple-700 hover:underline"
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

export default CourierDashboard;