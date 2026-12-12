import React, { useEffect, useState } from "react";
import { useNavigate, Outlet, useLocation } from "react-router";
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  ShoppingCart,
  LogOut,
  User,
  Settings,
  Tag,
  Box
} from "lucide-react";

const Admin = () => {

  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const menu = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: <LayoutDashboard size={18} />
    },
    {
      name: "Products",
      path: "/admin/manage-products",
      icon: <Package size={18} />
    },
    {
      name: "Add Product",
      path: "/admin/add-product",
      icon: <PlusCircle size={18} />
    },
    {
      name: "Categories",
      path: "/admin/categories",
      icon: <Tag size={18} />
    },
    {
      name: "Inventory",
      path: "/admin/inventory",
      icon: <Box size={18} />
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: <ShoppingCart size={18} />
    },
    {
      name: "Profile",
      path: "/admin/profile",
      icon: <Settings size={18} />
    }
  ];

  const isAdminHome =
    location.pathname === "/admin" || location.pathname === "/admin/";

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  const fetchProducts = async () => {
    try {

      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/products`);
      const data = await res.json();

      setProducts(Array.isArray(data) ? data : []);

    } catch (err) {
      console.log(err);
    }
  };

  const fetchOrders = async () => {
    try {

      const token = localStorage.getItem("token");

      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/orders/admin`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await res.json();

      setOrders(Array.isArray(data) ? data : []);

    } catch (err) {
      console.log(err);
    }
  };

  const revenue = orders.reduce(
    (sum, order) => sum + (order.totalAmount || 0),
    0
  );

  const pendingOrders = orders.filter(
    (o) => o.orderStatus === "Placed"
  ).length;

  return (
    <div className="flex min-h-screen bg-[#F8F5F2]">

      {/* Sidebar */}

      <div className="w-64 bg-black text-white p-6 flex flex-col justify-between">

        <div>

          <h2 className="text-2xl font-bold mb-10 tracking-wide">
            UrbanStyle
            <span className="text-[#B76E79]"> Admin</span>
          </h2>

          <div className="flex flex-col gap-3">

            {menu.map((item) => (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-3 px-4 py-2 rounded-lg transition
                ${
                  location.pathname === item.path
                    ? "bg-[#B76E79]"
                    : "hover:bg-white/10"
                }`}
              >
                {item.icon}
                {item.name}
              </button>
            ))}

          </div>

        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-400 hover:text-red-500"
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>

      {/* Right Side */}

      <div className="flex-1 flex flex-col">

        {/* Header */}

        <div className="bg-white shadow-sm px-10 py-4 flex justify-between items-center">

          <h1 className="text-xl font-semibold">
            Admin Panel
          </h1>

          <div className="flex items-center gap-3">

            <div className="w-8 h-8 rounded-full bg-[#B76E79] flex items-center justify-center text-white">
              <User size={16} />
            </div>

            <span className="font-medium">
              Admin
            </span>

          </div>

        </div>

        {/* Main Content */}

        <div className="p-10">

          {isAdminHome ? (

            <div className="space-y-10">

              {/* Welcome */}

              <div className="bg-white rounded-2xl shadow-md p-8">

                <h2 className="text-2xl font-bold mb-2">
                  Welcome back, Admin 👋
                </h2>

                <p className="text-gray-500 mb-6">
                  Manage your UrbanStyle store from here.
                </p>

                <div className="flex gap-4">

                  <button
                    onClick={() => navigate("/admin/add-product")}
                    className="px-6 py-3 bg-[#B76E79] text-white rounded-xl hover:shadow-lg transition"
                  >
                    Add Product
                  </button>

                  <button
                    onClick={() => navigate("/admin/orders")}
                    className="px-6 py-3 bg-black text-white rounded-xl hover:shadow-lg transition"
                  >
                    View Orders
                  </button>

                </div>

              </div>

              {/* Stats */}

              <div className="grid grid-cols-4 gap-6">

                <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
                  <p className="text-gray-500 text-sm">Products</p>
                  <h3 className="text-2xl font-bold">{products.length}</h3>
                </div>

                <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
                  <p className="text-gray-500 text-sm">Orders</p>
                  <h3 className="text-2xl font-bold">{orders.length}</h3>
                </div>

                <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
                  <p className="text-gray-500 text-sm">Revenue</p>
                  <h3 className="text-2xl font-bold text-[#B76E79]">
                    ₹{revenue}
                  </h3>
                </div>

                <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
                  <p className="text-gray-500 text-sm">Pending</p>
                  <h3 className="text-2xl font-bold text-yellow-600">
                    {pendingOrders}
                  </h3>
                </div>

              </div>

              {/* Latest Orders */}

              <div className="bg-white rounded-2xl shadow-md p-6">

                <h3 className="text-lg font-semibold mb-4">
                  Latest Orders
                </h3>

                {orders.length === 0 ? (

                  <p className="text-gray-400 text-sm">
                    No recent orders.
                  </p>

                ) : (

                  <table className="w-full text-left">

                    <thead className="border-b text-gray-500 text-sm">
                      <tr>
                        <th className="py-2">Order</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>

                      {orders.slice(0, 5).map((order) => (

                        <tr
                          key={order._id}
                          className="border-b hover:bg-gray-50"
                        >

                          <td className="py-2">
                            {order._id.slice(-6)}
                          </td>

                          <td>
                            ₹{order.totalAmount}
                          </td>

                          <td>

                            <span className="px-2 py-1 text-xs rounded-full bg-[#B76E79]/20 text-[#B76E79]">
                              {order.orderStatus}
                            </span>

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                )}

              </div>

            </div>

          ) : (

            <Outlet />

          )}

        </div>

      </div>

    </div>
  );
};

export default Admin;