import { useEffect, useState } from "react";
import { AxiosError } from "axios";
import { UserRound, Package, RefreshCw } from "lucide-react";

import api from "../../services/api";
import type { Shipment } from "../../types";

interface Courier {
  _id: string;
  fullName: string;
  phone: string;
}

interface DispatcherShipment extends Omit<Shipment, "customer" | "assignedCourier"> {
  customer: {
    fullName: string;
  };
  assignedCourier?: Courier | null;
}

const AssignCourier = () => {
  const [shipments, setShipments] = useState<DispatcherShipment[]>([]);
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [selectedCouriers, setSelectedCouriers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
  try {
    const [shipmentResponse, courierResponse] = await Promise.all([
      api.get("/dispatcher/shipments"),
      api.get("/dispatcher/couriers"),
    ]);

    setShipments(shipmentResponse.data.shipments);
    setCouriers(courierResponse.data.couriers);
  } catch (error) {
    console.error("Failed to fetch assignment data:", error);
    setError("Unable to load shipments and couriers.");
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchData();
  }, []);

  const handleAssign = async (shipmentId: string) => {
    const courierId = selectedCouriers[shipmentId];

    if (!courierId) {
      setError("Please select a courier first.");
      return;
    }

    setAssigning(shipmentId);
    setError("");
    setSuccess("");

    try {
      await api.patch(`/dispatcher/shipments/${shipmentId}/assign`, {
        courierId,
      });

      setSuccess("Courier assigned successfully.");

      await fetchData();
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;

      setError(
        axiosError.response?.data?.message ||
          "Unable to assign courier."
      );
    } finally {
      setAssigning(null);
    }
  };

  const assignableShipments = shipments.filter(
    (shipment) =>
      ["Pending", "Confirmed", "Assigned"].includes(shipment.status)
  );

  return (
    <div className="space-y-6">

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Assign Couriers
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Assign available couriers to pending shipments.
          </p>
        </div>

        <button
          onClick={fetchData}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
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

      {loading ? (
        <p className="py-12 text-center text-gray-500">
          Loading shipment information...
        </p>
      ) : assignableShipments.length === 0 ? (
        <div className="rounded-xl bg-white p-12 text-center shadow-sm">
          <Package className="mx-auto mb-4 text-gray-300" size={45} />

          <h3 className="font-semibold text-gray-800">
            No shipments awaiting assignment
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            New assignable shipments will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {assignableShipments.map((shipment) => (
            <div
              key={shipment._id}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-500">
                      Tracking Number
                    </p>

                    <h3 className="font-bold text-purple-700">
                      {shipment.trackingNumber}
                    </h3>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-gray-500">
                        Customer
                      </p>

                      <p className="text-sm font-medium text-gray-800">
                        {shipment.customer?.fullName || "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Recipient
                      </p>

                      <p className="text-sm font-medium text-gray-800">
                        {shipment.recipientName}
                      </p>
                    </div>
                  </div>

                  {shipment.assignedCourier && (
                    <p className="text-sm text-indigo-700">
                      Currently assigned to: {shipment.assignedCourier.fullName}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row lg:min-w-95">
                  <div className="relative flex-1">
                    <UserRound
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <select
                      value={selectedCouriers[shipment._id] || ""}
                      onChange={(e) =>
                        setSelectedCouriers({
                          ...selectedCouriers,
                          [shipment._id]: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 outline-none focus:border-purple-500"
                    >
                      <option value="">Select courier</option>

                      {couriers.map((courier) => (
                        <option key={courier._id} value={courier._id}>
                          {courier.fullName} - {courier.phone}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={() => handleAssign(shipment._id)}
                    disabled={assigning === shipment._id || couriers.length === 0}
                    className="rounded-lg bg-purple-700 px-5 py-3 text-sm font-semibold text-white hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {assigning === shipment._id
                      ? "Assigning..."
                      : shipment.assignedCourier
                        ? "Reassign"
                        : "Assign Courier"}
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && couriers.length === 0 && (
        <p className="text-sm text-orange-600">
          No active couriers are currently available.
        </p>
      )}

    </div>
  );
};

export default AssignCourier;