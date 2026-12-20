import { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  Truck,
  Package,
  Clock,
  CheckCircle,
  AlertTriangle,
  UserRound,
} from "lucide-react";

import api from "../../services/api";

interface DashboardStatistics {
  totalUsers: number;
  totalCustomers: number;
  totalCouriers: number;
  activeCouriers: number;
  totalShipments: number;
  pendingShipments: number;
  inTransitShipments: number;
  deliveredShipments: number;
  delayedShipments: number;
}

const AdminDashboard = () => {
  const [statistics, setStatistics] =
    useState<DashboardStatistics | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await api.get("/admin/dashboard");

        setStatistics(response.data.statistics);
      } catch (error) {
        console.error("Failed to load admin dashboard:", error);
        setError("Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  const statCards = statistics
    ? [
        {
          title: "Total Users",
          value: statistics.totalUsers,
          icon: Users,
          color: "bg-purple-100 text-purple-700",
        },
        {
          title: "Customers",
          value: statistics.totalCustomers,
          icon: UserRound,
          color: "bg-blue-100 text-blue-700",
        },
        {
          title: "Total Couriers",
          value: statistics.totalCouriers,
          icon: Truck,
          color: "bg-indigo-100 text-indigo-700",
        },
        {
          title: "Active Couriers",
          value: statistics.activeCouriers,
          icon: UserCheck,
          color: "bg-green-100 text-green-700",
        },
        {
          title: "Total Shipments",
          value: statistics.totalShipments,
          icon: Package,
          color: "bg-purple-100 text-purple-700",
        },
        {
          title: "Pending Shipments",
          value: statistics.pendingShipments,
          icon: Clock,
          color: "bg-amber-100 text-amber-700",
        },
        {
          title: "In Transit",
          value: statistics.inTransitShipments,
          icon: Truck,
          color: "bg-blue-100 text-blue-700",
        },
        {
          title: "Delivered",
          value: statistics.deliveredShipments,
          icon: CheckCircle,
          color: "bg-green-100 text-green-700",
        },
        {
          title: "Delayed Shipments",
          value: statistics.delayedShipments,
          icon: AlertTriangle,
          color: "bg-red-100 text-red-700",
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="p-6 text-center text-slate-500">
        Loading admin dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Admin Dashboard
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Monitor users, couriers, and shipment operations across ParcelTrack.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {statistics && (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {statCards.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">
                        {stat.title}
                      </p>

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

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-semibold text-slate-900">
                User Overview
              </h2>

              <div className="mt-6 space-y-5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Customers</span>
                  <span className="font-semibold text-slate-900">
                    {statistics.totalCustomers}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Couriers</span>
                  <span className="font-semibold text-slate-900">
                    {statistics.totalCouriers}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Other Users</span>
                  <span className="font-semibold text-slate-900">
                    {statistics.totalUsers -
                      statistics.totalCustomers -
                      statistics.totalCouriers}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-semibold text-slate-900">
                Shipment Overview
              </h2>

              <div className="mt-6 space-y-5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Pending</span>
                  <span className="font-semibold text-amber-600">
                    {statistics.pendingShipments}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">In Transit</span>
                  <span className="font-semibold text-blue-600">
                    {statistics.inTransitShipments}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Delivered</span>
                  <span className="font-semibold text-green-600">
                    {statistics.deliveredShipments}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Delayed</span>
                  <span className="font-semibold text-red-600">
                    {statistics.delayedShipments}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;