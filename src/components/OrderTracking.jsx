import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { CheckCircle, Clock, Truck, Package, Check, ChevronRight } from "lucide-react";

const ORDER_STAGES = [
  { id: "Placed", label: "Order Placed", icon: Check, description: "Your order has been confirmed" },
  { id: "Processing", label: "Processing", icon: Package, description: "We are preparing your order" },
  { id: "Shipped", label: "Shipped", icon: Truck, description: "Your order is on its way" },
  { id: "Out for Delivery", label: "Out for Delivery", icon: Truck, description: "Out for delivery today" },
  { id: "Delivered", label: "Delivered", icon: CheckCircle, description: "Order delivered successfully" },
];

const OrderTracking = () => {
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
        setError("Failed to load order tracking");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, token]);

  const currentStatus = order?.orderStatus || "Placed";
  const currentIndex = ORDER_STAGES.findIndex(s => s.id === currentStatus);
  const statusHistory = order?.statusHistory || [];

  const getStageStatus = (stageId) => {
    const stageIndex = ORDER_STAGES.findIndex(s => s.id === stageId);
    if (stageIndex < currentIndex) return "completed";
    if (stageIndex === currentIndex) return "current";
    return "pending";
  };

  const getStageTime = (stageId) => {
    const entry = statusHistory.find(h => h.status === stageId);
    return entry ? new Date(entry.timestamp).toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }) : null;
  };

  const getStatusColor = (status) => {
    if (status === "Delivered") return "text-green-600 bg-green-100 border-green-200";
    if (status === "Shipped" || status === "Out for Delivery") return "text-blue-600 bg-blue-100 border-blue-200";
    if (status === "Processing") return "text-blue-600 bg-blue-100 border-blue-200";
    if (status === "Cancelled") return "text-red-600 bg-red-100 border-red-200";
    return "text-gray-600 bg-gray-100 border-gray-200";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F5F2] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin inline-block h-12 w-12 border-4 border-[#B76E79] border-t-transparent rounded-full mb-4" />
          <p className="text-gray-500">Loading tracking...</p>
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
            onClick={() => navigate("/orders")}
            className="px-6 py-3 bg-black text-white rounded-xl hover:bg-[#B76E79] transition"
          >
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5F2]">
      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={() => navigate("/orders")}
            className="text-sm text-gray-600 hover:text-[#B76E79] flex items-center gap-1"
          >
            <ChevronRight size={16} /> Back to Orders
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">
                Order Tracking
              </h1>
              <p className="text-sm text-gray-500">Order #{order._id}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(currentStatus)}`}>
              {currentStatus}
            </span>
          </div>

          <div className="space-y-6">
            {ORDER_STAGES.map((stage, idx) => {
              const stageStatus = getStageStatus(stage.id);
              const isCompleted = stageStatus === "completed";
              const isCurrent = stageStatus === "current";
              const stageTime = getStageTime(stage.id);

              return (
                <div key={stage.id} className="group relative">
                  <div className="flex items-start gap-4">
                    {/* Connector line */}
                    {idx > 0 && (
                      <div className="absolute -left-4 top-8 bottom-8 w-0.5">
                        <div className={`h-full ${
                          idx <= currentIndex ? "bg-green-500" : "bg-gray-200"
                        }`} />
                      </div>
                    )}

                    {/* Stage marker */}
                    <div className="relative z-10 flex-shrink-0">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto ${
                          isCompleted
                            ? "bg-green-500 text-white"
                            : isCurrent
                              ? "bg-[#B76E79] text-white shadow-shadow-lg"
                              : "bg-gray-200 text-gray-400"
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle size={16} fill="currentColor" />
                        ) : isCurrent ? (
                          <Clock size={16} fill="currentColor" />
                        ) : (
                          <ChevronRight size={16} fill="currentColor" />
                        )}
                      </div>
                    </div>

                    {/* Stage content */}
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline mb-1">
                        <h3 className={`font-semibold ${
                          isCompleted || isCurrent ? "text-gray-900" : "text-gray-400"
                        }`}>{stage.label}</h3>
                        {stageTime && (
                          <span className="text-xs text-gray-400 ml-2">{stageTime}</span>
                        )}
                      </div>
                      <p className={`text-sm ${
                        isCompleted || isCurrent ? "text-gray-600" : "text-gray-400"
                      }`}>{stage.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">
            Order Summary
          </h2>
          <div className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
            <span className="text-gray-600">Order Total</span>
            <span className="font-bold text-gray-900">₹{order.totalAmount || 0}</span>
          </div>
          <div className="flex justify-between items-center py-3">
            <span className="text-gray-600">Payment Method</span>
            <span className="text-gray-900 font-medium">{order.paymentMethod || "COD"}</span>
          </div>
          <div className="flex justify-between items-center py-3 mt-3 pt-3 border-t border-gray-100">
            <span className="text-gray-600">Payment Status</span>
            <span className={`text-xs font-medium px-2 py-1 rounded ${
              order.paymentStatus === "Paid" ? "bg-green-100 text-green-600" : "bg-yellow-100 text-yellow-600"
            }`}>
              {order.paymentStatus || "Pending"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;