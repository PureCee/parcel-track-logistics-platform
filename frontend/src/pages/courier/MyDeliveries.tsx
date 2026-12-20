import { useEffect, useState } from "react";
import { Search, Package } from "lucide-react";
import { Link } from "react-router-dom";

import api from "../../services/api";
import type { Shipment, ShipmentStatus } from "../../types";

const MyDeliveries = () => {
  const [deliveries, setDeliveries] = useState<Shipment[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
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

  const statuses = [
    "All",
    "Assigned",
    "Picked Up",
    "In Transit",
    "Out for Delivery",
    "Delivered",
  ];

  const filteredDeliveries = deliveries.filter((delivery) => {
    const matchesSearch =
      delivery.trackingNumber.toLowerCase().includes(search.toLowerCase()) ||
      delivery.recipientName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      status === "All" || delivery.status === status;

    return matchesSearch && matchesStatus;
  });

  const getStatusStyle = (deliveryStatus: ShipmentStatus) => {
    switch (deliveryStatus) {
      case "Assigned":
        return "bg-amber-100 text-amber-700";
      case "Picked Up":
        return "bg-blue-100 text-blue-700";
      case "In Transit":
        return "bg-indigo-100 text-indigo-700";
      case "Out for Delivery":
        return "bg-purple-100 text-purple-700";
      case "Delivered":
        return "bg-green-100 text-green-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-slate-500">
        Loading deliveries...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          My Deliveries
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View and manage all parcels assigned to you.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search tracking number or recipient..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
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

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filteredDeliveries.length === 0 ? (
          <div className="p-12 text-center">
            <Package
              size={40}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              No deliveries found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              No deliveries match your search or selected status.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Tracking Number</th>
                  <th className="px-6 py-4">Recipient</th>
                  <th className="px-6 py-4">Destination</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredDeliveries.map((delivery) => (
                  <tr
                    key={delivery._id}
                    className="hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-purple-700">
                      {delivery.trackingNumber}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                      {delivery.recipientName}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {delivery.recipientCity}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                          delivery.status
                        )}`}
                      >
                        {delivery.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <Link
                        to={`/courier/deliveries/${delivery._id}`}
                        className="font-medium text-purple-700 hover:text-purple-900"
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

      <p className="text-sm text-slate-500">
        Showing {filteredDeliveries.length} of {deliveries.length} deliveries
      </p>
    </div>
  );
};

export default MyDeliveries;