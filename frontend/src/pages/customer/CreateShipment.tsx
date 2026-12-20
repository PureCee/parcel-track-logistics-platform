import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import api from "../../services/api";
import type { DeliveryOption } from "../../types";

const CreateShipment = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    senderName: "",
    senderPhone: "",
    senderAddress: "",
    recipientName: "",
    recipientPhone: "",
    recipientAddress: "",
    parcelDescription: "",
    weight: "",
    category: "",
    deliveryOption: "Standard" as DeliveryOption,
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (Number(formData.weight) <= 0 || !Number.isFinite(Number(formData.weight))) {
      setError("Please enter a valid parcel weight.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/shipments", {
        ...formData,
        weight: Number(formData.weight),
      });

      navigate("/customer/shipments", {
        state: {
          message: "Shipment created successfully!",
          shipment: response.data.shipment,
        },
      });
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;

      setError(
        axiosError.response?.data?.message ||
          "Unable to create shipment. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700";

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Create New Shipment
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Enter the parcel details to arrange a delivery.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-xl bg-white p-6 shadow-sm"
      >

        {/* Sender Information */}
        <section>
          <h3 className="mb-5 border-b pb-3 text-lg font-bold text-gray-800">
            Sender Information
          </h3>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>Sender Name</label>
              <input
                name="senderName"
                value={formData.senderName}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="Full name"
              />
            </div>

            <div>
              <label className={labelClass}>Sender Phone</label>
              <input
                name="senderPhone"
                value={formData.senderPhone}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="Phone number"
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Sender Address</label>
              <textarea
                name="senderAddress"
                value={formData.senderAddress}
                onChange={handleChange}
                required
                rows={3}
                className={inputClass}
                placeholder="Full pickup address"
              />
            </div>
          </div>
        </section>

        {/* Recipient Information */}
        <section>
          <h3 className="mb-5 border-b pb-3 text-lg font-bold text-gray-800">
            Recipient Information
          </h3>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>Recipient Name</label>
              <input
                name="recipientName"
                value={formData.recipientName}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="Full name"
              />
            </div>

            <div>
              <label className={labelClass}>Recipient Phone</label>
              <input
                name="recipientPhone"
                value={formData.recipientPhone}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="Phone number"
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Recipient Address</label>
              <textarea
                name="recipientAddress"
                value={formData.recipientAddress}
                onChange={handleChange}
                required
                rows={3}
                className={inputClass}
                placeholder="Full delivery address"
              />
            </div>
          </div>
        </section>

        {/* Parcel Information */}
        <section>
          <h3 className="mb-5 border-b pb-3 text-lg font-bold text-gray-800">
            Parcel Information
          </h3>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelClass}>Parcel Description</label>
              <textarea
                name="parcelDescription"
                value={formData.parcelDescription}
                onChange={handleChange}
                required
                rows={3}
                className={inputClass}
                placeholder="Describe the parcel"
              />
            </div>

            <div>
              <label className={labelClass}>Weight (KG)</label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                required
                min="0.1"
                step="0.1"
                className={inputClass}
                placeholder="e.g. 2.5"
              />
            </div>

            <div>
              <label className={labelClass}>Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Select category</option>
                <option value="Documents">Documents</option>
                <option value="Electronics">Electronics</option>
                <option value="Clothing">Clothing</option>
                <option value="Food">Food</option>
                <option value="Household Items">Household Items</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Delivery Option</label>
              <select
                name="deliveryOption"
                value={formData.deliveryOption}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Standard">Standard Delivery</option>
                <option value="Express">Express Delivery</option>
                <option value="Same Day">Same Day Delivery</option>
              </select>
            </div>
          </div>
        </section>

        <div className="flex flex-col-reverse justify-end gap-3 border-t pt-5 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/customer/dashboard")}
            className="rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white transition hover:bg-purple-800 disabled:opacity-60"
          >
            {loading ? "Creating Shipment..." : "Create Shipment"}
          </button>
        </div>

      </form>
    </div>
  );
};

export default CreateShipment;