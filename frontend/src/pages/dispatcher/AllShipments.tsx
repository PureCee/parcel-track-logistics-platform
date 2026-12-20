import { useEffect, useState } from "react";
import { Search, RefreshCw } from "lucide-react";
import { AxiosError } from "axios";

import api from "../../services/api";
import type { Shipment, ShipmentStatus } from "../../types";

interface DispatcherShipment extends Omit<Shipment, "customer" | "assignedCourier"> {
  customer: {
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

const AllShipments = () => {
  const [shipments, setShipments] = useState<DispatcherShipment[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchShipments = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/dispatcher/shipments");

      setShipments(response.data.shipments);
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;

      setError(
        axiosError.response?.data?.message ||
          "Unable to load shipments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  const filteredShipments = shipments.filter((shipment) => {
    const matchesSearch =
      shipment.trackingNumber.toLowerCase().includes(search.toLowerCase()) ||
      shipment.recipientName.toLowerCase().includes(search.toLowerCase()) ||
      shipment.customer.fullName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = status === "" || shipment.status === status;

    return matchesSearch && matchesStatus;
  });

  const statuses: ShipmentStatus[] = [
    "Pending",
    "Confirmed",
    "Assigned",
    "Picked Up",
    "In Transit",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];

  const getStatusStyle = (value: string) => {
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

    return styles[value] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="space-y-6">

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            All Shipments
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Search and monitor all registered parcel deliveries.
          </p>
        </div>

        <button
          onClick={fetchShipments}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Search and Filter */}
      <div className="grid gap-4 rounded-xl bg-white p-5 shadow-sm md:grid-cols-2">

        <div className="relative">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tracking number, recipient or customer..."
            className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 outline-none focus:border-purple-500"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-purple-500"
        >
          <option value="">All Statuses</option>

          {statuses.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Shipment Table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">

        {loading ? (
          <p className="py-12 text-center text-gray-500">
            Loading shipments...
          </p>
        ) : filteredShipments.length === 0 ? (
          <p className="py-12 text-center text-gray-500">
            No matching shipments found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-4">Tracking Number</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Recipient</th>
                  <th className="px-5 py-4">Courier</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Created</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredShipments.map((shipment) => (
                  <tr key={shipment._id} className="hover:bg-gray-50">

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-purple-700">
                      {shipment.trackingNumber}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {shipment.customer?.fullName || "N/A"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {shipment.customer?.phone || ""}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                      {shipment.recipientName}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {shipment.assignedCourier?.fullName || "Not assigned"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(shipment.status)}`}>
                        {shipment.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {new Date(shipment.createdAt).toLocaleDateString()}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      <p className="text-sm text-gray-500">
        Showing {filteredShipments.length} of {shipments.length} shipments
      </p>

    </div>
  );
};

export default AllShipments;