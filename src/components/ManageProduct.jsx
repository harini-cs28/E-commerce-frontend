import { useEffect, useState } from "react";
import { Trash2, Pencil, Search, Save } from "lucide-react";

const ManageProduct = () => {

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const res = await fetch("http://localhost:4000/products");
    const data = await res.json();
    setProducts(data);
  };

  const deleteProduct = async (id) => {

    const confirmDelete = window.confirm("Delete this product?");
    if (!confirmDelete) return;

    await fetch(`http://localhost:4000/products/${id}`, {
      method: "DELETE"
    });

    fetchProducts();
  };

  const startEdit = (product) => {
    setEditId(product.id);
    setEditForm(product);
  };

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  };

  const saveEdit = async () => {

    await fetch(`http://localhost:4000/products/${editId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(editForm)
    });

    setEditId(null);
    fetchProducts();
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="px-8 py-6">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

        <h2 className="text-2xl font-bold tracking-wide">
          Manage Products
        </h2>

        {/* SEARCH */}
        <div className="relative w-full md:w-96">

          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5
            bg-gray-50
            border border-gray-200
            rounded-xl
            shadow-sm
            focus:bg-white
            focus:ring-2 focus:ring-[#B76E79]
            outline-none
            transition"
          />

        </div>

      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-100 text-sm text-left text-gray-600">

            <tr>
              <th className="p-4">Product</th>
              <th>Category</th>
              <th>Brand</th>
              <th>Price</th>
              <th className="text-center">Actions</th>
            </tr>

          </thead>

          <tbody>

            {filteredProducts.map((p) => (

              <tr
                key={p.id}
                className="border-t hover:bg-gray-50 transition"
              >

                {/* PRODUCT */}
                <td className="p-4 flex items-center gap-3">

                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-12 h-12 object-contain rounded"
                  />

                  {editId === p.id ? (

                    <input
                      name="name"
                      value={editForm.name}
                      onChange={handleEditChange}
                      className="border p-1 rounded"
                    />

                  ) : (
                    <span className="font-medium">{p.name}</span>
                  )}

                </td>

                {/* CATEGORY */}
                <td>

                  {editId === p.id ? (

                    <input
                      name="category"
                      value={editForm.category}
                      onChange={handleEditChange}
                      className="border p-1 rounded"
                    />

                  ) : (
                    p.category
                  )}

                </td>

                {/* BRAND */}
                <td>

                  {editId === p.id ? (

                    <input
                      name="brand"
                      value={editForm.brand}
                      onChange={handleEditChange}
                      className="border p-1 rounded"
                    />

                  ) : (
                    p.brand || "-"
                  )}

                </td>

                {/* PRICE */}
                <td className="text-[#B76E79] font-semibold">

                  {editId === p.id ? (

                    <input
                      name="price"
                      value={editForm.price}
                      onChange={handleEditChange}
                      className="border p-1 rounded w-20"
                    />

                  ) : (
                    `₹${p.price}`
                  )}

                </td>

                {/* ACTIONS */}
                <td className="flex justify-center gap-3 py-4">

                  {editId === p.id ? (

                    <button
                      onClick={saveEdit}
                      className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-600 hover:text-white transition"
                    >
                      <Save size={16} />
                    </button>

                  ) : (

                    <button
                      onClick={() => startEdit(p)}
                      className="p-2 bg-gray-100 rounded-lg hover:bg-black hover:text-white transition"
                    >
                      <Pencil size={16} />
                    </button>

                  )}

                  <button
                    onClick={() => deleteProduct(p.id)}
                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition"
                  >
                    <Trash2 size={16} />
                  </button>

                </td>

              </tr>

            ))}

            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center py-8 text-gray-400">
                  No products found
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
};

export default ManageProduct;