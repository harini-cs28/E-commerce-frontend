import React, { useRef, useState, useEffect } from "react";
import Banner from "./Banner";
import { ChevronLeft, ChevronRight, Heart, Minus, Plus, Trash2 } from "lucide-react";

const Home = () => {
  const sliderRef = useRef(null);
  const [wishlist, setWishlist] = useState(() => {
    return JSON.parse(localStorage.getItem("wishlist")) || [];
  });

  const toggleWishlist = (product) => {
    const exists = wishlist.find((item) => item.id === product.id);
    const updated = exists
      ? wishlist.filter((item) => item.id !== product.id)
      : [...wishlist, product];
    setWishlist(updated);
    localStorage.setItem("wishlist", JSON.stringify(updated));
  };

  const scroll = (dir) => {
    sliderRef.current.scrollBy({
      left: dir === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  const [userId, setUserId] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));

  // State for trending/best-sellers/new-arrivals
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE = `http://${import.meta.env.VITE_API_BASE_URL}`;

  // Fetch user info
  const fetchUserInfo = async () => {
    try {
      const res = await fetch(`${API_BASE}/profile`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      // /profile returns user object directly (not wrapped in data.user)
      if (data && data._id) {
        setUserId(data._id);
      }
    } catch (err) {
      console.log("fetchUserInfo error:", err);
    }
  };

  // Generic fetch with auth header when token exists
  const fetchWithAuth = async (url) => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const res = await fetch(url, { headers });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP ${res.status}`);
    }
    return res.json();
  };

  // Fetch trending products (personalized for logged-in, fallback for logged-out)
  const fetchTrendingProducts = async () => {
    try {
      if (userId && token) {
        // Personalized trending for logged-in user
        const trending = await fetchWithAuth(`${API_BASE}/orders/trending`);
        setTrendingProducts(trending);
      } else {
        // Fallback: general products for logged-out visitors
        const products = await fetch(`${API_BASE}/products`).then(r => r.json());
        setTrendingProducts(products.slice(0, 5));
      }
    } catch (err) {
      console.log("fetchTrendingProducts error:", err);
      setTrendingProducts([]);
    }
  };

  // Fetch best sellers (personalized for logged-in, fallback for logged-out)
  const fetchBestSellers = async () => {
    try {
      if (userId && token) {
        const bestSellersData = await fetchWithAuth(`${API_BASE}/orders/best-sellers`);
        setBestSellers(bestSellersData);
      } else {
        const products = await fetch(`${API_BASE}/products`).then(r => r.json());
        setBestSellers(products.slice(0, 6));
      }
    } catch (err) {
      console.log("fetchBestSellers error:", err);
      setBestSellers([]);
    }
  };

  // Fetch new arrivals (personalized for logged-in, fallback for logged-out)
  const fetchNewArrivals = async () => {
    try {
      if (userId && token) {
        const arrivals = await fetchWithAuth(`${API_BASE}/orders/new-arrivals`);
        setNewArrivals(arrivals);
      } else {
        const products = await fetch(`${API_BASE}/products`).then(r => r.json());
        // Sort by createdAt descending for new arrivals
        const sorted = [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setNewArrivals(sorted.slice(0, 6));
      }
    } catch (err) {
      console.log("fetchNewArrivals error:", err);
      setNewArrivals([]);
    }
  };

  useEffect(() => {
    fetchUserInfo();
  }, []);

  useEffect(() => {
    const loadHomepageProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([
          fetchTrendingProducts(),
          fetchBestSellers(),
          fetchNewArrivals()
        ]);
      } catch (err) {
        setError("Failed to load products");
        console.log("Homepage products load error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadHomepageProducts();
  }, [userId, token]);

  // Cart-like functions for new arrivals section
  const updateQty = async (productId, newQty) => {
    if (newQty < 1) return;
    console.log("Update qty:", productId, newQty);
  };

  const removeItem = (productId) => {
    console.log("Remove item:", productId);
  };

  return (
    <div className="space-y-20">
      <Banner />
      <section className="max-w-6xl mx-auto px-6">
        <h2 className="text-2xl font-bold mb-6">Trending Right Now 🔥</h2>

        <div className="relative">
          <button
            onClick={() => scroll("left")}
            className="absolute -left-5 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg p-2 rounded-full"
          >
            <ChevronLeft />
          </button>

          <div
            ref={sliderRef}
            className="flex gap-6 overflow-hidden scroll-smooth"
          >
            {loading ? (
              <div className="min-w-[280px] text-center text-gray-400 py-10">Loading...</div>
            ) : error ? (
              <div className="min-w-[280px] text-center text-red-500 py-10">
                Failed to load trending products
              </div>
            ) : trendingProducts.length === 0 ? (
              <div className="min-w-[280px] text-center text-gray-400 py-10">
                No trending products found
              </div>
            ) : trendingProducts.map((item, idx) => (
              <div
                key={item._id || item.id}
                className="min-w-[280px] relative rounded-xl overflow-hidden"
              >
                <span className="absolute top-3 left-3 bg-black text-white text-xs px-3 py-1 rounded-full">
                  #{idx + 1}
                </span>

                <span className="absolute top-3 right-3 bg-[#B76E79] text-white text-xs px-3 py-1 rounded-full">
                  {item.name}
                </span>

                <img
                  src={item.image}
                  alt={item.name}
                  className="h-72 w-full object-cover"
                />

                <div className="absolute inset-0 bg-black/30" />

                <p className="font-semibold text-center">{item.name}</p>
              </div>
            ))}
          </div>

          <button
            onClick={() => scroll("right")}
            className="absolute -right-5 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg p-2 rounded-full"
          >
            <ChevronRight />
          </button>
        </div>

        <section className="max-w-6xl mx-auto px-6 pb-16">
          <h2 className="text-2xl font-bold mb-8">Best Sellers ✨</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-md p-4 animate-pulse">
                  <div className="h-40 bg-gray-200 rounded mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
                </div>
              ))
            ) : error ? (
              <div className="col-span-full text-center text-red-500 py-10">
                Failed to load best sellers
              </div>
            ) : bestSellers.length === 0 ? (
              <div className="col-span-full text-center text-gray-400 py-10">
                No best sellers found
              </div>
            ) : bestSellers.map((p) => (
              <div
                key={p._id || p.id}
                className="relative bg-white rounded-xl shadow-md p-4 hover:shadow-xl transition"
              >
                <span className="absolute top-3 left-3 bg-black text-white text-xs px-3 py-1 rounded-full">
                  🔥 Best Seller
                </span>
                <button
                  onClick={() => toggleWishlist(p)}
                  className="absolute top-3 right-3 bg-white p-2 rounded-full shadow hover:scale-110 transition"
                >
                  <Heart
                    size={18}
                    className={
                      wishlist.some((item) => item.id === (p._id || p.id))
                        ? "text-red-500 fill-red-500"
                        : "text-gray-400"
                    }
                  />
                </button>

                <div className="h-40 flex items-center justify-center mb-4">
                  <img src={p.image} alt={p.name} className="h-full object-contain" />
                </div>

                <p className="font-semibold text-center">{p.name}</p>
                <p className="text-[#B76E79] font-bold text-center mt-1">
                  ₹{p.price}
                </p>

                <button className="w-full mt-4 py-2 rounded-lg bg-black text-white hover:bg-[#B76E79] hover:text-black transition">
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        </section>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-bold mb-8">New Arrivals</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-md p-4 animate-pulse">
                <div className="h-40 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
              </div>
            ))
          ) : error ? (
            <div className="col-span-full text-center text-red-500 py-10">
              Failed to load new arrivals
            </div>
          ) : newArrivals.length === 0 ? (
            <div className="col-span-full text-center text-gray-400 py-10">
              No new arrivals found
            </div>
          ) : newArrivals.map((p) => (
            <div
              key={p._id || p.id}
              className="relative bg-white rounded-xl shadow-md p-4 hover:shadow-xl transition"
            >
              <div className="flex items-center gap-3 mb-4">
                <h3 className="font-semibold text-black truncate">{p.name}</h3>
                <p className="text-sm text-[#B76E79] font-bold mt-1">
                  ₹{p.price}
                </p>
              </div>

              <div className="flex items-center gap-3 mt-3">
                <button
                  onClick={()=>updateQty(p._id || p.id, (p.qty || 1)-1)}
                  className="p-1 border rounded hover:bg-gray-100"
                >
                  <Minus size={14}/>
                </button>

                <span className="font-medium">{p.qty || 1}</span>

                <button
                  onClick={()=>updateQty(p._id || p.id, (p.qty || 1)+1)}
                  className="p-1 border rounded hover:bg-gray-100"
                >
                  <Plus size={14}/>
                </button>
              </div>

              <div className="text-right space-y-2">
                <p className="font-bold">₹{p.price * (p.qty || 1)}</p>
              </div>

              <button
                onClick={()=>removeItem(p._id || p.id)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 size={18}/>
              </button>

            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;