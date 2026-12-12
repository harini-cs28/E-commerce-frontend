import { useState, useEffect } from "react";
import { Tag, ArrowLeft, Save } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { ToastContainer, toast } from "react-toastify";

const AddCategory = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const token = localStorage.getItem("token");
  const isEdit = !!id;

  const [form, setForm] = useState({
    name: "",
    description: "",
    image: "",
    parentCategory: "",
    isActive: true,
    sortOrder: 0,
    metaTitle: "",
    metaDescription: "",
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/categories?limit=100&parentOnly=true`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setCategories(data.categories || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCategory = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/categories/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setForm({
          name: data.category.name,
          description: data.category.description,
          image: data.category.image,
          parentCategory: data.category.parentCategory?._id || "",
          isActive: data.category.isActive,
          sortOrder: data.category.sortOrder,
          metaTitle: data.category.metaTitle,
          metaDescription: data.category.metaDescription,
        });
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load category");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
    if (isEdit) fetchCategory();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    // Prevent circular reference
    if (form.parentCategory === id) {
      toast.error("Category cannot be its own parent");
      return;
    }

    setSubmitting(true);
    try {
      const url = isEdit
        ? `http://${import.meta.env.VITE_API_BASE_URL}/categories/${id}`
        : `http://${import.meta.env.VITE_API_BASE_URL}/categories`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description,
          image: form.image,
          parentCategory: form.parentCategory || null,
          isActive: form.isActive,
          sortOrder: Number(form.sortOrder) || 0,
          metaTitle: form.metaTitle,
          metaDescription: form.metaDescription,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(isEdit ? "Category updated successfully" : "Category created successfully");
        navigate("/admin/categories");
      } else {
        toast.error(data.error || "Failed to save category");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving category");
    }
    setSubmitting(false);
  };

  const slugPreview = form.name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return (
    <div className="min-h-[80vh] flex justify-center items-center px-6 py-10">
      <div className="w-full max-w-3xl bg-white rounded-3xl shadow-xl p-8">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate("/admin/categories")} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <ArrowLeft size={20} />
          </button>
          <div className="p-2 bg-[#B76E79]/20 rounded-xl">
            <Tag className="text-[#B76E79]" />
          </div>
          <h2 className="text-2xl font-bold">{isEdit ? "Edit Category" : "Add New Category"}</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Category Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Slug (auto-generated)</label>
            <input
              type="text"
              value={slugPreview || "will-be-generated-from-name"}
              className="w-full border border-gray-200 rounded-xl p-3 bg-gray-50 cursor-not-allowed"
              disabled
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Image URL</label>
            <input
              name="image"
              type="url"
              value={form.image}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
            />
            {form.image && (
              <img src={form.image} alt="Preview" className="w-24 h-24 object-cover rounded-lg border mt-2" />
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Parent Category</label>
              <select
                name="parentCategory"
                value={form.parentCategory}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
              >
                <option value="">None (Top Level)</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Sort Order</label>
              <input
                name="sortOrder"
                type="number"
                value={form.sortOrder}
                onChange={handleChange}
                min="0"
                className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Meta Title (SEO)</label>
              <input
                name="metaTitle"
                value={form.metaTitle}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Meta Description (SEO)</label>
              <input
                name="metaDescription"
                value={form.metaDescription}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 border-t pt-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="w-5 h-5 text-[#B76E79] border-gray-300 rounded focus:ring-[#B76E79]"
              />
              <span className="text-sm text-gray-700">Active</span>
            </label>
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate("/admin/categories")}
              className="flex-1 px-4 py-3 border border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || loading}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-[#B76E79] to-[#d9a1aa] text-white rounded-xl font-semibold hover:scale-[1.02] transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Save size={18} />
              {submitting ? "Saving..." : isEdit ? "Update Category" : "Add Category"}
            </button>
          </div>
        </form>
      </div>

      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
};

export default AddCategory;