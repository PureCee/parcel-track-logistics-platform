import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Package, Plus, Eye } from "lucide-react";
import { AxiosError } from "axios";

import api from "../../services/api";
import type { Shipment } from "../../types";

const MyShipments = () => {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const location = useLocation();
  const successMessage = location.state?.message as string | undefined;

  useEffect(() => {
    const fetchShipments = async () => {
      try {
        const response = await api.get("/shipments/my-shipments");

        setShipments(response.data.shipments);
      } catch (err) {
        const axiosError = err as AxiosError<{ message: string }>;

        setError(
          axiosError.response?.data?.message ||
            "Unable to load your shipments."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchShipments();
  }, []);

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
    return <p className="p-6 text-gray-500">Loading shipments...</p>;
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            My Shipments
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            View and monitor all your parcel deliveries.
          </p>
        </div>

        <Link
          to="/customer/create-shipment"
          className="flex items-center justify-center gap-2 rounded-lg bg-purple-700 px-5 py-3 font-semibold text-white hover:bg-purple-800"
        >
          <Plus size={18} />
          New Shipment
        </Link>
      </div>

      {successMessage && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl bg-white shadow-sm">

        {shipments.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Package className="mx-auto mb-4 text-gray-300" size={45} />

            <h3 className="font-semibold text-gray-800">
              No shipments found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              You haven't created any shipments yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-6 py-4">Tracking Number</th>
                  <th className="px-6 py-4">Recipient</th>
                  <th className="px-6 py-4">Delivery Option</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Created</th>
                  <th className="px-6 py-4">Estimated Delivery</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {shipments.map((shipment) => (
                  <tr key={shipment._id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-purple-700">
                      {shipment.trackingNumber}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-gray-700">
                      {shipment.recipientName}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                      {shipment.deliveryOption}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(shipment.status)}`}>
                        {shipment.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                      {new Date(shipment.createdAt).toLocaleDateString()}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                      {new Date(shipment.estimatedDeliveryDate).toLocaleDateString()}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <Link
                        to={`/customer/shipments/${shipment._id}`}
                        className="inline-flex items-center gap-2 font-medium text-purple-700 hover:text-purple-900"
                      >
                        <Eye size={16} />
                        Details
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

export default MyShipments;