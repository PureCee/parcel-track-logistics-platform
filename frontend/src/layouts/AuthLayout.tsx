import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-purple-700">
            ParcelTrack
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Reliable parcel delivery management
          </p>
        </div>

        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;