import { useEffect, useState } from "react";
import { Trash2, Pencil, Search, Save, Eye, RotateCcw, Tag, Loader2 } from "lucide-react";
import { useNavigate } from "react-router";
import { ToastContainer, toast } from "react-toastify";

const ManageProduct = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0,
  });

  const categories = [
    { value: "fashion", label: "Fashion" },
    { value: "shoes", label: "Shoes" },
    { value: "beauty", label: "Beauty" },
  ];

  const fetchProducts = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: 20,
        search,
        ...(categoryFilter && { category: categoryFilter }),
        ...(statusFilter && { status: statusFilter }),
        sortBy: "createdAt",
        sortOrder: "desc",
      });

      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/products/admin?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();

      if (res.ok) {
        setProducts(data.products || []);
        setPagination(data.pagination || { currentPage: 1, totalPages: 1, totalProducts: 0 });
      } else {
        toast.error(data.error || "Failed to fetch products");
        setProducts([]);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error fetching products");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts(1);
  }, [search, categoryFilter, statusFilter]);

  const deleteProduct = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this product? This action cannot be undone.");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Product deleted successfully");
        fetchProducts(pagination.currentPage);
      } else {
        toast.error(data.error || "Failed to delete product");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting product");
    }
  };

  const toggleProductStatus = async (id, currentStatus) => {
    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/products/${id}/toggle`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Product ${data.product.isActive ? "activated" : "deactivated"}`);
        fetchProducts(pagination.currentPage);
      } else {
        toast.error(data.error || "Failed to toggle status");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error toggling status");
    }
  };

  const publishProduct = async (id) => {
    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/products/${id}/publish`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Product published successfully");
        fetchProducts(pagination.currentPage);
      } else {
        toast.error(data.error || "Failed to publish product");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error publishing product");
    }
  };

  const archiveProduct = async (id) => {
    const confirmArchive = window.confirm("Archive this product? It will be hidden from customers but kept in records.");
    if (!confirmArchive) return;

    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/products/${id}/archive`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Product archived successfully");
        fetchProducts(pagination.currentPage);
      } else {
        toast.error(data.error || "Failed to archive product");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error archiving product");
    }
  };

  const startEdit = (product) => {
    setEditId(product._id);
    setEditForm({
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice || "",
      category: product.category,
      subcategory: product.subcategory || "",
      brand: product.brand || "",
      sku: product.sku || "",
      stock: product.stock || 0,
      status: product.status || "draft",
      isFeatured: product.isFeatured || false,
    });
  };

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const saveEdit = async () => {
    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/products/${editId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editForm.name,
          price: Number(editForm.price),
          originalPrice: editForm.originalPrice ? Number(editForm.originalPrice) : 0,
          category: editForm.category,
          subcategory: editForm.subcategory,
          brand: editForm.brand,
          sku: editForm.sku,
          stock: Number(editForm.stock) || 0,
          status: editForm.status,
          isFeatured: editForm.isFeatured,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Product updated successfully");
        setEditId(null);
        fetchProducts(pagination.currentPage);
      } else {
        toast.error(data.error || "Failed to update product");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating product");
    }
  };

  const filteredProducts = products; // Already filtered by API

  const goToPage = (page) => {
    if (page >= 1 && page <= pagination.totalPages) {
      fetchProducts(page);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-600";
      case "draft": return "bg-yellow-100 text-yellow-600";
      case "archived": return "bg-gray-100 text-gray-600";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  const getStockBadge = (stock) => {
    if (stock === 0) return "bg-red-100 text-red-600";
    if (stock <= 10) return "bg-yellow-100 text-yellow-600";
    return "bg-green-100 text-green-600";
  };

  return (
    <div className="px-8 py-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <h2 className="text-2xl font-bold tracking-wide">Manage Products</h2>

        {/* SEARCH & FILTERS */}
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-80">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl shadow-sm focus:bg-white focus:ring-2 focus:ring-[#B76E79] outline-none transition"
            />
          </div>

          <div className="flex gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none bg-white"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none bg-white"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        {loading ? (
          <div className="p-10 text-center">
            <Loader2 className="animate-spin text-[#B76E79] mx-auto mb-2" size={32} />
            <p className="text-gray-500">Loading products...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 text-sm text-left text-gray-600">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Brand</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-10 text-gray-400">
                        No products found
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => (
                      <tr key={p._id} className="border-t hover:bg-gray-50 transition">
                        {/* PRODUCT */}
                        <td className="p-4 flex items-center gap-3">
                          <img src={p.images?.[0] || p.primaryImage || p.image} alt={p.name} className="w-12 h-12 object-contain rounded" onError={(e) => e.target.style.display = 'none'} />
                          {editId === p._id ? (
                            <input
                              name="name"
                              value={editForm.name}
                              onChange={handleEditChange}
                              className="border p-1 rounded w-40"
                            />
                          ) : (
                            <span className="font-medium max-w-xs truncate block">{p.name}</span>
                          )}
                        </td>

                        {/* CATEGORY */}
                        <td className="p-4">
                          {editId === p._id ? (
                            <select
                              name="category"
                              value={editForm.category}
                              onChange={handleEditChange}
                              className="border p-1 rounded text-sm"
                            >
                              {categories.map(cat => (
                                <option key={cat.value} value={cat.value}>{cat.label}</option>
                              ))}
                            </select>
                          ) : (
                            <>
                              <span className="capitalize">{p.category}</span>
                              {p.subcategory && (
                                <span className="text-xs text-gray-500 ml-1">/ {p.subcategory}</span>
                              )}
                            </>
                          )}
                        </td>

                        {/* BRAND */}
                        <td className="p-4">
                          {editId === p._id ? (
                            <input
                              name="brand"
                              value={editForm.brand}
                              onChange={handleEditChange}
                              className="border p-1 rounded w-24"
                            />
                          ) : (
                            <span>{p.brand || "-"}</span>
                          )}
                        </td>

                        {/* PRICE */}
                        <td className="p-4 text-[#B76E79] font-semibold">
                          {editId === p._id ? (
                            <div className="flex gap-2">
                              <input
                                name="price"
                                type="number"
                                value={editForm.price}
                                onChange={handleEditChange}
                                className="border p-1 rounded w-20"
                              />
                              <input
                                name="originalPrice"
                                type="number"
                                value={editForm.originalPrice}
                                onChange={handleEditChange}
                                className="border p-1 rounded w-20"
                                placeholder="Orig."
                              />
                            </div>
                          ) : (
                            <>
                              {p.originalPrice && p.originalPrice > p.price ? (
                                <>
                                  <span className="line-through text-gray-400 text-sm">₹{p.originalPrice}</span>
                                  <span className="ml-2 text-[#B76E79]">₹{p.price}</span>
                                  <span className="ml-1 text-xs bg-[#B76E79]/20 text-[#B76E79] px-1 rounded">
                                    {Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)}%
                                  </span>
                                </>
                              ) : (
                                `₹${p.price}`
                              )}
                            </>
                          )}
                        </td>

                        {/* STOCK */}
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-sm ${getStockBadge(p.stock || 0)}`}>
                            {p.stock || 0} {p.stock === 0 ? "(Out)" : p.stock <= 10 ? "(Low)" : ""}
                          </span>
                          {p.hasVariants && <span className="ml-1 text-xs text-gray-500">+ variants</span>}
                        </td>

                        {/* STATUS */}
                        <td className="p-4">
                          {editId === p._id ? (
                            <select
                              name="status"
                              value={editForm.status}
                              onChange={handleEditChange}
                              className="border p-1 rounded text-sm"
                            >
                              <option value="draft">Draft</option>
                              <option value="active">Active</option>
                              <option value="archived">Archived</option>
                            </select>
                          ) : (
                            <span className={`px-3 py-1 rounded-full text-sm ${getStatusBadge(p.status)}`}>
                              {p.status?.charAt(0).toUpperCase() + p.status?.slice(1)}
                            </span>
                          )}
                        </td>

                        {/* ACTIONS */}
                        <td className="p-4 flex justify-center gap-2">
                          {editId === p._id ? (
                            <>
                              <button onClick={saveEdit} className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-600 hover:text-white transition" title="Save">
                                <Save size={16} />
                              </button>
                              <button onClick={() => setEditId(null)} className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-600 hover:text-white transition" title="Cancel">
                                <X size={16} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button onClick={() => startEdit(p)} className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-black hover:text-white transition" title="Edit">
                                <Pencil size={16} />
                              </button>
                              {p.status !== "archived" && (
                                <button onClick={() => publishProduct(p._id)} className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition" title="Publish">
                                  <Eye size={16} />
                                </button>
                              )}
                              {p.status === "active" && (
                                <button onClick={() => archiveProduct(p._id)} className="p-2 bg-orange-100 text-orange-600 rounded-lg hover:bg-orange-600 hover:text-white transition" title="Archive">
                                  <RotateCcw size={16} />
                                </button>
                              )}
                              {p.status === "draft" && (
                                <button onClick={() => toggleProductStatus(p._id, p.isActive)} className="p-2 bg-yellow-100 text-yellow-600 rounded-lg hover:bg-yellow-600 hover:text-white transition" title="Activate">
                                  <Tag size={16} />
                                </button>
                              )}
                              <button onClick={() => deleteProduct(p._id)} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition" title="Delete">
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            {pagination.totalPages > 1 && (
              <div className="px-4 py-4 border-t flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Showing {((pagination.currentPage - 1) * 20) + 1} to {Math.min(pagination.currentPage * 20, pagination.totalProducts)} of {pagination.totalProducts} products
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => goToPage(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Previous
                  </button>
                  <span className="px-3 py-1.5 text-sm font-medium text-gray-700">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>
                  <button
                    onClick={() => goToPage(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
};

export default ManageProduct;