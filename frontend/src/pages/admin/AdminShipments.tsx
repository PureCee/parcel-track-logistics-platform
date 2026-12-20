import { useEffect, useState } from "react";
import { Search, Package, AlertTriangle } from "lucide-react";
// import { Link } from "react-router-dom";

import api from "../../services/api";
import type { Shipment, ShipmentStatus } from "../../types";

interface AdminShipment extends Omit<Shipment, "customer" | "assignedCourier"> {
  customer?: {
    _id: string;
    fullName: string;
    email: string;
    phone: string;
  };
  assignedCourier?: {
    _id: string;
    fullName: string;
    phone: string;
  } | null;
}

const AdminShipments = () => {
  const [shipments, setShipments] = useState<AdminShipment[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchShipments = async () => {
      try {
        const response = await api.get("/admin/shipments");
        setShipments(response.data.shipments);
      } catch (error) {
        console.error("Failed to fetch shipments:", error);
        setError("Unable to load shipments.");
      } finally {
        setLoading(false);
      }
    };

    fetchShipments();
  }, []);

  const statuses = [
    "All",
    "Pending",
    "Confirmed",
    "Assigned",
    "Picked Up",
    "In Transit",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];

  const filteredShipments = shipments.filter((shipment) => {
    const query = search.toLowerCase();

    const matchesSearch =
      shipment.trackingNumber.toLowerCase().includes(query) ||
      shipment.recipientName.toLowerCase().includes(query) ||
      shipment.customer?.fullName.toLowerCase().includes(query);

    const matchesStatus =
      status === "All" || shipment.status === status;

    return matchesSearch && matchesStatus;
  });

  const delayedShipments = shipments.filter(
    (shipment) =>
      new Date(shipment.estimatedDeliveryDate) < new Date() &&
      !["Delivered", "Cancelled"].includes(shipment.status)
  ).length;

  const getStatusStyle = (shipmentStatus: ShipmentStatus) => {
    switch (shipmentStatus) {
      case "Pending":
        return "bg-amber-100 text-amber-700";
      case "Confirmed":
        return "bg-blue-100 text-blue-700";
      case "Assigned":
        return "bg-indigo-100 text-indigo-700";
      case "Picked Up":
      case "In Transit":
        return "bg-purple-100 text-purple-700";
      case "Out for Delivery":
        return "bg-orange-100 text-orange-700";
      case "Delivered":
        return "bg-green-100 text-green-700";
      case "Cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-slate-500">
        Loading shipments...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Shipment Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor and manage all shipments across ParcelTrack.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Shipments</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {shipments.length}
              </h2>
            </div>
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <Package size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Delayed Shipments</p>
              <h2 className="mt-2 text-3xl font-bold text-red-700">
                {delayedShipments}
              </h2>
            </div>
            <div className="rounded-xl bg-red-100 p-3 text-red-700">
              <AlertTriangle size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tracking number, recipient or customer..."
              className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-purple-500"
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500"
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Statuses" : item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filteredShipments.length === 0 ? (
          <div className="p-12 text-center">
            <Package size={40} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-800">
              No shipments found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Tracking Number</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Recipient</th>
                  <th className="px-6 py-4">Courier</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Estimated Delivery</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredShipments.map((shipment) => {
                  const isDelayed =
                    new Date(shipment.estimatedDeliveryDate) < new Date() &&
                    !["Delivered", "Cancelled"].includes(shipment.status);

                  return (
                    <tr key={shipment._id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-6 py-4 font-medium text-purple-700">
                        {shipment.trackingNumber}
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-800">
                          {shipment.customer?.fullName || "Unknown"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {shipment.customer?.email || "—"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                        {shipment.recipientName}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        {shipment.assignedCourier?.fullName || "Unassigned"}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                            shipment.status
                          )}`}
                        >
                          {shipment.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        <span className={isDelayed ? "text-red-600 font-medium" : ""}>
                          {new Date(
                            shipment.estimatedDeliveryDate
                          ).toLocaleDateString()}
                        </span>
                        {isDelayed && (
                          <p className="text-xs text-red-600">Delayed</p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-sm text-slate-500">
        Showing {filteredShipments.length} of {shipments.length} shipments
      </p>
    </div>
  );
};

export default AdminShipments;