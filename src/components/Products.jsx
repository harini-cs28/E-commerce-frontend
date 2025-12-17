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
      setProducts(data);
    };
    fetchData();
  }, []);

  const filteredProducts = products.filter((p) => {
    if (category !== "all" && p.category !== category) return false;
    if (subcategory !== "all" && p.subcategory !== subcategory) return false;
    return true;
  });

  const addToCart = async (product) => {
  const token = sessionStorage.getItem("token");

  if (!token) {
    alert("Please login first");
    return;
  }

  await fetch("http://localhost:4000/cart", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
    body: JSON.stringify({
      productId: product.id,
    }),
  });

  alert("Added to Cart!");
};


  return (
    <div className="px-4 bg-white min-h-screen">

      <h2 className="text-3xl font-extrabold mb-6 text-black text-center">
        Our Collection
      </h2>

      <div className="md:hidden sticky top-0 z-20 bg-white border-b mb-3">
        <div className="flex gap-3 overflow-x-auto py-3">
          {["all", "fashion", "beauty", "shoes"].map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                setSubcategory("all");
              }}
              className={`px-4 py-2 rounded-full capitalize text-sm border whitespace-nowrap transition
                ${
                  category === cat
                    ? "bg-black text-white border-black"
                    : "bg-white text-black border-gray-300 hover:border-[#B76E79]"
                }`} >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {category !== "all" && (
        <div className="md:hidden sticky top-[60px] z-10 bg-white border-b mb-6">
          <div className="flex gap-3 overflow-x-auto py-2">

            {category === "fashion" &&
              ["all", "men", "women", "boys", "girls"].map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSubcategory(sub)}
                  className={`px-3 py-1 rounded-full capitalize text-xs border transition
                    ${
                      subcategory === sub
                        ? "bg-[#B76E79] text-white border-[#B76E79]"
                        : "bg-white text-black border-gray-300"
                    }`}
                >
                  {sub}
                </button>
              ))}

            {category === "beauty" &&
              ["all", "skincare", "makeup", "haircare", "grooming"].map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSubcategory(sub)}
                  className={`px-3 py-1 rounded-full capitalize text-xs border transition
                    ${
                      subcategory === sub
                        ? "bg-[#B76E79] text-white border-[#B76E79]"
                        : "bg-white text-black border-gray-300"
                    }`}
                >
                  {sub}
                </button>
              ))}

            {category === "shoes" &&
              ["all", "men", "women", "boys", "girls"].map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSubcategory(sub)}
                  className={`px-3 py-1 rounded-full capitalize text-xs border transition
                    ${
                      subcategory === sub
                        ? "bg-[#B76E79] text-white border-[#B76E79]"
                        : "bg-white text-black border-gray-300"
                    }`}
                >
                  {sub}
                </button>
              ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-6 justify-center pb-12">
        {filteredProducts.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-xl transition flex flex-col w-[260px]"
          >

            <div className="h-[180px] flex items-center justify-center bg-gray-50 rounded-t-2xl">
              <img
                src={p.image}
                alt={p.name}
                className="max-h-full object-contain"
              />
            </div>

            <div className="p-4 flex-1 text-center">
              <h3 className="font-semibold text-black truncate">
                {p.name}
              </h3>
              <p className="text-[#B76E79] font-bold mt-1 text-lg">
                ₹{p.price}
              </p>
            </div>

            <div className="p-4 pt-0 flex gap-2">
              <button
                className="flex-1 py-2 rounded-lg bg-black text-white hover:bg-[#B76E79] hover:text-black transition"
                onClick={() => addToCart(p)}
              >
                Add to Cart
              </button>

              <Link
                to={`/products/${p.id}`}
                className="py-2 px-3 border border-black rounded-lg flex items-center justify-center hover:bg-black hover:text-white transition"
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
