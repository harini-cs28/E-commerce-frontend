import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { CheckCircle, Truck, ArrowRight, Home } from "lucide-react";

const OrderSuccess = () => {
  const navigate = useNavigate();
  const { orderId } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("token");

  const API_BASE = import.meta.env.VITE_API_BASE_URL || "localhost:4000";

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`http://${API_BASE}/orders/${orderId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }

        if (res.ok) {
          const data = await res.json();
          setOrder(data);
        } else {
          setError("Order not found");
        }
      } catch (err) {
        setError("Failed to load order details");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, token]);

  const estimatedDelivery = () => {
    if (!order) return null;
    const orderedDate = new Date(order.createdAt || order.orderedAt);
    const est = new Date(orderedDate);
    est.setDate(est.getDate() + 5);
    return est.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F5F2] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin inline-block h-12 w-12 border-4 border-[#B76E79] border-t-transparent rounded-full mb-4" />
          <p className="text-gray-500">Loading order...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#F8F5F2] flex items-center justify-center px-6">
        <div className="text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{error || "Order not found"}</h2>
          <button
            onClick={() => navigate("/products")}
            className="px-6 py-3 bg-black text-white rounded-xl hover:bg-[#B76E79] transition"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const deliveryAddress = order.shippingAddress || {};
  const orderDate = new Date(order.createdAt || order.orderedAt).toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const orderTime = new Date(order.createdAt || order.orderedAt).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="min-h-screen bg-[#F8F5F2]">
      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="text-green-600" size={48} />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Order Placed Successfully!
          </h1>
          <p className="text-gray-600 text-lg">
            Thank you for shopping with UrbanStyle. Your order has been confirmed.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 mb-8">
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
                Order Details
              </h2>
              <p className="text-lg font-bold text-gray-900 mb-2">#{order._id}</p>
              <p className="text-gray-600 mb-1">
                <span className="font-medium">Date:</span> {orderDate} at {orderTime}
              </p>
              <p className="text-gray-600 mb-1">
                <span className="font-medium">Payment Method:</span> {order.paymentMethod || "COD"}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Payment Status:</span>
                <span className={`ml-2 px-2 py-0.5 rounded text-xs font-medium ${
                  order.paymentStatus === "Paid" ? "bg-green-100 text-green-600" : "bg-yellow-100 text-yellow-600"
                }`}>
                  {order.paymentStatus || "Pending"}
                </span>
              </p>
            </div>
            <div>
              <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
                Delivery Address
              </h2>
              <p className="text-gray-900 font-medium mb-1">{deliveryAddress.name || "N/A"}</p>
              <p className="text-gray-600 mb-1">{deliveryAddress.address || deliveryAddress.street || "N/A"}</p>
              <p className="text-gray-600 mb-1">
                {deliveryAddress.city}, {deliveryAddress.pincode}
              </p>
              <p className="text-gray-600">Phone: {deliveryAddress.phone || "N/A"}</p>
              <p className="mt-4 text-sm text-gray-500">
                Estimated Delivery: <span className="font-medium text-gray-900">{estimatedDelivery()}</span>
              </p>
            </div>
          </div>

          <div className="bg-[#F8F5F2] rounded-xl p-6 border border-gray-100">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">
              Order Summary
            </h2>
            {(order.items || []).map((item, idx) => (
              <div key={idx} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover border"
                  />
                  <div>
                    <p className="text-gray-900 font-medium">{item.name}</p>
                    <p className="text-sm text-gray-500">Qty: {item.qty}</p>
                  </div>
                </div>
                <span className="text-gray-900 font-semibold">
                  ₹{(item.price * item.qty).toLocaleString()}
                </span>
              </div>
            ))}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Items Price</span>
                <span>₹{order.itemsPrice || 0}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mb-4">
                <span>Delivery</span>
                <span className={order.shippingPrice === 0 ? "text-green-600" : "text-gray-600"}>
                  {order.shippingPrice === 0 ? "FREE" : `₹${order.shippingPrice}`}
                </span>
              </div>
              <div className="flex justify-between font-bold text-lg text-gray-900">
                <span>Total</span>
                <span>₹{order.totalAmount || 0}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate(`/order-tracking/${order._id}`)}
            className="py-4 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition flex items-center justify-center gap-2"
          >
            <Truck size={18} /> Track Order
          </button>
          <button
            onClick={() => navigate("/orders")}
            className="py-4 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition flex items-center justify-center gap-2"
          >
            <Home size={18} /> View My Orders
          </button>
          <button
            onClick={() => navigate("/products")}
            className="py-4 rounded-xl bg-black text-white font-semibold hover:bg-[#B76E79] transition flex items-center justify-center gap-2"
          >
            <ArrowRight size={18} /> Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;