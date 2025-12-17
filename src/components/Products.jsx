import { useState, useEffect } from "react";
import { Link } from "react-router";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("all");
  const [subcategory, setSubcategory] = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch("http://localhost:4000/products");
      const data = await response.json();
      console.log("Fetched products:", data);
      setProducts(data);
    };
    fetchData();
  }, []);

  // 🔹 Filter by category + subcategory
  const filteredProducts = products.filter((p) => {
    if (category !== "all" && p.category !== category) return false;
    if (
      category === "fashion" &&
      subcategory !== "all" &&
      p.subcategory !== subcategory
    )
      return false;
    return true;
  });

  const addToCart = async (product) => {
    await fetch("http://localhost:4000/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: product.name,
        price: product.price,
        qty: 1,
      }),
    });

    alert("Added to Cart!");
  };

  return (
    <div className="px-4">
      <h2 className="text-2xl font-bold mb-4">Products</h2>

      {/* 🔹 Main Category Bar (Mobile Sticky) */}
      <div className="md:hidden sticky top-0 z-20 bg-white border-b mb-2">
        <div className="flex gap-3 overflow-x-auto py-3">
          {["all", "fashion", "beauty", "shoes"].map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                setSubcategory("all"); // reset subcategory
              }}
              className={`px-4 py-2 rounded-full capitalize text-sm border whitespace-nowrap
                ${
                  category === cat
                    ? "bg-purple-600 text-white"
                    : "bg-gray-100 text-gray-700"
                }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 🔹 Subcategory Bar (only for Fashion) */}
      {category === "fashion" && (
        <div className="md:hidden sticky top-[60px] z-10 bg-white border-b mb-4">
          <div className="flex gap-3 overflow-x-auto py-2">
            {["all", "men", "women", "boys", "girls"].map((sub) => (
              <button
                key={sub}
                onClick={() => setSubcategory(sub)}
                className={`px-3 py-1 rounded-full capitalize text-xs border whitespace-nowrap
                  ${
                    subcategory === sub
                      ? "bg-black text-white"
                      : "bg-gray-100 text-gray-700"
                  }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 🔹 Products Grid */}
      <div className="flex flex-wrap gap-6 justify-center">
        {filteredProducts.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-xl shadow p-4 flex flex-col w-[260px] h-[380px]"
          >
            <div className="h-[170px] flex items-center justify-center mb-3">
              <img
                src={p.image}
                alt={p.name}
                className="max-h-full object-contain"
              />
            </div>

            <div className="flex-1 text-center">
              <h3 className="font-semibold text-lg truncate">{p.name}</h3>
              <p className="text-purple-600 font-bold mt-1">₹{p.price}</p>
            </div>

            <div className="mt-auto flex gap-2">
              <button
                className="flex-1 py-2 rounded bg-purple-600 text-white hover:bg-purple-700"
                onClick={() => addToCart(p)}
              >
                Add to Cart
              </button>

              <Link
                to={`/products/${p.id}`}
                className="py-2 px-3 border rounded flex items-center justify-center hover:bg-gray-100"
              >
                View
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Products;
