import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Heart, ShoppingCart } from "lucide-react";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("all");
  const [subcategory, setSubcategory] = useState("all");
  const [brand, setBrand] = useState("all");
  const [liked, setLiked] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch("http://localhost:4000/products");
      const data = await response.json();
      setProducts(data);
    };
    fetchData();
  }, []);

  // ✅ Safe filtering
  const filteredProducts = products.filter((p) => {
    if (
      category !== "all" &&
      p.category?.toLowerCase() !== category.toLowerCase()
    )
      return false;

    if (
      subcategory !== "all" &&
      p.subcategory?.toLowerCase() !== subcategory.toLowerCase()
    )
      return false;

    if (brand !== "all" && p.brand !== brand) return false;

    return true;
  });

  const toggleLike = (id) => {
    setLiked((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const addToCart = async (product) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }

    await fetch("http://localhost:4000/cart", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        productId: product.id,
      }),
    });

    alert("Added to Cart!");
  };

  return (
    <div className="min-h-screen bg-white px-6 py-12">

      {/* TITLE */}
      <h2 className="text-3xl font-bold text-center mb-2">
        Our Collection
      </h2>

      {category !== "all" && (
        <p className="text-center text-sm text-gray-400 mb-8 capitalize tracking-wide">
          {category}
          {subcategory !== "all" && ` / ${subcategory}`}
        </p>
      )}

      {/* CATEGORY FILTER */}
      <div className="flex justify-center gap-4 flex-wrap mb-6">
        {["all", "fashion", "beauty", "shoes"].map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat);
              setSubcategory("all");
              setBrand("all");
            }}
            className={`relative px-6 py-2 rounded-full text-sm font-medium transition-all duration-300
              ${
                category === cat
                  ? "bg-black text-white shadow-lg scale-105"
                  : "bg-gray-100 text-black hover:bg-[#B76E79] hover:text-white"
              }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {/* SUBCATEGORY FILTER */}
      {category !== "all" && (
        <div className="flex justify-center gap-3 flex-wrap mb-12">

          {/* Divider Line */}
          <div className="w-full flex justify-center mb-4">
            <div className="h-[1px] w-40 bg-gray-200"></div>
          </div>

          {(category === "fashion" || category === "shoes") &&
            ["all", "men", "women", "boys", "girls"].map((sub) => (
              <button
                key={sub}
                onClick={() => setSubcategory(sub)}
                className={`px-5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-300
                ${
                  subcategory === sub
                    ? "bg-[#B76E79] text-white shadow-md scale-105"
                    : "bg-gray-100 text-gray-700 hover:bg-black hover:text-white"
                }`}
              >
                {sub.charAt(0).toUpperCase() + sub.slice(1)}
              </button>
            ))}

          {category === "beauty" &&
            ["all", "skincare", "makeup", "haircare", "grooming"].map(
              (sub) => (
                <button
                  key={sub}
                  onClick={() => setSubcategory(sub)}
                  className={`px-5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-300
                  ${
                    subcategory === sub
                      ? "bg-[#B76E79] text-white shadow-md scale-105"
                      : "bg-gray-100 text-gray-700 hover:bg-black hover:text-white"
                  }`}
                >
                  {sub.charAt(0).toUpperCase() + sub.slice(1)}
                </button>
              )
            )}
        </div>
      )}

      {/* PRODUCTS GRID */}
      <div className="flex flex-wrap gap-8 justify-center">

        {filteredProducts.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-2xl border border-gray-200
            shadow-sm hover:shadow-2xl hover:-translate-y-2
            transition-all duration-300 flex flex-col w-[260px]"
          >
            {/* IMAGE */}
            <div className="relative h-[220px] flex items-center justify-center bg-gray-50 rounded-t-2xl overflow-hidden group">

              {/* HEART */}
              <button
                onClick={() => toggleLike(p.id)}
                className="absolute top-4 right-4 z-20
                bg-white shadow-xl border border-gray-200
                p-2.5 rounded-full
                hover:scale-110 active:scale-95
                transition-all duration-300"
              >
                <Heart
                  size={20}
                  className={`transition-all duration-300 ${
                    liked[p.id]
                      ? "text-red-500 fill-red-500 scale-110"
                      : "text-gray-700"
                  }`}
                />
              </button>

              <img
                src={p.image}
                alt={p.name}
                className="max-h-full object-contain group-hover:scale-105 transition duration-300"
              />
            </div>

            {/* DETAILS */}
            <div className="p-4 flex-1 text-center">
              <h3 className="font-semibold text-black truncate">
                {p.name}
              </h3>

              <p className="text-[#B76E79] font-bold mt-2 text-lg">
                ₹{p.price}
              </p>

              {p.brand && (
                <p className="text-xs text-gray-500 mt-1">
                  {p.brand}
                </p>
              )}
            </div>

            {/* ACTIONS */}
            <div className="p-4 pt-0 flex gap-2">
              <button
                className="flex-1 py-2 rounded-lg
                bg-gradient-to-r from-black to-gray-800
                text-white hover:from-[#B76E79] hover:to-[#d9a1aa]
                transition duration-300 flex items-center justify-center gap-2"
                onClick={() => addToCart(p)}
              >
                <ShoppingCart size={16} />
                Add
              </button>

              <Link
                to={`/products/${p.id}`}
                className="py-2 px-3 border border-black rounded-lg
                flex items-center justify-center
                hover:bg-black hover:text-white transition"
              >
                View
              </Link>
            </div>
          </div>
        ))}

        {filteredProducts.length === 0 && (
          <div className="text-gray-500 text-center w-full mt-10">
            No products found.
          </div>
        )}

      </div>
    </div>
  );
};

export default Products;
