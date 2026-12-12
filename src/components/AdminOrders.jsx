import { useEffect, useState } from "react";
import { Truck, CheckCircle, Search, X } from "lucide-react";

const AdminOrders = () => {

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchOrders();
  }, []);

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
      setLoading(false);

    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {

    const token = localStorage.getItem("token");

    await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/orders/${id}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ orderStatus: status })
    });

    fetchOrders();
  };

  const totalOrders = orders.length;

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

  return (
    <div className="px-12 py-10 bg-white min-h-screen">

      {/* HEADER */}

      <div className="mb-12">
        <h1 className="text-3xl font-bold text-black">
          Orders Management
        </h1>
        <p className="text-gray-500 mt-1">
          Track and manage customer orders
        </p>
      </div>

      {/* DASHBOARD CARDS */}

      <div className="grid grid-cols-3 gap-6 mb-12">

        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
          <p className="text-gray-500 text-sm">Total Orders</p>
          <h2 className="text-2xl font-bold mt-1">{totalOrders}</h2>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
          <p className="text-gray-500 text-sm">Revenue</p>
          <h2 className="text-2xl font-bold text-[#B76E79] mt-1">
            ₹{revenue}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
          <p className="text-gray-500 text-sm">Pending Orders</p>
          <h2 className="text-2xl font-bold text-yellow-600 mt-1">
            {pendingOrders}
          </h2>
        </div>

      </div>

      {/* SEARCH BAR */}

      <div className="flex justify-between items-center mb-8">

        <div className="relative w-96">

          <Search
            size={18}
            className="absolute left-4 top-3 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search Order ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 rounded-full
            bg-gray-50 shadow-sm
            focus:bg-white focus:shadow-md
            focus:ring-2 focus:ring-[#B76E79]
            outline-none transition"
          />

        </div>

      </div>

      {/* STATUS FILTER */}

      <div className="flex gap-3 mb-10">

        {["all", "Placed", "Processing", "Shipped", "Out for Delivery", "Delivered", "Cancelled"].map((s) => (

          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-5 py-1.5 rounded-full text-sm transition

            ${statusFilter === s
              ? "bg-[#B76E79] text-white shadow"
              : "bg-gray-100 hover:bg-gray-200"}`}
          >
            {s}
          </button>

        ))}

      </div>

      {/* TABLE */}

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-50 text-sm text-gray-600">

            <tr>
              <th className="p-5 text-left">Order ID</th>
              <th>Date</th>
              <th>Items</th>
              <th>Method</th>
              <th>Payment</th>
              <th>Total</th>
              <th>Status</th>
              <th className="text-center">Update</th>
            </tr>

          </thead>

          <tbody>

            {loading && (
              <tr>
                <td colSpan="8" className="text-center py-10 text-gray-400">
                  Loading orders...
                </td>
              </tr>
            )}

            {!loading && filteredOrders.map((order) => (

              <tr
                key={order._id}
                className="hover:bg-gray-50 transition"
              >

                <td className="p-5 text-sm text-gray-500">
                  {order._id.slice(-6)}
                </td>

                <td>
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>

                <td>{order.items?.length || 0}</td>

                <td>{order.paymentMethod}</td>

                <td>

                  <span className={`px-3 py-1 rounded-full text-sm

                    ${order.paymentStatus === "Paid"
                      ? "bg-green-100 text-green-600"
                      : "bg-yellow-100 text-yellow-600"
                    }`}>

                    {order.paymentStatus || "Pending"}

                  </span>

                </td>

                <td className="text-[#B76E79] font-semibold">
                  ₹{order.totalAmount || order.itemsPrice}
                </td>

                <td>

                  <span className={`px-3 py-1 rounded-full text-sm

                    ${order.orderStatus === "Delivered"
                      ? "bg-green-100 text-green-600"
                      : order.orderStatus === "Shipped" || order.orderStatus === "Out for Delivery"
                      ? "bg-blue-100 text-blue-600"
                      : order.orderStatus === "Processing"
                      ? "bg-blue-100 text-blue-600"
                      : order.orderStatus === "Cancelled"
                      ? "bg-red-100 text-red-600"
                      : "bg-yellow-100 text-yellow-600"
                    }`}>

                    {order.orderStatus}

                  </span>

                </td>

                <td className="flex justify-center gap-3 py-4">

                  {order.orderStatus === "Placed" && (
                    <>
                      <button
                        onClick={() => updateStatus(order._id, "Processing")}
                        className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition"
                        title="Mark as Processing"
                      >
                        <Truck size={16} />
                      </button>
                      <button
                        onClick={() => updateStatus(order._id, "Cancelled")}
                        className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition"
                        title="Cancel Order"
                      >
                        <X size={16} />
                      </button>
                    </>
                  )}
                  {order.orderStatus === "Processing" && (
                    <>
                      <button
                        onClick={() => updateStatus(order._id, "Shipped")}
                        className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition"
                        title="Mark as Shipped"
                      >
                        <Truck size={16} />
                      </button>
                      <button
                        onClick={() => updateStatus(order._id, "Cancelled")}
                        className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition"
                        title="Cancel Order"
                      >
                        <X size={16} />
                      </button>
                    </>
                  )}
                  {order.orderStatus === "Shipped" && (
                    <>
                      <button
                        onClick={() => updateStatus(order._id, "Out for Delivery")}
                        className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition"
                        title="Out for Delivery"
                      >
                        <Truck size={16} />
                      </button>
                      <button
                        onClick={() => updateStatus(order._id, "Cancelled")}
                        className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition"
                        title="Cancel Order"
                      >
                        <X size={16} />
                      </button>
                    </>
                  )}
                  {order.orderStatus === "Out for Delivery" && (
                    <>
                      <button
                        onClick={() => updateStatus(order._id, "Delivered")}
                        className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-600 hover:text-white transition"
                        title="Mark as Delivered"
                      >
                        <CheckCircle size={16} />
                      </button>
                    </>
                  )}
                  {order.orderStatus === "Delivered" && (
                    <span className="text-xs text-green-600 font-medium">Delivered</span>
                  )}
                  {order.orderStatus === "Cancelled" && (
                    <span className="text-xs text-red-600 font-medium">Cancelled</span>
                  )}

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
};

export default AdminOrders;