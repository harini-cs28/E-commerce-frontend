import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Package, ShoppingCart, IndianRupee, RefreshCcw, Search } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [newOrderAlert, setNewOrderAlert] = useState(false);
  const [lastOrderCount, setLastOrderCount] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadData = () => {
    fetchProducts();
    fetchOrders();
  };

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
      const ordersArray = Array.isArray(data) ? data : [];
      if (ordersArray.length > lastOrderCount && lastOrderCount !== 0) {
        setNewOrderAlert(true);
      }
      setLastOrderCount(ordersArray.length);
      setOrders(ordersArray);
    } catch (err) {
      console.log(err);
    }
  };

  const orderStats = {};
  orders.forEach((order) => {
    const date = new Date(order.createdAt || Date.now()).toLocaleDateString();
    orderStats[date] = (orderStats[date] || 0) + 1;
  });

  const chartData = Object.keys(orderStats).map((date) => ({
    date,
    orders: orderStats[date]
  }));

  const revenue = orders.reduce(
    (sum, order) => sum + (order.totalAmount || order.itemsPrice || 0),
    0
  );

  const pendingOrders = orders.filter(
    (o) => o.orderStatus === "Placed"
  ).length;

  const filteredOrders = orders
    .filter(order =>
      order._id.toLowerCase().includes(search.toLowerCase())
    )
    .filter(order =>
      statusFilter === "all" || order.orderStatus === statusFilter
    );

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="px-12 py-10 bg-white min-h-screen space-y-10">

      {/* New order alert */}
      {newOrderAlert && (
        <div className="bg-green-100 text-green-700 px-6 py-4 rounded-xl shadow flex justify-between items-center">
          <span className="font-medium">
            🎉 New order received!
          </span>
          <button
            onClick={() => {
              setNewOrderAlert(false);
              navigate("/admin/orders");
            }}
            className="text-sm underline font-semibold"
          >
            View Orders
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">
            Admin Dashboard
          </h1>
          <p className="text-gray-500">
            Monitor your store performance
          </p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-xl hover:opacity-90 transition"
        >
          <RefreshCcw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics cards */}
      <div className="grid md:grid-cols-3 gap-6">

        <div
          onClick={() => navigate("/admin/manage-products")}
          className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl hover:scale-[1.03] transition cursor-pointer flex justify-between items-center"
        >
          <div>
            <p className="text-gray-500 text-sm">Total Products</p>
            <h2 className="text-2xl font-bold">{products.length}</h2>
          </div>
          <div className="p-3 bg-[#B76E79]/20 rounded-xl">
            <Package size={22} className="text-[#B76E79]" />
          </div>
        </div>

        <div
          onClick={() => navigate("/admin/orders")}
          className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl hover:scale-[1.03] transition cursor-pointer flex justify-between items-center"
        >
          <div>
            <p className="text-gray-500 text-sm">Total Orders</p>
            <h2 className="text-2xl font-bold">{orders.length}</h2>
          </div>
          <div className="p-3 bg-[#B76E79]/20 rounded-xl">
            <ShoppingCart size={22} className="text-[#B76E79]" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition flex justify-between items-center">
          <div>
            <p className="text-gray-500 text-sm">Revenue</p>
            <h2 className="text-2xl font-bold text-[#B76E79] mt-1">
              ₹{revenue}
            </h2>
          </div>
          <div className="p-3 bg-[#B76E79]/20 rounded-xl">
            <IndianRupee size={22} className="text-[#B76E79]" />
          </div>
        </div>

      </div>

      {/* Orders analytics chart */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">
          Orders Analytics
        </h2>

        {chartData.length === 0 ? (
          <p className="text-gray-400">
            No analytics data yet
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={chartData}>
              <defs>
                <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#B76E79" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#B76E79" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "10px",
                  border: "none",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
                }}
              />
              <Line
                type="monotone"
                dataKey="orders"
                stroke="#B76E79"
                strokeWidth={3}
                dot={{ r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}

      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">
          Recent Orders
        </h2>
        <table className="w-full">
          <thead className="border-b text-gray-500 text-sm">
            <tr>
              <th className="py-3 text-left">Order ID</th>
              <th>Payment</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-6 text-center text-gray-400">
                  No orders yet
                </td>
              </tr>
            ) : (
              orders.slice(0, 5).map((order) => (
                <tr
                  key={order._id}
                  className="border-b hover:bg-gray-50 transition"
                >
                  <td className="py-3">
                    {order._id.slice(-6)}
                  </td>
                  <td>
                    {order.paymentMethod || "COD"}
                  </td>
                  <td className="text-[#B76E79] font-semibold">
                    ₹{order.totalAmount || order.itemsPrice}
                  </td>
                  <td>
                    <span className="px-3 py-1 rounded-full text-sm bg-[#B76E79]/20 text-[#B76E79]">
                      {order.orderStatus || "Placed"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default AdminDashboard;