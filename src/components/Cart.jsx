import React from "react";
import { useState, useEffect } from "react";

const Cart = () => {
  // const cartItems = [
  //   { id: 1, name: "Smartphone", price: 25000, qty: 1 },
  //   { id: 2, name: "Smart Headphones", price: 2000, qty: 2 },
  // ];
  const[cartItems,setCartItems] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch("http://localhost:4000/cart");
      const data = await response.json();
      setCartItems(data);
    };
    fetchData();
  },[]);

  const total = cartItems.reduce((s, it) => s + it.price * it.qty, 0);
  
  const placeOrder = async () => {
    const orderData = {
      items: cartItems,
      totalAmount: total,
    };

    await fetch("http://localhost:4000/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderData),
    });

    alert("Order placed successfully");
    setCartItems([]); // clear cart UI
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Cart</h2>

      {cartItems.length === 0 ? (
        <p className="text-slate-600">Your cart is empty.</p>
      ) : (
        <div className="space-y-4">
          {cartItems.map((it) => (
            <div key={it.id} className="flex justify-between items-center bg-white p-3 rounded shadow w-[400px]">
              <div>
                <div className="font-semibold">{it.name}</div>
                <div className="text-sm text-slate-500">Qty: {it.qty}</div>
              </div>
              <div className="text-right">
                <div className="font-bold">₹{it.price * it.qty}</div>
              </div>
            </div>
          ))}

          <div className="flex justify-between items-center font-bold text-lg">
            <span>Total</span>
            <span>₹{total}</span>
          </div>

          <button className="w-full py-2 bg-green-600 text-white rounded">Place Order</button>
        </div>
      )}
    </div>
  );
};
export default Cart;
