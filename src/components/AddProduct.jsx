import { useState } from "react";
import { UploadCloud, PackagePlus } from "lucide-react";

const AddProduct = () => {

  const [form, setForm] = useState({
    name: "",
    price: "",
    image: "",
    category: "",
    subcategory: "",
    brand: ""
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {

      const res = await fetch("http://localhost:4000/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: form.name,
          price: Number(form.price),
          image: form.image,
          category: form.category,
          subcategory: form.subcategory,
          brand: form.brand
        })
      });

      if (!res.ok) throw new Error("Failed");

      alert("Product added successfully!");

      setForm({
        name: "",
        price: "",
        image: "",
        category: "",
        subcategory: "",
        brand: ""
      });

    } catch (err) {
      console.error(err);
      alert("Error adding product");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex justify-center items-center px-6">

      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl p-8">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">

          <div className="p-2 bg-[#B76E79]/20 rounded-xl">
            <PackagePlus className="text-[#B76E79]" />
          </div>

          <h2 className="text-2xl font-bold">
            Add New Product
          </h2>

        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Name */}
          <div>
            <label className="text-sm text-gray-600">
              Product Name
            </label>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full border rounded-lg p-2 mt-1 focus:ring-2 focus:ring-[#B76E79]"
            />
          </div>

          {/* Two Columns */}
          <div className="grid grid-cols-2 gap-4">

            {/* Price */}
            <div>
              <label className="text-sm text-gray-600">
                Price
              </label>

              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-2 mt-1 focus:ring-2 focus:ring-[#B76E79]"
              />
            </div>

            {/* Brand */}
            <div>
              <label className="text-sm text-gray-600">
                Brand
              </label>

              <input
                name="brand"
                value={form.brand}
                onChange={handleChange}
                className="w-full border rounded-lg p-2 mt-1"
              />
            </div>

          </div>

          {/* Category + Subcategory */}
          <div className="grid grid-cols-2 gap-4">

            <div>
              <label className="text-sm text-gray-600">
                Category
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-2 mt-1"
              >
                <option value="">Select</option>
                <option value="fashion">Fashion</option>
                <option value="beauty">Beauty</option>
                <option value="shoes">Shoes</option>
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-600">
                Subcategory
              </label>

              <select
                name="subcategory"
                value={form.subcategory}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-2 mt-1"
              >
                <option value="">Select</option>

                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="boys">Boys</option>
                <option value="girls">Girls</option>

                <option value="skincare">Skincare</option>
                <option value="makeup">Makeup</option>
                <option value="haircare">Haircare</option>
                <option value="grooming">Grooming</option>

              </select>
            </div>

          </div>

          {/* Image URL */}
          <div>
            <label className="text-sm text-gray-600">
              Image URL
            </label>

            <input
              name="image"
              value={form.image}
              onChange={handleChange}
              className="w-full border rounded-lg p-2 mt-1"
            />
          </div>

          {/* Preview */}
          {form.image && (
            <div className="flex justify-center mt-4">

              <img
                src={form.image}
                alt="preview"
                className="w-32 h-32 object-contain border rounded-xl shadow-sm"
              />

            </div>
          )}

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#B76E79] to-[#d9a1aa] text-white py-2 rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] transition"
          >
            <UploadCloud size={18} />

            {loading ? "Adding Product..." : "Add Product"}

          </button>

        </form>

      </div>

    </div>
  );
};

export default AddProduct;