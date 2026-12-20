import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Truck,
  Users,
  UserPlus,
  Settings,
  Search,
  X,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

interface SidebarProps {
  closeSidebar?: () => void;
}

const Sidebar = ({ closeSidebar }: SidebarProps) => {
  const { user } = useAuth();

  const navigation = {
    customer: [
      { name: "Dashboard", path: "/customer/dashboard", icon: LayoutDashboard },
      { name: "My Shipments", path: "/customer/shipments", icon: Package },
      { name: "Create Shipment", path: "/customer/create-shipment", icon: PlusCircle },
      { name: "Track Parcel", path: "/track", icon: Search },
    ],

    dispatcher: [
  { name: "Dashboard", path: "/dispatcher/dashboard", icon: LayoutDashboard },
  { name: "All Shipments", path: "/dispatcher/shipments", icon: Package },
  { name: "Assign Courier", path: "/dispatcher/assign-courier", icon: Truck },
],

    courier: [
      { name: "Dashboard", path: "/courier/dashboard", icon: LayoutDashboard },
      { name: "My Deliveries", path: "/courier/deliveries", icon: Truck },
    ],

    admin: [
  { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Users", path: "/admin/users", icon: Users },
  { name: "Create Staff", path: "/admin/create-staff", icon: UserPlus },
  { name: "Shipments", path: "/admin/shipments", icon: Package },
  { name: "Settings", path: "/admin/settings", icon: Settings },
],
  };

  const links = user ? navigation[user.role] : [];

  return (
    <aside className="flex h-full w-64 flex-col bg-slate-950 text-white">

      <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
        <h1 className="text-2xl font-bold text-purple-400">
          ParcelTrack
        </h1>

        {closeSidebar && (
          <button
            onClick={closeSidebar}
            className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <div className="border-b border-white/10 px-6 py-5">
        <p className="text-sm font-semibold text-white">
          {user?.fullName}
        </p>

        <p className="mt-1 text-xs capitalize text-slate-400">
          {user?.role}
        </p>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
        {links.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeSidebar}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-purple-700 text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-6 py-5">
        <p className="text-xs text-slate-500">
          ParcelTrack Delivery System
        </p>
      </div>

    </aside>
  );
};

export default Sidebar;