import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/orders`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        const data = await res.json();

        if (Array.isArray(data)) {
          setOrders(data);
        } else {
          setOrders([]);
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
      }
    };

    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    if (status === "Delivered") return "text-green-600 bg-green-100";
    if (status === "Shipped") return "text-blue-600 bg-blue-100";
    if (status === "Cancelled") return "text-red-600 bg-red-100";
    return "text-gray-600 bg-gray-100";
  };

  /* ⭐ ORDER PROGRESS BAR */
  const OrderProgress = ({ status }) => {
    const steps = ["Placed", "Processing", "Shipped", "Out for Delivery", "Delivered"];
    const activeIndex = steps.indexOf(status);
    if (activeIndex === -1) {
      // Cancelled or unknown status
      return (
        <div className="flex items-center justify-between mt-4 mb-2">
          <span className="text-sm text-red-600 font-medium">Cancelled</span>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-between mt-4 mb-2">

        {steps.map((step, index) => (
          <div key={step} className="flex-1 flex items-center">

            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
              ${
                index <= activeIndex
                  ? "bg-green-500 text-white"
                  : "bg-gray-300 text-gray-600"
              }`}
            >
              {index + 1}
            </div>

            <span
              className={`ml-2 text-xs ${
                index <= activeIndex
                  ? "text-green-600 font-semibold"
                  : "text-gray-400"
              }`}
            >
              {step}
            </span>

            {index !== steps.length - 1 && (
              <div
                className={`flex-1 h-[2px] mx-2 ${
                  index < activeIndex
                    ? "bg-green-500"
                    : "bg-gray-300"
                }`}
              ></div>
            )}

          </div>
        ))}

      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">

      {/* HEADER */}
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold">My Orders</h1>
        <p className="text-gray-500 text-sm mt-2">
          {orders.length} order{orders.length !== 1 && "s"} placed
        </p>
      </div>

      {/* EMPTY STATE */}
      {orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg mb-4">
            You haven't placed any orders yet 🛍️
          </p>

          <a
            href="/products"
            className="bg-black text-white px-6 py-3 rounded-lg"
          >
            Start Shopping
          </a>
        </div>
      ) : (
        orders.map((order) => (

          <div
            key={order._id}
            className="bg-white border rounded-xl shadow-md p-6 mb-8 hover:shadow-lg transition"
          >

            {/* ORDER HEADER */}
            <div className="flex justify-between items-center mb-4 flex-wrap gap-2">

              <div>
                <p className="font-semibold text-black">
                  Order ID: {order._id}
                </p>

                <p className="text-sm text-gray-500">
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString()
                    : ""}
                </p>
              </div>

              <span
                className={`px-3 py-1 text-xs rounded-full font-medium ${getStatusColor(
                  order.orderStatus
                )}`}
              >
                {order.orderStatus}
              </span>

            </div>

            {/* ⭐ ORDER TRACKING */}
            <OrderProgress status={order.orderStatus} />

            {/* ORDER ITEMS */}
            {(order.items || []).map((item, index) => (

              <div
                key={index}
                className="flex justify-between items-center border-b py-4"
              >

                <div className="flex items-center gap-4">

                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-lg object-cover border"
                  />

                  <div>
                    <p className="font-medium text-black">
                      {item.name}
                    </p>

                    <p className="text-sm text-gray-500">
                      Qty: {item.qty}
                    </p>
                  </div>

                </div>

                <p className="font-semibold text-black">
                  ₹{item.price}
                </p>

              </div>

            ))}

            {/* BILL SUMMARY */}
            <div className="mt-4 text-right">

              <p className="text-gray-600 text-sm">
                Subtotal: ₹{order.itemsPrice}
              </p>

              <p className="text-gray-600 text-sm">
                Delivery: FREE
              </p>

              <p className="font-bold text-lg mt-2">
                Total: ₹{order.totalAmount}
              </p>

            </div>

            {/* ACTION BUTTON */}
            <div className="mt-4 flex justify-end gap-3">

              <button
                onClick={() => navigate(`/order-tracking/${order._id}`)}
                className="px-4 py-2 text-sm rounded-lg border border-black hover:bg-black hover:text-white transition"
              >
                Track Order
              </button>

              <button
                className="px-4 py-2 text-sm rounded-lg border border-black hover:bg-black hover:text-white transition"
              >
                Buy Again
              </button>

            </div>

          </div>

        ))
      )}

    </div>
  );
};

export default Orders;