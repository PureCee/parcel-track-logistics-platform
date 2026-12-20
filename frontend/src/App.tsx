import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRedirect from "./routes/RoleRedirect";

import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout";

import Home from "./pages/public/Home";
import TrackShipment from "./pages/public/TrackShipment";
import Unauthorized from "./pages/public/Unauthorized";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import CustomerDashboard from "./pages/customer/CustomerDashboard";
import CreateShipment from "./pages/customer/CreateShipment";
import MyShipments from "./pages/customer/MyShipments";
import ShipmentDetails from "./pages/customer/ShipmentDetails";

import DispatcherDashboard from "./pages/dispatcher/DispatcherDashboard";
import AllShipments from "./pages/dispatcher/AllShipments";
import AssignCourier from "./pages/dispatcher/AssignCourier";

import CourierDashboard from "./pages/courier/CourierDashboard";
import MyDeliveries from "./pages/courier/MyDeliveries";
import DeliveryDetails from "./pages/courier/DeliveryDetails";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminShipments from "./pages/admin/AdminShipments";
import AdminSettings from "./pages/admin/AdminSettings";
import CreateStaff from "./pages/admin/CreateStaff";

const AppRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading ParcelTrack...
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/track" element={<TrackShipment />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Authentication Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={user ? <RoleRedirect /> : <Login />} />

        <Route
          path="/register"
          element={user ? <RoleRedirect /> : <Register />}
        />
      </Route>

      {/* Redirect authenticated users */}
      <Route path="/redirect" element={<RoleRedirect />} />

      {/* Customer Routes */}
      <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/customer/dashboard" element={<CustomerDashboard />} />
          <Route
            path="/customer/create-shipment"
            element={<CreateShipment />}
          />
          <Route path="/customer/shipments" element={<MyShipments />} />
          <Route path="/customer/shipments/:id" element={<ShipmentDetails />} />
        </Route>
      </Route>

      <Route
        element={<ProtectedRoute allowedRoles={["dispatcher", "admin"]} />}
      >
        <Route element={<DashboardLayout />}>
          <Route
            path="/dispatcher/dashboard"
            element={<DispatcherDashboard />}
          />
          <Route path="/dispatcher/shipments" element={<AllShipments />} />
          <Route
            path="/dispatcher/assign-courier"
            element={<AssignCourier />}
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["courier"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/courier/dashboard" element={<CourierDashboard />} />

          <Route path="/courier/deliveries" element={<MyDeliveries />} />

          <Route path="/courier/deliveries/:id" element={<DeliveryDetails />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/shipments" element={<AdminShipments />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/create-staff" element={<CreateStaff />} />
        </Route>
      </Route>

      {/* Other roles will be added here */}

      {/* Unknown Routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
