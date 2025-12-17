import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    fetch("http://localhost:4000/orders", {
      headers: {
        Authorization: token,   // ✅ RAW TOKEN (no Bearer)
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Unauthorized");
        }
        return res.json();
      })
      .then((data) => setOrders(data))
      .catch((err) => {
        console.error(err);
        navigate("/login");
      });
  }, [navigate]);

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">My Orders</h2>

      {orders.length === 0 ? (
        <p>No orders found</p>
      ) : (
        orders.map((order, index) => (
          <div key={index} className="border p-3 mb-3 w-[400px]">
            <p><b>Total:</b> ₹{order.totalAmount}</p>
            <p><b>Status:</b> {order.orderStatus}</p>

            {order.items?.map((it, i) => (
              <div key={i}>
                {it.name} × {it.qty} – ₹{it.price}
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
};

export default Orders;
