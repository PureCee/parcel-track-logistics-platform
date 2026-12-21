import { Link } from "react-router-dom";
import { Truck, MapPin, ShieldCheck, ArrowRight, Search } from "lucide-react";

const Home = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="flex items-center justify-between border-b border-purple-100 bg-white px-3 py-3 shadow-sm sm:px-5 md:px-12 md:py-5">
        {/* Logo and Brand Name */}
        <Link to="/" className="flex shrink-0 items-center gap-1">
          <img
            src="/images/parceltrack-logo.png"
            alt="ParcelTrack Logo"
            className="h-9 w-9 object-contain sm:h-11 sm:w-11 md:h-14 md:w-14"
          />

          <h1 className="whitespace-nowrap text-lg font-extrabold tracking-tight text-purple-800 sm:text-xl md:text-2xl">
            ParcelTrack
          </h1>
        </Link>

        {/* Navigation Buttons */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3 md:gap-8">
          <Link
            to="/login"
            className="whitespace-nowrap text-sm font-semibold text-gray-700 transition hover:text-purple-700 sm:text-base"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="whitespace-nowrap rounded-lg bg-purple-700 px-3 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-purple-800 sm:px-4 sm:py-2.5 sm:text-sm md:px-5 md:py-3 md:text-base"
          >
            Get Started
          </Link>
        </div>
      </nav>

      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-50 via-white to-purple-100 px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2">
          {/* Hero Content */}
          <div className="relative z-10">
            <span className="inline-block rounded-full bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700">
              Reliable Parcel Delivery Management
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 md:text-6xl">
              Delivering Your Parcels,
              <span className="text-purple-700"> Tracking Every Step.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-gray-600 md:text-lg">
              Send parcels with confidence and stay informed throughout the
              delivery process. ParcelTrack makes managing and tracking
              deliveries simple.
            </p>

            {/* Buttons */}
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="flex items-center gap-3 rounded-xl bg-purple-700 px-7 py-4 font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-purple-800"
              >
                Create Account
                <ArrowRight size={19} />
              </Link>

              <Link
                to="/track"
                className="flex items-center gap-3 rounded-xl border-2 border-purple-700 bg-white px-7 py-4 font-bold text-purple-700 transition duration-300 hover:bg-purple-50"
              >
                <Search size={19} />
                Track Parcel
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="mt-10 flex flex-wrap gap-7">
              <div className="flex items-center gap-2 text-gray-600">
                <ShieldCheck size={23} className="text-purple-700" />
                <span className="text-sm font-medium">Secure Deliveries</span>
              </div>

              <div className="flex items-center gap-2 text-gray-600">
                <MapPin size={23} className="text-purple-700" />
                <span className="text-sm font-medium">Parcel Tracking</span>
              </div>
            </div>
          </div>

          {/* Delivery Image */}
          <div className="relative">
            <div className="absolute -inset-5 rounded-3xl bg-purple-300/30 blur-3xl"></div>

            <img
              src="/images/parceltrack-delivery-photo.png"
              alt="ParcelTrack courier and delivery van"
              className="relative h-[350px] w-full rounded-3xl object-cover shadow-2xl md:h-[500px]"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <span className="font-semibold uppercase tracking-widest text-purple-700">
              Our Services
            </span>

            <h2 className="mt-3 text-3xl font-extrabold text-gray-900 md:text-4xl">
              Why Choose ParcelTrack?
            </h2>

            <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-500">
              Everything you need for a smooth, secure and organised parcel
              delivery experience.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {/* Feature 1 */}
            <div className="rounded-2xl border border-purple-100 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-purple-100">
                <MapPin size={30} className="text-purple-700" />
              </div>

              <h3 className="text-xl font-bold text-gray-800">
                Real-Time Tracking
              </h3>

              <p className="mt-4 text-sm leading-7 text-gray-500">
                Follow your parcel's delivery progress and stay updated on its
                current status.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="rounded-2xl border border-purple-100 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-purple-100">
                <Truck size={30} className="text-purple-700" />
              </div>

              <h3 className="text-xl font-bold text-gray-800">
                Reliable Delivery
              </h3>

              <p className="mt-4 text-sm leading-7 text-gray-500">
                Manage shipments efficiently and keep deliveries organised from
                pickup to arrival.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="rounded-2xl border border-purple-100 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-purple-100">
                <ShieldCheck size={30} className="text-purple-700" />
              </div>

              <h3 className="text-xl font-bold text-gray-800">
                Secure Management
              </h3>

              <p className="mt-4 text-sm leading-7 text-gray-500">
                Access a structured delivery management platform with secure,
                role-based accounts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 px-6 py-10 text-center text-sm text-gray-400">
        <h3 className="mb-3 text-xl font-bold text-white">ParcelTrack</h3>

        <p>Reliable deliveries. Smarter tracking.</p>

        <div className="mt-6 border-t border-gray-800 pt-6">
          © {new Date().getFullYear()} ParcelTrack. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Home;
