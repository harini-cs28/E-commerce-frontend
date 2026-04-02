import { useEffect, useState } from "react";
import { Trash2, Plus, Minus } from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";

const Cart = () => {

  const [cart, setCart] = useState([]);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  /* ================= FETCH CART ================= */

  useEffect(() => {

    const fetchCart = async () => {

      try {

        const res = await fetch("http://localhost:4000/cart",{
          headers:{
            Authorization:`Bearer ${token}`
          }
        });

        const data = await res.json();
        setCart(data);

      } catch(err){
        toast.error("Failed to load cart");
      }

    };

    if(token) fetchCart();

  },[token]);

  /* ================= UPDATE QUANTITY ================= */

  const updateQty = async (cartItemId,newQty) => {

    if(newQty < 1) return;

    try{

      await fetch(`http://localhost:4000/cart/${cartItemId}`,{
        method:"PUT",
        headers:{
          "Content-Type":"application/json",
          Authorization:`Bearer ${token}`
        },
        body:JSON.stringify({quantity:newQty})
      });

      setCart(prev =>
        prev.map(item =>
          item.id === cartItemId
            ? {...item,qty:newQty}
            : item
        )
      );

    }catch{
      toast.error("Failed to update quantity");
    }

  };

  /* ================= REMOVE ITEM ================= */

  const removeItem = async (cartItemId) => {

    try{

      await fetch(`http://localhost:4000/cart/${cartItemId}`,{
        method:"DELETE",
        headers:{
          Authorization:`Bearer ${token}`
        }
      });

      setCart(prev => prev.filter(item => item.id !== cartItemId));

      toast.success("Item removed");

    }catch{
      toast.error("Failed to remove item");
    }

  };

  /* ================= CALCULATIONS ================= */

  const subtotal = cart.reduce(
    (sum,item)=>sum + item.price * item.qty,
    0
  );

  const deliveryCharge =
    subtotal >= 999 ? 0 : subtotal > 0 ? 80 : 0;

  const total = subtotal + deliveryCharge;

  /* ================= GO TO CHECKOUT ================= */

  const goToCheckout = () => {

    navigate("/checkout",{
      state:{
        cart,
        subtotal,
        deliveryCharge,
        total
      }
    });

  };

  if(!token)
    return(
      <div className="min-h-screen flex items-center justify-center">
        <button
          onClick={()=>navigate("/login")}
          className="bg-black text-white px-6 py-3 rounded-lg"
        >
          Login to view cart
        </button>
      </div>
    );

  return(

    <div className="max-w-6xl mx-auto px-6 py-10">

      <h1 className="text-3xl font-extrabold mb-8">
        Shopping Cart
      </h1>

      <div className="grid md:grid-cols-3 gap-8">

        {/* CART ITEMS */}

        <div className="md:col-span-2 space-y-6">

          {cart.length === 0 ? (

            <div className="text-center py-20">

              <p className="text-gray-500 text-lg mb-4">
                Your cart is empty 🛒
              </p>

              <button
                onClick={()=>navigate("/products")}
                className="bg-black text-white px-6 py-2 rounded-lg"
              >
                Continue Shopping
              </button>

            </div>

          ) : (

            cart.map(item => (

              <div
                key={item.id}
                className="flex items-center gap-4 bg-white rounded-xl border p-4 shadow-sm"
              >

                {/* IMAGE */}

                <div className="w-24 h-24 bg-gray-50 rounded-lg flex items-center justify-center">

                  <img
                    src={item.image}
                    alt={item.name}
                    className="max-h-full object-contain"
                  />

                </div>

                {/* DETAILS */}

                <div className="flex-1">

                  <h3 className="font-semibold text-black">
                    {item.name}
                  </h3>

                  <p className="text-[#B76E79] font-bold">
                    ₹{item.price}
                  </p>

                  <div className="flex items-center gap-3 mt-3">

                    <button
                      onClick={()=>updateQty(item.id,item.qty-1)}
                      className="p-1 border rounded hover:bg-gray-100"
                    >
                      <Minus size={14}/>
                    </button>

                    <span className="font-medium">
                      {item.qty}
                    </span>

                    <button
                      onClick={()=>updateQty(item.id,item.qty+1)}
                      className="p-1 border rounded hover:bg-gray-100"
                    >
                      <Plus size={14}/>
                    </button>

                  </div>

                </div>

                {/* PRICE + DELETE */}

                <div className="text-right space-y-2">

                  <p className="font-bold">
                    ₹{item.price * item.qty}
                  </p>

                  <button
                    onClick={()=>removeItem(item.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 size={18}/>
                  </button>

                </div>

              </div>

            ))

          )}

        </div>

        {/* ORDER SUMMARY */}

        {cart.length > 0 && (

          <div className="bg-white rounded-2xl border shadow-md p-6 h-fit sticky top-24">

            <h2 className="text-xl font-bold mb-6">
              Order Summary
            </h2>

            <div className="flex justify-between mb-3 text-gray-700">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>

            <div className="flex justify-between mb-3 text-gray-700">

              <span>Delivery</span>

              {deliveryCharge === 0 ? (
                <span className="text-green-600 font-medium">
                  FREE
                </span>
              ) : (
                <span>₹{deliveryCharge}</span>
              )}

            </div>

            <hr className="my-4"/>

            <div className="flex justify-between text-lg font-bold mb-6">

              <span>Total</span>

              <span className="text-[#B76E79]">
                ₹{total}
              </span>

            </div>

            <button
              onClick={goToCheckout}
              className="w-full py-3 rounded-lg bg-black text-white font-semibold hover:bg-[#B76E79] hover:text-black transition"
            >
              Proceed to Checkout
            </button>

          </div>

        )}

      </div>

    </div>

  );

};

export default Cart;