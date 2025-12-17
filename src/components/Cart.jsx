import { useEffect, useState } from "react";
import { Trash2, Plus, Minus } from "lucide-react";

const Cart = () => {
  const [cart, setCart] = useState(null);
  const token = sessionStorage.getItem("token");

  useEffect(() => {
  const token = sessionStorage.getItem("token");

  if (!token) return;

  fetch("http://localhost:4000/cart", {
    headers: {
      Authorization: token,
    },
  })
    .then((res) => res.json())
    .then((data) => setCart(data));
}, []);

  const updateQty = async (itemId, qty) => {
    if (qty < 1) return;

    await fetch(`http://localhost:4000/cart/${itemId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({ quantity: qty }),
    });

    setCart((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p._id === itemId ? { ...p, quantity: qty } : p
      ),
    }));
  };

  const removeItem = async (itemId) => {
    await fetch(`http://localhost:4000/cart/${itemId}`, {
      method: "DELETE",
      headers: { Authorization: token },
    });

    setCart((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p._id !== itemId),
    }));
  };

  const subtotal =
    cart?.products?.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    ) || 0;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-extrabold mb-8">Shopping Cart</h1>

      <div className="grid md:grid-cols-3 gap-8">
        {/* CART ITEMS */}
        <div className="md:col-span-2 space-y-6">
          {!cart || cart.products.length === 0 ? (
            <p className="text-gray-500">Your cart is empty.</p>
          ) : (
            cart.products.map((item) => (
              <div
                key={item._id}
                className="flex gap-4 bg-white border rounded-xl p-4 shadow-sm"
              >
                {/* IMAGE */}
                <div className="w-24 h-24 bg-gray-50 rounded-lg flex items-center justify-center">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="max-h-full object-contain"
                  />
                </div>

                {/* DETAILS */}
                <div className="flex-1">
                  <h3 className="font-semibold">
                    {item.product.name}
                  </h3>

                  <p className="text-[#B76E79] font-bold">
                    ₹{item.product.price}
                  </p>

                  <div className="flex items-center gap-3 mt-3">
                    <button
                      onClick={() =>
                        updateQty(item._id, item.quantity - 1)
                      }
                      className="p-1 border rounded"
                    >
                      <Minus size={14} />
                    </button>

                    <span className="font-medium">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() =>
                        updateQty(item._id, item.quantity + 1)
                      }
                      className="p-1 border rounded"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                {/* TOTAL + REMOVE */}
                <div className="text-right">
                  <p className="font-bold">
                    ₹{item.product.price * item.quantity}
                  </p>

                  <button
                    onClick={() => removeItem(item._id)}
                    className="text-red-500 mt-2"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* ORDER SUMMARY */}
        <div className="bg-white border rounded-2xl p-6 shadow-md h-fit sticky top-24">
          <h2 className="text-xl font-bold mb-6">
            Order Summary
          </h2>

          <div className="flex justify-between mb-3">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>

          <div className="flex justify-between mb-3">
            <span>Delivery</span>
            <span className="text-green-600">FREE</span>
          </div>

          <hr className="my-4" />

          <div className="flex justify-between text-lg font-bold mb-6">
            <span>Total</span>
            <span className="text-[#B76E79]">
              ₹{subtotal}
            </span>
          </div>

          <button className="w-full py-3 bg-black text-white rounded-lg hover:bg-[#B76E79] hover:text-black transition">
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
