import { Link } from "react-router-dom";
import {
  Package,
  Truck,
  MapPin,
  ShieldCheck,
  ArrowRight,
  Search,
} from "lucide-react";

const Home = () => {
  return (
    <div className="min-h-screen bg-white">

      {/* Navigation */}
      <nav className="flex items-center justify-between border-b px-6 py-5 md:px-12">
        <h1 className="text-2xl font-bold text-purple-700">
          ParcelTrack
        </h1>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="rounded-lg px-4 py-2 font-medium text-gray-700 hover:text-purple-700"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="rounded-lg bg-purple-700 px-5 py-2.5 font-semibold text-white transition hover:bg-purple-800"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-purple-50 px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">

          <div>
            <span className="rounded-full bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700">
              Reliable Parcel Delivery Management
            </span>

            <h2 className="mt-6 text-4xl font-bold leading-tight text-gray-900 md:text-6xl">
              Delivering Your Parcels,
              <span className="text-purple-700">
                {" "}Tracking Every Step.
              </span>
            </h2>

            <p className="mt-6 max-w-lg leading-7 text-gray-600">
              Send parcels with confidence and stay informed
              throughout the delivery process. ParcelTrack makes
              managing and tracking deliveries simple.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="flex items-center gap-2 rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white transition hover:bg-purple-800"
              >
                Create Account
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/track"
                className="flex items-center gap-2 rounded-lg border border-purple-700 px-6 py-3 font-semibold text-purple-700 transition hover:bg-purple-100"
              >
                <Search size={18} />
                Track Parcel
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <div className="flex h-72 w-72 items-center justify-center rounded-full bg-purple-100 md:h-96 md:w-96">
              <Package
                size={150}
                strokeWidth={1.2}
                className="text-purple-700"
              />
            </div>
          </div>

        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Why Choose ParcelTrack?
            </h2>

            <p className="mt-3 text-gray-500">
              Everything you need for a smooth delivery experience.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">

            <div className="rounded-xl border p-7 transition hover:-translate-y-1 hover:shadow-lg">
              <MapPin className="mb-5 text-purple-700" size={35} />

              <h3 className="text-lg font-bold text-gray-800">
                Real-Time Tracking
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Follow your parcel's delivery progress and
                stay updated on its current status.
              </p>
            </div>

            <div className="rounded-xl border p-7 transition hover:-translate-y-1 hover:shadow-lg">
              <Truck className="mb-5 text-purple-700" size={35} />

              <h3 className="text-lg font-bold text-gray-800">
                Reliable Delivery
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Manage shipments efficiently and keep
                deliveries organised.
              </p>
            </div>

            <div className="rounded-xl border p-7 transition hover:-translate-y-1 hover:shadow-lg">
              <ShieldCheck className="mb-5 text-purple-700" size={35} />

              <h3 className="text-lg font-bold text-gray-800">
                Secure Management
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Access a structured delivery management
                platform with role-based accounts.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 px-6 py-8 text-center text-sm text-gray-400">
        <p>
          © {new Date().getFullYear()} ParcelTrack.
          All rights reserved.
        </p>
      </footer>

    </div>
  );
};

export default Home;