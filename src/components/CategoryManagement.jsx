import { useState, useEffect } from "react";
import { Plus, Search, Tag, ChevronDown, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router";
import { ToastContainer, toast } from "react-toastify";

const CategoryManagement = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showTree, setShowTree] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState(new Set());

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: 100,
        search,
        ...(statusFilter && { isActive: statusFilter }),
      });

      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/categories?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();

      if (res.ok) {
        setCategories(data.categories || []);
      } else {
        toast.error(data.error || "Failed to fetch categories");
        setCategories([]);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error fetching categories");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, [search, statusFilter]);

  const deleteCategory = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this category? This cannot be undone.");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/categories/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Category deleted successfully");
        fetchCategories();
      } else {
        toast.error(data.error || "Failed to delete category");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting category");
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/categories/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Category ${data.category.isActive ? "activated" : "deactivated"}`);
        fetchCategories();
      } else {
        toast.error(data.error || "Failed to update status");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating status");
    }
  };

  const buildTree = (categories) => {
    const map = {};
    const roots = [];

    categories.forEach(cat => {
      map[cat._id] = { ...cat, children: [] };
    });

    categories.forEach(cat => {
      if (cat.parentCategory && map[cat.parentCategory]) {
        map[cat.parentCategory].children.push(map[cat._id]);
      } else {
        roots.push(map[cat._id]);
      }
    });

    return roots;
  };

  const treeData = buildTree(categories);

  const renderTree = (nodes, level = 0) => (
    <div className="ml-0">
      {nodes.map(node => (
        <div key={node._id} className="border-t pt-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setExpandedCategories(prev => {
                const next = new Set(prev);
                if (next.has(node._id)) next.delete(node._id);
                else next.add(node._id);
                return next;
              })}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              {expandedCategories.has(node._id) ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            <Tag size={18} className="text-[#B76E79]" />
            <span className="font-medium">{node.name}</span>
            <span className={`px-2 py-0.5 rounded-full text-xs ${node.isActive ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}>
              {node.isActive ? "Active" : "Inactive"}
            </span>
            {node.productCount !== undefined && (
              <span className="text-sm text-gray-500 ml-2">({node.productCount} products)</span>
            )}
            <div className="ml-auto flex gap-2">
              <button
                onClick={() => navigate(`/admin/categories/edit/${node._id}`)}
                className="p-1.5 text-gray-500 hover:text-[#B76E79] rounded"
                title="Edit"
              >
                ✏️
              </button>
              <button
                onClick={() => deleteCategory(node._id)}
                className="p-1.5 text-red-500 hover:text-red-700 rounded"
                title="Delete"
              >
                🗑️
              </button>
            </div>
          </div>
          {expandedCategories.has(node._id) && node.children.length > 0 && (
            <div className="ml-6 mt-2 border-l-2 border-gray-100 pl-4">
              {renderTree(node.children, level + 1)}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="px-8 py-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold tracking-wide">Category Management</h2>
          <p className="text-gray-500 mt-1">Manage product categories and subcategories</p>
        </div>

        <div className="flex gap-3">
          <div className="relative w-full md:w-80">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl shadow-sm focus:bg-white focus:ring-2 focus:ring-[#B76E79] outline-none transition"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none bg-white"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          <button
            onClick={() => navigate("/admin/categories/add")}
            className="px-4 py-2.5 bg-gradient-to-r from-[#B76E79] to-[#d9a1aa] text-white rounded-xl font-medium hover:scale-[1.02] transition flex items-center gap-2"
          >
            <Plus size={18} /> Add Category
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="p-4 border-b bg-gray-50 flex items-center gap-3">
          <span className="text-sm font-medium text-gray-600">View Mode:</span>
          <button
            onClick={() => setShowTree(false)}
            className={`px-3 py-1.5 rounded-lg text-sm transition ${!showTree ? "bg-[#B76E79] text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
          >
            Table
          </button>
          <button
            onClick={() => setShowTree(true)}
            className={`px-3 py-1.5 rounded-lg text-sm transition ${showTree ? "bg-[#B76E79] text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
          >
            Tree View
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#B76E79] mx-auto"></div>
            <p className="mt-4 text-gray-500">Loading categories...</p>
          </div>
        ) : showTree ? (
          <div className="p-6 max-h-[600px] overflow-y-auto">
            {categories.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <Tag size={48} className="mx-auto mb-4 opacity-50" />
                <p>No categories found</p>
              </div>
            ) : (
              <div className="space-y-2">{renderTree(treeData)}</div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 text-sm text-left text-gray-600">
                <tr>
                  <th className="p-4">Category</th>
                  <th className="p-4">Slug</th>
                  <th className="p-4">Parent</th>
                  <th className="p-4">Products</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-10 text-gray-400">No categories found</td>
                  </tr>
                ) : (
                  categories.map(cat => (
                    <tr key={cat._id} className="border-t hover:bg-gray-50 transition">
                      <td className="p-4 font-medium">{cat.name}</td>
                      <td className="p-4 text-gray-500 font-mono text-sm">{cat.slug}</td>
                      <td className="p-4">
                        {cat.parentCategory ? (
                          <span className="text-sm text-gray-600">{cat.parentCategory.name}</span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <span className="px-2 py-1 bg-gray-100 rounded-full text-sm">{cat.productCount || 0}</span>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-sm ${cat.isActive ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}>
                          {cat.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="p-4 flex justify-center gap-2">
                        <button
                          onClick={() => navigate(`/admin/categories/edit/${cat._id}`)}
                          className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-black hover:text-white transition"
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => toggleStatus(cat._id, cat.isActive)}
                          className={`p-2 rounded-lg transition ${cat.isActive ? "bg-yellow-100 text-yellow-600 hover:bg-yellow-600 hover:text-white" : "bg-green-100 text-green-600 hover:bg-green-600 hover:text-white"}`}
                          title={cat.isActive ? "Deactivate" : "Activate"}
                        >
                          🔄
                        </button>
                        <button
                          onClick={() => deleteCategory(cat._id)}
                          className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition"
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryManagement;