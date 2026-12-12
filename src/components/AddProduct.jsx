import { useState, useEffect } from "react";
import { UploadCloud, PackagePlus, X, Tag, Image, Loader2 } from "lucide-react";
import { useNavigate } from "react-router";
import { ToastContainer, toast } from "react-toastify";

const categoryAttributes = {
  fashion: {
    fields: [
      { name: "gender", label: "Gender", type: "select", options: ["men", "women", "boys", "girls", "unisex"], required: true },
      { name: "fabric", label: "Fabric", type: "text", placeholder: "e.g., Cotton, Silk, Denim" },
      { name: "fit", label: "Fit", type: "select", options: ["regular", "slim", "loose", "oversized", "skinny", "straight", "relaxed"] },
      { name: "pattern", label: "Pattern", type: "select", options: ["solid", "striped", "floral", "geometric", "abstract", "animal", "plaid", "polka-dot", "other"] },
      { name: "sleeveType", label: "Sleeve Type", type: "select", options: ["", "sleeveless", "short", "long", "three-quarter", "cap", "bell", "raglan", "kimono"] },
      { name: "neckType", label: "Neck Type", type: "select", options: ["", "crew", "v-neck", "scoop", "boat", "high", "turtleneck", "cowl", "off-shoulder", "halter", "sweetheart"] },
      { name: "occasion", label: "Occasion", type: "select", options: ["casual", "formal", "party", "work", "sports", "wedding", "festival", "beach", "travel"] },
      { name: "careInstructions", label: "Care Instructions", type: "textarea", placeholder: "e.g., Machine wash cold, tumble dry low" },
    ],
    attributeKey: "fashionAttributes",
  },
  shoes: {
    fields: [
      { name: "gender", label: "Gender", type: "select", options: ["men", "women", "boys", "girls", "unisex"], required: true },
      { name: "shoeType", label: "Shoe Type", type: "select", options: ["", "sneakers", "heels", "sandals", "flats", "boots", "formal", "loafers", "oxfords", "derby", "brogues", "mules", "clogs", "espadrilles"] },
      { name: "material", label: "Material", type: "select", options: ["", "leather", "suede", "canvas", "mesh", "synthetic", "patent", "velvet", "knit", "rubber", "cork"] },
      { name: "soleMaterial", label: "Sole Material", type: "select", options: ["", "rubber", "leather", "eva", "tpu", "crepe", "cork", "jute"] },
      { name: "closureType", label: "Closure Type", type: "select", options: ["", "lace-up", "slip-on", "velcro", "zipper", "buckle", "elastic", "boots"] },
      { name: "heelType", label: "Heel Type", type: "select", options: ["flat", "low", "mid", "high", "stiletto", "block", "wedge", "platform", "kitten"] },
      { name: "occasion", label: "Occasion", type: "select", options: ["casual", "formal", "party", "work", "sports", "wedding", "outdoor", "beach"] },
      { name: "sizeSystem", label: "Size System", type: "select", options: ["US", "UK", "EU", "CM"], defaultValue: "US" },
    ],
    attributeKey: "shoesAttributes",
  },
  beauty: {
    fields: [
      { name: "productType", label: "Product Type", type: "select", options: ["", "lipstick", "foundation", "skincare", "eye-makeup", "mascara", "perfume", "beauty-tools", "concealer", "blush", "highlighter", "primer", "setting-spray", "lip-gloss", "lip-liner", "eyeliner", "eyeshadow", "eyebrow", "nail-polish", "face-mask", "cleanser", "toner", "moisturizer", "serum", "sunscreen", "exfoliator", "other"], required: true },
      { name: "skinType", label: "Skin Type", type: "select", options: ["", "normal", "dry", "oily", "combination", "sensitive", "all", "mature", "acne-prone"] },
      { name: "skinConcern", label: "Skin Concern", type: "select", options: ["", "aging", "acne", "dark-spots", "dryness", "oil-control", "pores", "redness", "dullness", "texture", "all"] },
      { name: "shade", label: "Shade", type: "text", placeholder: "e.g., Red, Nude, Ivory, #FF0000" },
      { name: "finish", label: "Finish", type: "select", options: ["", "matte", "satin", "glossy", "shimmer", "metallic", "natural", "dewy", "radiant", "velvet", "cream", "powder", "liquid"] },
      { name: "ingredients", label: "Key Ingredients", type: "textarea", placeholder: "e.g., Vitamin E, Shea Butter, Hyaluronic Acid" },
      { name: "netQuantity", label: "Net Quantity", type: "text", placeholder: "e.g., 30ml, 100g, 3.5g" },
      { name: "expiryDate", label: "Expiry Date", type: "date" },
      { name: "shelfLife", label: "Shelf Life", type: "text", placeholder: "e.g., 24M, 12M, 36M" },
      { name: "suitableFor", label: "Suitable For", type: "select", options: ["men", "women", "unisex", "kids"], defaultValue: "unisex" },
      { name: "countryOfOrigin", label: "Country of Origin", type: "text", placeholder: "e.g., India, France, USA" },
    ],
    attributeKey: "beautyAttributes",
  },
};

