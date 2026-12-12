import { useLocation, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem("token");

  const { subtotal = 0, deliveryCharge = 0, total = 0 } =
    location.state || {};

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  /* ================= REDIRECT IF NO CART ================= */

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchCart();
    fetchProfile();
  }, [token]);

  /* ================= FETCH CART FROM BACKEND ================= */

  const fetchCart = async () => {
    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setCart(data);
      }
      if (data.length === 0) {
        navigate("/cart");
      }
    } catch (err) {
      console.log(err);
      navigate("/cart");
    }
  };

  /* ================= FETCH USER ADDRESSES ================= */

  const fetchProfile = async () => {
    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/profile`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      const data = await res.json();

      setAddresses(data.addresses || []);

      const defaultAddress = data.addresses?.find(
        (a) => a.isDefault
      );

      if (defaultAddress) setSelectedAddress(defaultAddress);

    } catch (err) {
      console.log(err);
    }
  };

  /* ================= SET DEFAULT ADDRESS ================= */

  const setDefault = async (id) => {
    try {
      await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/profile/address/default/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      fetchProfile();
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= DELETE ADDRESS ================= */

  const deleteAddress = async (id) => {
    try {
      await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/profile/address/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      fetchProfile();
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= PLACE ORDER ================= */

  const placeOrder = async () => {

    if (loading) return;

    if (!selectedAddress) {
      toast.error("Please select a delivery address");
      return;
    }

    if (!cart || cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setLoading(true);

    try {

      const orderItems = cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        qty: item.qty,
        image: item.image,
      }));

      const orderData = {
        shippingAddress: selectedAddress,
        paymentMethod: "COD",
      };

      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/orders`, {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify(orderData)

      });

      const data = await res.json();

      if (res.ok) {

        toast.success("Order placed successfully 🎉");

        // Clear local cart state
        setCart([]);

        navigate("/order-success/" + data.orderId);

      } else {

        toast.error(data.error || data.message || "Order failed");

      }

    } catch (err) {

      toast.error("Checkout failed: " + (err.message || "Network error"));

    } finally {

      setLoading(false);

    }

  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">

      <h1 className="text-3xl font-bold mb-8">
        Checkout
      </h1>

      <div className="grid md:grid-cols-2 gap-10">

        {/* ADDRESS SECTION */}

        <div>

          <h2 className="text-xl font-semibold mb-4">
            Select Address
          </h2>

          {addresses.length === 0 && (
            <div className="text-gray-500">
              No address saved
            </div>

          )}

          <button
            onClick={() => navigate("/add-address")}
            className="text-blue-600 mt-2"
          >
            + Add Address
          </button>

          {addresses.map((addr) => (
            <div
              key={addr._id}
              onClick={() => setSelectedAddress(addr)}
              className={`border rounded-lg p-4 mb-4 cursor-pointer
                ${selectedAddress?._id === addr._id
                  ? "border-black bg-gray-50"
                  : "border-gray-200"
                }`}
            >

              <p className="font-semibold">{addr.name}</p>

              <p>{addr.street}</p>

              <p>{addr.city} - {addr.pincode}</p>

              <p>Phone: {addr.phone}</p>

              {addr.isDefault && (
                <span className="text-green-600 text-sm">
                  Default Address
                </span>
              )}

              {!addr.isDefault && (
                <button
                  onClick={()=>setDefault(addr._id)}
                  className="text-blue-600 text-sm"
                >
                  Set Default
                </button>
              )}

              <button
                onClick={()=>deleteAddress(addr._id)}
                className="text-red-500 text-sm"
              >
                Delete
              </button>

            </div>

          ))}

        </div>

        {/* ORDER SUMMARY */}

        <div className="bg-white border rounded-xl p-6 shadow">

          <h2 className="text-xl font-semibold mb-4">
            Order Summary
          </h2>

          {cart.map((item) => (
            <div
              key={item.id}
              className="flex justify-between mb-3"
            >

              <span>
                {item.name} x {item.qty}
              </span>

              <span>
                ₹{item.price * item.qty}
              </span>

            </div>

          ))}

          <hr className="my-4"/>

          <div className="flex justify-between mb-2">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>

          </div>

          <div className="flex justify-between mb-2">
            <span>Delivery</span>
            <span>
              {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
            </span>

          </div>

          <div className="flex justify-between font-bold text-lg mt-4">
            <span>Total</span>
            <span>₹{total}</span>

          </div>

          <button
            onClick={placeOrder}
            disabled={loading || !selectedAddress || cart.length === 0}
            className={`w-full mt-6 py-3 rounded-lg ${
              loading
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-black text-white hover:bg-[#B76E79]"
            }`}
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>

        </div>

      </div>

    </div>

  );
};

export default Checkout;