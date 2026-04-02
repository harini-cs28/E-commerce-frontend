import { useLocation, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const Checkout = () => {

  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem("token");

  const { cart = [], subtotal = 0, deliveryCharge = 0, total = 0 } =
    location.state || {};

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);

  /* ================= REDIRECT IF NO CART ================= */

  useEffect(() => {
    if (!cart || cart.length === 0) {
      navigate("/cart");
    }
  }, []);

  /* ================= FETCH USER ADDRESSES ================= */

  useEffect(() => {

    const fetchProfile = async () => {

      try {

        const res = await fetch("http://localhost:4000/profile", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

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

    fetchProfile();

  }, []);

  /* ================= PLACE ORDER ================= */

  const placeOrder = async () => {

    if (!selectedAddress) {
      toast.error("Please select address");
      return;
    }

    try {

      const orderItems = cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        qty: item.qty,
        image: item.image
      }));

      const orderData = {

        items: orderItems,

        shippingAddress: selectedAddress,

        paymentMethod: "COD",

        itemsPrice: subtotal,

        shippingPrice: deliveryCharge,

        totalAmount: total

      };

      const res = await fetch("http://localhost:4000/orders", {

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

        /* OPTIONAL: CLEAR CART AFTER ORDER */

        await fetch("http://localhost:4000/cart/clear", {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        navigate("/orders");

      } else {

        toast.error(data.message || "Order failed");

      }

    } catch (err) {

      toast.error("Checkout failed");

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

              <p>No address saved</p>

              <button
                onClick={() => navigate("/add-address")}
                className="text-blue-600 mt-2"
              >
                + Add Address
              </button>

            </div>

          )}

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

          <hr className="my-4" />

          <div className="flex justify-between mb-2">

            <span>Subtotal</span>

            <span>₹{subtotal}</span>

          </div>

          <div className="flex justify-between mb-2">

            <span>Delivery</span>

            <span>
              {deliveryCharge === 0
                ? "FREE"
                : `₹${deliveryCharge}`}
            </span>

          </div>

          <div className="flex justify-between font-bold text-lg mt-4">

            <span>Total</span>

            <span>₹{total}</span>

          </div>

          <button
            onClick={placeOrder}
            className="w-full mt-6 py-3 bg-black text-white rounded-lg hover:bg-[#B76E79]"
          >
            Place Order
          </button>

        </div>

      </div>

    </div>

  );

};

export default Checkout;