const categorySubcategoryMap = {
  fashion: ["men", "women", "boys", "girls"],
  shoes: ["men", "women", "boys", "girls"],
  beauty: ["skincare", "makeup", "haircare", "grooming"],
};

const AddProduct = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [form, setForm] = useState({
    name: "",
    description: "",
    shortDescription: "",
    price: "",
    originalPrice: "",
    images: [""],
    category: "",
    subcategory: "",
    brand: "",
    sku: "",
    stock: "",
    variants: [],
    sizes: "",
    colors: "",
    status: "draft",
    isFeatured: false,
    tags: "",
    fashionAttributes: {},
    shoesAttributes: {},
    beautyAttributes: {},
    metaTitle: "",
    metaDescription: "",
  });

  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [variantRows, setVariantRows] = useState([{ size: "", color: "", shade: "", stock: "", sku: "", price: "", originalPrice: "", image: "" }]);
  const [showVariants, setShowVariants] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/categories/public`);
      const data = await res.json();
      setCategories(data.filter(c => !c.parentCategory));
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (form.category) {
      setSubcategories(categorySubcategoryMap[form.category] || []);
    } else {
      setSubcategories([]);
    }
    setForm(prev => ({ ...prev, subcategory: "" }));
  }, [form.category]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleNestedChange = (attributeKey, fieldName, value) => {
    setForm(prev => ({
      ...prev,
      [attributeKey]: {
        ...prev[attributeKey],
        [fieldName]: value,
      },
    }));
  };

  const handleImageChange = (index, e) => {
    const newImages = [...form.images];
    newImages[index] = e.target.value;
    setForm({ ...form, images: newImages });
  };

  const addImageField = () => {
    if (form.images.length < 5) {
      setForm(prev => ({ ...prev, images: [...prev.images, ""] }));
    }
  };

  const removeImageField = (index) => {
    if (form.images.length > 1) {
      setForm(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
    }
  };

  const handleVariantChange = (index, field, value) => {
    setVariantRows(prev => prev.map((row, i) => 
      i === index ? { ...row, [field]: value } : row
    ));
  };

  const addVariantRow = () => {
    setVariantRows(prev => [...prev, { size: "", color: "", shade: "", stock: "", sku: "", price: "", originalPrice: "", image: "" }]);
  };

  const removeVariantRow = (index) => {
    if (variantRows.length > 1) {
      setVariantRows(prev => prev.filter((_, i) => i !== index));
    }
  };

  const prepareVariants = () => {
    return variantRows
      .filter(row => row.size || row.color || row.shade || row.stock || row.sku)
      .map(row => ({
        size: row.size || undefined,
        color: row.color || undefined,
        shade: row.shade || undefined,
        stock: row.stock ? Number(row.stock) : 0,
        sku: row.sku || undefined,
        price: row.price ? Number(row.price) : undefined,
        originalPrice: row.originalPrice ? Number(row.originalPrice) : undefined,
        image: row.image || undefined,
        isActive: true,
      }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const validImages = form.images.filter(img => img.trim() !== "");
      if (validImages.length === 0 && form.variants.length === 0 && variantRows.length === 0) {
        toast.error("At least one image URL is required");
        setLoading(false);
        return;
      }

      const sizes = form.sizes.split(",").map(s => s.trim()).filter(s => s);
      const colors = form.colors.split(",").map(c => c.trim()).filter(c => c);
      const tags = form.tags.split(",").map(t => t.trim()).filter(t => t);
      const variants = prepareVariants();

      // Prepare category-specific attributes
      const attrConfig = categoryAttributes[form.category];
      const attributeKey = attrConfig?.attributeKey;
      const attributes = attributeKey ? form[attributeKey] : {};

      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          shortDescription: form.shortDescription,
          price: Number(form.price),
          originalPrice: form.originalPrice ? Number(form.originalPrice) : 0,
          images: validImages,
          category: form.category,
          subcategory: form.subcategory,
          brand: form.brand,
          sku: form.sku,
          stock: Number(form.stock) || 0,
          variants,
          sizes,
          colors,
          status: form.status,
          isFeatured: form.isFeatured,
          tags,
          [attributeKey]: attributes,
          metaTitle: form.metaTitle,
          metaDescription: form.metaDescription,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Product added successfully!");
        setForm({
          name: "", description: "", shortDescription: "", price: "", originalPrice: "",
          images: [""], category: "", subcategory: "", brand: "", sku: "",
          stock: "", sizes: "", colors: "", status: "draft", isFeatured: false, tags: "",
          fashionAttributes: {}, shoesAttributes: {}, beautyAttributes: {},
          metaTitle: "", metaDescription: "",
        });
        setVariantRows([{ size: "", color: "", shade: "", stock: "", sku: "", price: "", originalPrice: "", image: "" }]);
        setShowVariants(false);
        navigate("/admin/manage-products");
      } else {
        toast.error(data.error || "Failed to add product");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error adding product");
    }
    setLoading(false);
  };

  const currentAttributes = categoryAttributes[form.category]?.fields || [];
  const attributeKey = categoryAttributes[form.category]?.attributeKey;

  return (
    <div className="min-h-[80vh] flex justify-center items-center px-6 py-10">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl p-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-[#B76E79]/20 rounded-xl">
            <PackagePlus className="text-[#B76E79]" />
          </div>
          <h2 className="text-2xl font-bold">Add New Product</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="bg-gray-50 rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Tag className="text-[#B76E79]" size={20} />
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Product Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Short Description</label>
                <textarea
                  name="shortDescription"
                  value={form.shortDescription}
                  onChange={handleChange}
                  rows={2}
                  className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none resize-none"
                  placeholder="Brief description for product cards"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Price (₹) *</label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Original Price (₹)</label>
                <input
                  type="number"
                  name="originalPrice"
                  value={form.originalPrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Category *</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Subcategory *</label>
                <select
                  name="subcategory"
                  value={form.subcategory}
                  onChange={handleChange}
                  required
                  disabled={subcategories.length === 0}
                  className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none disabled:bg-gray-100"
                >
                  <option value="">Select Subcategory</option>
                  {subcategories.map(sub => (
                    <option key={sub} value={sub}>{sub.charAt(0).toUpperCase() + sub.slice(1)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Brand</label>
                <input
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">SKU</label>
                <input
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                  placeholder="Unique product identifier"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Tags (comma separated)</label>
                <input
                  name="tags"
                  value={form.tags}
                  onChange={handleChange}
                  placeholder="e.g., summer, sale, new-arrival, trending"
                  className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Category-Specific Attributes */}
          {form.category && currentAttributes.length > 0 && (
            <div className="bg-gray-50 rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Tag className="text-[#B76E79]" size={20} />
                {form.category.charAt(0).toUpperCase() + form.category.slice(1)} Attributes
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {currentAttributes.map((field) => (
                  <div key={field.name} className={field.type === "textarea" ? "md:col-span-2" : ""}>
                    <label className="block text-sm text-gray-600 mb-1">
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>
                    {field.type === "select" ? (
                      <select
                        value={form[attributeKey]?.[field.name] || field.defaultValue || ""}
                        onChange={(e) => handleNestedChange(attributeKey, field.name, e.target.value)}
                        className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                        required={field.required}
                      >
                        {field.options.map(opt => (
                          <option key={opt} value={opt}>{opt.charAt(0).toUpperCase() + opt.slice(1).replace(/-/g, " ")}</option>
                        ))}
                      </select>
                    ) : field.type === "textarea" ? (
                      <textarea
                        value={form[attributeKey]?.[field.name] || ""}
                        onChange={(e) => handleNestedChange(attributeKey, field.name, e.target.value)}
                        rows={3}
                        placeholder={field.placeholder}
                        className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none resize-none"
                      />
                    ) : field.type === "date" ? (
                      <input
                        type="date"
                        value={form[attributeKey]?.[field.name] || ""}
                        onChange={(e) => handleNestedChange(attributeKey, field.name, e.target.value)}
                        className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                      />
                    ) : (
                      <input
                        type="text"
                        value={form[attributeKey]?.[field.name] || ""}
                        onChange={(e) => handleNestedChange(attributeKey, field.name, e.target.value)}
                        placeholder={field.placeholder}
                        className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                        required={field.required}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stock & Variants */}
          <div className="bg-gray-50 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <PackagePlus className="text-[#B76E79]" size={20} />
                Stock & Variants
              </h3>
              <button
                type="button"
                onClick={() => setShowVariants(!showVariants)}
                className="text-sm text-[#B76E79] hover:underline"
              >
                {showVariants ? "Hide Variants" : "Add Variants (Size/Color/Shade)"}
              </button>
            </div>

            {!showVariants ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    name="stock"
                    value={form.stock}
                    onChange={handleChange}
                    min="0"
                    className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Sizes (comma separated)</label>
                  <input
                    name="sizes"
                    value={form.sizes}
                    onChange={handleChange}
                    placeholder="e.g., S, M, L, XL"
                    className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Colors (comma separated)</label>
                  <input
                    name="colors"
                    value={form.colors}
                    onChange={handleChange}
                    placeholder="e.g., Black, White, Navy"
                    className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                  />
                </div>
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-500 mb-4">Each row represents a unique variant (size + color/shade combination)</p>
                <div className="space-y-3">
                  {variantRows.map((row, index) => (
                    <div key={index} className="bg-white border border-gray-200 rounded-xl p-4">
                      <div className="flex flex-col md:flex-row gap-3 mb-3">
                        <div className="md:flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Size</label>
                          <input
                            type="text"
                            value={row.size}
                            onChange={(e) => handleVariantChange(index, "size", e.target.value)}
                            placeholder="S, M, L, 8, 9, 10..."
                            className="w-full border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                          />
                        </div>
                        <div className="md:flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Color</label>
                          <input
                            type="text"
                            value={row.color}
                            onChange={(e) => handleVariantChange(index, "color", e.target.value)}
                            placeholder="Black, White, Red..."
                            className="w-full border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                          />
                        </div>
                        <div className="md:flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Shade (Beauty)</label>
                          <input
                            type="text"
                            value={row.shade}
                            onChange={(e) => handleVariantChange(index, "shade", e.target.value)}
                            placeholder="Red, Nude, Ivory..."
                            className="w-full border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                          />
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row gap-3">
                        <div className="md:flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Stock</label>
                          <input
                            type="number"
                            value={row.stock}
                            onChange={(e) => handleVariantChange(index, "stock", e.target.value)}
                            min="0"
                            placeholder="0"
                            className="w-full border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                          />
                        </div>
                        <div className="md:flex-1">
                          <label className="block text-xs text-gray-500 mb-1">SKU</label>
                          <input
                            type="text"
                            value={row.sku}
                            onChange={(e) => handleVariantChange(index, "sku", e.target.value)}
                            placeholder="UST-S-BLK"
                            className="w-full border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                          />
                        </div>
                        <div className="md:flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Price Override (₹)</label>
                          <input
                            type="number"
                            value={row.price}
                            onChange={(e) => handleVariantChange(index, "price", e.target.value)}
                            min="0"
                            step="0.01"
                            placeholder="Optional"
                            className="w-full border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                          />
                        </div>
                        <div className="md:flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Original Price Override (₹)</label>
                          <input
                            type="number"
                            value={row.originalPrice}
                            onChange={(e) => handleVariantChange(index, "originalPrice", e.target.value)}
                            min="0"
                            step="0.01"
                            placeholder="Optional"
                            className="w-full border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                          />
                        </div>
                        <div className="md:flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Variant Image URL</label>
                          <input
                            type="url"
                            value={row.image}
                            onChange={(e) => handleVariantChange(index, "image", e.target.value)}
                            placeholder="Optional variant image"
                            className="w-full border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end">
                        {variantRows.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeVariantRow(index)}
                            className="text-red-500 hover:text-red-700 text-sm"
                          >
                            Remove Variant
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end mt-4">
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="px-4 py-2 border border-[#B76E79] text-[#B76E79] rounded-lg hover:bg-[#B76E79]/10 transition"
                  >
                    + Add Another Variant
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Images */}
          <div className="bg-gray-50 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Image className="text-[#B76E79]" size={20} />
                Product Images
              </h3>
              <button type="button" onClick={addImageField} className="text-sm text-[#B76E79] hover:underline">
                + Add Image
              </button>
            </div>

            <div className="space-y-3">
              {form.images.map((img, index) => (
                <div key={index} className="flex items-center gap-3">
                  <input
                    type="url"
                    name={`image_${index}`}
                    value={img}
                    onChange={(e) => handleImageChange(index, e)}
                    placeholder="Image URL"
                    className="flex-1 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                  />
                  {img && (
                    <img src={img} alt={`Preview ${index + 1}`} className="w-16 h-16 object-cover rounded-lg border" />
                  )}
                  {form.images.length > 1 && (
                    <button type="button" onClick={() => removeImageField(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* SEO & Status */}
          <div className="bg-gray-50 rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Tag className="text-[#B76E79]" size={20} />
              SEO & Status
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Meta Title</label>
                <input
                  name="metaTitle"
                  value={form.metaTitle}
                  onChange={handleChange}
                  maxLength={60}
                  className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                  placeholder="Max 60 characters"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Meta Description</label>
                <input
                  name="metaDescription"
                  value={form.metaDescription}
                  onChange={handleChange}
                  maxLength={160}
                  className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                  placeholder="Max 160 characters"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 border-t pt-6 mt-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.status === "active"}
                  onChange={(e) => setForm({...form, status: e.target.checked ? "active" : "draft"})}
                  className="w-5 h-5 text-[#B76E79] border-gray-300 rounded focus:ring-[#B76E79]"
                />
                <span className="text-sm text-gray-700">Active (Publish)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={form.isFeatured}
                  onChange={handleChange}
                  className="w-5 h-5 text-[#B76E79] border-gray-300 rounded focus:ring-[#B76E79]"
                />
                <span className="text-sm text-gray-700">Featured</span>
              </label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="ml-auto border border-gray-200 rounded-xl p-2 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#B76E79] to-[#d9a1aa] text-white py-3 rounded-xl font-semibold hover:scale-[1.02] transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : null}
            {loading ? "Adding Product..." : "Add Product"}
          </button>
        </form>

        <ToastContainer position="top-right" autoClose={3000} theme="light" />
      </div>
    </div>
  );
};

export default AddProduct;