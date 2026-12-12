import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Heart, ShoppingCart, Filter, X, ChevronDown, ChevronUp, Tag, Package, Box, Sparkles, Search } from "lucide-react";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    category: "all",
    subcategory: "all",
    brand: "all",
    priceMin: 0,
    priceMax: Infinity,
    search: "",
    sortBy: "createdAt",
    sortOrder: "desc",
    page: 1,
    limit: 24,
    // Category-specific filters
    size: "all",
    color: "all",
    fabric: "all",
    fit: "all",
    shoeType: "all",
    material: "all",
    productType: "all",
    skinType: "all",
    shade: "all",
    finish: "all",
    gender: "all",
  });
  const [filterOptions, setFilterOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalProducts: 0 });
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState(null);
  const [liked, setLiked] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("wishlist")) || {};
    } catch { return {}; }
  });

  const API_BASE = import.meta.env.VITE_API_BASE_URL || "localhost:4000";

  const fetchCategories = async () => {
    try {
      const res = await fetch(`http://${API_BASE}/categories/public`);
      const data = await res.json();
      setCategories(Array.isArray(data) ? data.filter(c => !c.parentCategory) : []);
    } catch (err) {
      console.log(err);
      setError("Failed to load categories");
    }
  };

  const fetchFilterOptions = async (category) => {
    if (!category || category === "all") {
      setFilterOptions({});
      return;
    }
    try {
      const res = await fetch(`http://${API_BASE}/products/filters/${category}`);
      const data = await res.json();
      if (res.ok && data && typeof data === "object") {
        setFilterOptions(data);
      } else {
        setFilterOptions({});
      }
    } catch (err) {
      console.log(err);
      setFilterOptions({});
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      if (filters.category !== "all") params.append("category", filters.category);
      if (filters.subcategory !== "all") params.append("subcategory", filters.subcategory);
      if (filters.brand !== "all") params.append("brand", filters.brand);
      if (filters.priceMin > 0) params.append("minPrice", filters.priceMin);
      if (filters.priceMax < Infinity) params.append("maxPrice", filters.priceMax);
      if (filters.search.trim()) params.append("search", filters.search);
      
      // Category-specific filters
      if (filters.size !== "all") params.append("size", filters.size);
      if (filters.color !== "all") params.append("color", filters.color);
      if (filters.fabric !== "all") params.append("fabric", filters.fabric);
      if (filters.fit !== "all") params.append("fit", filters.fit);
      if (filters.shoeType !== "all") params.append("shoeType", filters.shoeType);
      if (filters.material !== "all") params.append("material", filters.material);
      if (filters.productType !== "all") params.append("productType", filters.productType);
      if (filters.skinType !== "all") params.append("skinType", filters.skinType);
      if (filters.shade !== "all") params.append("shade", filters.shade);
      if (filters.finish !== "all") params.append("finish", filters.finish);
      if (filters.gender !== "all") params.append("gender", filters.gender);
      
      params.append("sortBy", filters.sortBy);
      params.append("sortOrder", filters.sortOrder);
      params.append("page", filters.page);
      params.append("limit", filters.limit);

      const res = await fetch(`http://${API_BASE}/products?${params}`);
      const data = await res.json();
      
      if (res.ok) {
        setProducts(Array.isArray(data.products) ? data.products : []);
        setPagination(data.pagination && typeof data.pagination === "object" ? data.pagination : { currentPage: 1, totalPages: 1, totalProducts: 0 });
        setError(null);
      } else {
        setError(data.error || "Failed to load products");
        setProducts([]);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  useEffect(() => {
    if (filters.category) {
      fetchFilterOptions(filters.category);
    }
  }, [filters.category]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({
      category: "all",
      subcategory: "all",
      brand: "all",
      priceMin: 0,
      priceMax: Infinity,
      search: "",
      sortBy: "createdAt",
      sortOrder: "desc",
      page: 1,
      limit: 24,
      size: "all",
      color: "all",
      fabric: "all",
      fit: "all",
      shoeType: "all",
      material: "all",
      productType: "all",
      skinType: "all",
      shade: "all",
      finish: "all",
      gender: "all",
    });
  };

  const hasActiveFilters = () => {
    return Object.entries(filters).some(([key, value]) => {
      if (["page", "limit", "sortBy", "sortOrder"].includes(key)) return false;
      if (key === "category" && value === "all") return false;
      if (key === "subcategory" && value === "all") return false;
      if (key === "brand" && value === "all") return false;
      if (key === "priceMin" && value === 0) return false;
      if (key === "priceMax" && value === Infinity) return false;
      if (key === "search" && !value.trim()) return false;
      if (key.endsWith("Type") || key.endsWith("Type") || ["size", "color", "fabric", "fit", "material", "productType", "skinType", "shade", "finish", "gender"].includes(key) && value === "all") return false;
      return true;
    });
  };

  const toggleLike = (id) => {
    setLiked(prev => {
      const updated = { ...prev, [id]: !prev[id] };
      localStorage.setItem("wishlist", JSON.stringify(updated));
      return updated;
    });
  };

  const addToCart = async (product) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast("Please login first", { type: "warning" });
      return;
    }

    try {
      const res = await fetch(`http://${API_BASE}/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: product._id }),
      });

      if (res.ok) {
        toast("Added to Cart!", { type: "success" });
      } else {
        toast("Failed to add to cart", { type: "error" });
      }
    } catch (err) {
      console.error(err);
      toast("Error adding to cart", { type: "error" });
    }
  };

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case "fashion": return <Tag className="text-[#B76E79]" size={20} />;
      case "shoes": return <Box className="text-[#B76E79]" size={20} />;
      case "beauty": return <Sparkles className="text-[#B76E79]" size={20} />;
      default: return <Package className="text-[#B76E79]" size={20} />;
    }
  };

  const renderCategoryFilters = () => {
    if (filters.category === "all") return null;

    const subcats = categories.find(c => c.slug === filters.category);
    if (!subcats) return null;

    const subcategories = subcats.children || [];
    
    return (
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => handleFilterChange("subcategory", "all")}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
            filters.subcategory === "all"
              ? "bg-[#B76E79] text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          All
        </button>
        {subcategories.map(sub => (
          <button
            key={sub.slug}
            onClick={() => handleFilterChange("subcategory", sub.slug)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
              filters.subcategory === sub.slug
                ? "bg-[#B76E79] text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {sub.name}
          </button>
        ))}
      </div>
    );
  };

  const renderCategorySpecificFilters = () => {
    const cat = filters.category;
    if (cat === "all") return null;

    const opts = filterOptions;
    const filterGroups = [];

    // Common filters for all categories
    if (opts.brands?.length) {
      filterGroups.push({
        key: "brand",
        label: "Brand",
        options: opts.brands,
        type: "select",
      });
    }

    if (opts.sizes?.length) {
      filterGroups.push({
        key: "size",
        label: cat === "shoes" ? "Shoe Size" : "Size",
        options: opts.sizes,
        type: "select",
      });
    }

    if (opts.colors?.length) {
      filterGroups.push({
        key: "color",
        label: "Color",
        options: opts.colors,
        type: "select",
      });
    }

    if (opts.priceRange && opts.priceRange.max > 0) {
      filterGroups.push({
        key: "price",
        label: "Price Range",
        type: "price",
        min: opts.priceRange.min,
        max: opts.priceRange.max,
      });
    }

    // Category-specific filters
    if (cat === "fashion") {
      if (opts.fabrics?.length) filterGroups.push({ key: "fabric", label: "Fabric", options: opts.fabrics, type: "select" });
      if (opts.fits?.length) filterGroups.push({ key: "fit", label: "Fit", options: opts.fits, type: "select" });
      if (opts.patterns?.length) filterGroups.push({ key: "pattern", label: "Pattern", options: opts.patterns, type: "select" });
      if (opts.occasions?.length) filterGroups.push({ key: "occasion", label: "Occasion", options: opts.occasions, type: "select" });
      if (opts.genders?.length) filterGroups.push({ key: "gender", label: "Gender", options: opts.genders, type: "select" });
    }

    if (cat === "shoes") {
      if (opts.materials?.length) filterGroups.push({ key: "material", label: "Material", options: opts.materials, type: "select" });
      if (opts.shoeTypes?.length) filterGroups.push({ key: "shoeType", label: "Shoe Type", options: opts.shoeTypes, type: "select" });
      if (opts.heelTypes?.length) filterGroups.push({ key: "heelType", label: "Heel Type", options: opts.heelTypes, type: "select" });
      if (opts.occasions?.length) filterGroups.push({ key: "occasion", label: "Occasion", options: opts.occasions, type: "select" });
      if (opts.genders?.length) filterGroups.push({ key: "gender", label: "Gender", options: opts.genders, type: "select" });
    }

    if (cat === "beauty") {
      if (opts.productTypes?.length) filterGroups.push({ key: "productType", label: "Product Type", options: opts.productTypes, type: "select" });
      if (opts.skinTypes?.length) filterGroups.push({ key: "skinType", label: "Skin Type", options: opts.skinTypes, type: "select" });
      if (opts.skinConcerns?.length) filterGroups.push({ key: "skinConcern", label: "Skin Concern", options: opts.skinConcerns, type: "select" });
      if (opts.shades?.length) filterGroups.push({ key: "shade", label: "Shade", options: opts.shades, type: "select" });
      if (opts.finishes?.length) filterGroups.push({ key: "finish", label: "Finish", options: opts.finishes, type: "select" });
      if (opts.suitableFor?.length) filterGroups.push({ key: "gender", label: "Suitable For", options: opts.suitableFor, type: "select" });
    }

    return (
      <div className="space-y-4">
        {filterGroups.map(group => (
          <div key={group.key} className="bg-white rounded-xl p-4 border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">{group.label}</label>
            {group.type === "select" && (
              <select
                value={filters[group.key] || "all"}
                onChange={(e) => handleFilterChange(group.key, e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
              >
                <option value="all">All {group.label}</option>
                {group.options.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            )}
            {group.type === "price" && (
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder={`Min (₹${group.min})`}
                  value={filters.priceMin > 0 ? filters.priceMin : ""}
                  onChange={(e) => handleFilterChange("priceMin", parseFloat(e.target.value) || 0)}
                  className="flex-1 border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                />
                <input
                  type="number"
                  placeholder={`Max (₹${group.max})`}
                  value={filters.priceMax < Infinity ? filters.priceMax : ""}
                  onChange={(e) => handleFilterChange("priceMax", parseFloat(e.target.value) || Infinity)}
                  className="flex-1 border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const toast = (message, { type = "info" } = {}) => {
    const bg = type === "success" ? "bg-green-500" : type === "error" ? "bg-red-500" : type === "warning" ? "bg-yellow-500" : "bg-blue-500";
    const el = document.createElement("div");
    el.className = `fixed bottom-6 right-6 ${bg} text-white px-6 py-3 rounded-xl shadow-lg z-50 animate-slide-up`;
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };

  return (
    <div className="min-h-screen bg-[#F8F5F2]">
      {/* Mobile Filter Toggle */}
      <div className="lg:hidden bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-40">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center justify-between w-full"
        >
          <span className="font-medium text-gray-900 flex items-center gap-2">
            <Filter className="text-[#B76E79]" size={20} />
            Filters {hasActiveFilters() && <span className="bg-[#B76E79] text-white text-xs px-2 py-0.5 rounded-full">{Object.entries(filters).filter(([k,v]) => !["page","limit","sortBy","sortOrder","priceMin","priceMax","search"].includes(k) && v !== "all" && v !== 0 && v !== Infinity && v !== "").length}</span>}
          </span>
          <ChevronDown className={`text-gray-500 transition-transform ${showFilters ? "rotate-180" : ""}`} size={20} />
        </button>
      </div>

      <div className="flex">
        {/* Sidebar Filters - Desktop */}
        <aside className="hidden lg:block w-72 bg-white border-r border-gray-100 sticky top-0 h-screen overflow-y-auto">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Filter className="text-[#B76E79]" size={22} />
              Filters
            </h2>
          </div>

          <div className="p-4 space-y-6 overflow-y-auto h-[calc(100vh-120px)]">
            {/* Category Filter */}
            <div className="border-b border-gray-100 pb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <div className="space-y-2">
                <button
                  onClick={() => handleFilterChange("category", "all")}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                    filters.category === "all"
                      ? "bg-[#B76E79]/10 text-[#B76E79] font-medium"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Package className="text-gray-400" size={16} />
                    All Categories
                  </span>
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.slug}
                    onClick={() => handleFilterChange("category", cat.slug)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition flex items-center gap-2 ${
                      filters.category === cat.slug
                        ? "bg-[#B76E79]/10 text-[#B76E79] font-medium"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {getCategoryIcon(cat.slug)}
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {renderCategoryFilters()}

            {/* Category-Specific Filters */}
            <div className="border-b border-gray-100 pb-4">
              {renderCategorySpecificFilters()}
            </div>

            {/* Sort & Clear */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange("sortBy", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                >
                  <option value="createdAt">Newest</option>
                  <option value="price">Price: Low to High</option>
                  <option value="-price">Price: High to Low</option>
                  <option value="name">Name: A-Z</option>
                  <option value="-name">Name: Z-A</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Order</label>
                <select
                  value={filters.sortOrder}
                  onChange={(e) => handleFilterChange("sortOrder", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>

              {hasActiveFilters() && (
                <button
                  onClick={clearFilters}
                  className="w-full text-sm text-gray-500 hover:text-red-500 transition"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {/* Mobile Filter Panel */}
          {showFilters && (
            <div className="lg:hidden fixed inset-0 z-50 bg-white overflow-y-auto">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="text-lg font-bold">Filters</h2>
                <button onClick={() => setShowFilters(false)} className="text-gray-500">
                  <X size={24} />
                </button>
              </div>
              <div className="p-4 space-y-6 pb-20">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <div className="space-y-2">
                    <button
                      onClick={() => handleFilterChange("category", "all")}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                        filters.category === "all"
                          ? "bg-[#B76E79]/10 text-[#B76E79] font-medium"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      All Categories
                    </button>
                    {categories.map(cat => (
                      <button
                        key={cat.slug}
                        onClick={() => handleFilterChange("category", cat.slug)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition flex items-center gap-2 ${
                          filters.category === cat.slug
                            ? "bg-[#B76E79]/10 text-[#B76E79] font-medium"
                            : "text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        {getCategoryIcon(cat.slug)}
                        <span>{cat.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {renderCategoryFilters()}
                {renderCategorySpecificFilters()}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange("sortBy", e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                  >
                    <option value="createdAt">Newest</option>
                    <option value="price">Price: Low to High</option>
                    <option value="-price">Price: High to Low</option>
                    <option value="name">Name: A-Z</option>
                    <option value="-name">Name: Z-A</option>
                  </select>
                </div>

                {hasActiveFilters() && (
                  <button
                    onClick={clearFilters}
                    className="w-full text-sm text-red-500"
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Header */}
          <header className="bg-white border-b border-gray-100 px-6 py-4 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {filters.category !== "all" 
                    ? categories.find(c => c.slug === filters.category)?.name || "Products"
                    : "Our Collection"}
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                  {pagination.totalProducts} products found
                </p>
              </div>

              {/* Search & Mobile Sort */}
              <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange("search", e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchProducts()}
                    className="w-full pl-10 pr-4 py-2.5 rounded-full bg-gray-50 shadow-sm focus:bg-white focus:shadow-md focus:ring-2 focus:ring-[#B76E79] outline-none transition"
                  />
                </div>
              </div>
            </div>
          </header>

          {/* Products Grid */}
          <div className="p-6 lg:p-8">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-200 shadow-sm animate-pulse">
                    <div className="aspect-square bg-gray-200 rounded-t-2xl" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                      <div className="h-8 bg-gray-200 rounded w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-20">
                <Package className="text-gray-300 mx-auto mb-4" size={64} />
                <h3 className="text-xl font-medium text-gray-900 mb-2">Unable to load products</h3>
                <p className="text-gray-500 mb-6">{error}</p>
                <button
                  onClick={fetchProducts}
                  className="px-6 py-2 bg-[#B76E79] text-white rounded-xl hover:shadow-lg transition"
                >
                  Retry
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <Package className="text-gray-300 mx-auto mb-4" size={64} />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-500 mb-6">Try adjusting your filters or search terms</p>
                {hasActiveFilters() && (
                  <button
                    onClick={clearFilters}
                    className="px-6 py-2 bg-[#B76E79] text-white rounded-xl hover:shadow-lg transition"
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {products.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      onLike={toggleLike}
                      isLiked={liked[product._id]}
                      onAddToCart={addToCart}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleFilterChange("page", pagination.currentPage - 1)}
                      disabled={pagination.currentPage === 1}
                      className="px-4 py-2 border border-gray-200 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Previous
                    </button>
                    <span className="px-4 py-2 text-sm font-medium text-gray-700">
                      Page {pagination.currentPage} of {pagination.totalPages}
                    </span>
                    <button
                      onClick={() => handleFilterChange("page", pagination.currentPage + 1)}
                      disabled={pagination.currentPage === pagination.totalPages}
                      className="px-4 py-2 border border-gray-200 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

const ProductCard = ({ product, onLike, isLiked, onAddToCart }) => {
  const discountPercentage = product.discountPercentage || (product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0);

  return (
    <Link to={`/products/${product.slug || product._id}`} className="group">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
        {/* IMAGE CONTAINER - Fixed aspect ratio */}
        <div className="relative aspect-square overflow-hidden rounded-t-2xl bg-gray-50">
          {/* Wishlist Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onLike(product._id);
            }}
            className="absolute top-3 right-3 z-20 bg-white shadow-lg border border-gray-200 p-2 rounded-full hover:scale-110 active:scale-95 transition-all duration-300"
            aria-label={isLiked ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart
              size={20}
              className={`transition-all duration-300 ${
                isLiked ? "text-red-500 fill-red-500 scale-110" : "text-gray-700"
              }`}
            />
          </button>

          {/* Discount Badge */}
          {discountPercentage > 0 && (
            <span className="absolute top-3 left-3 bg-[#B76E79] text-white text-xs font-semibold px-2 py-1 rounded-full">
              -{discountPercentage}%
            </span>
          )}

          {/* Product Image - Fixed container with object-cover */}
          <div className="w-full h-full flex items-center justify-center p-4">
            <img
              src={product.primaryImage || product.images?.[0] || product.image}
              alt={product.name}
              className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextElementSibling.style.display = 'flex';
              }}
            />
            {/* Placeholder when image fails */}
            <div className="w-full h-full flex items-center justify-center hidden text-gray-300">
              <Package size={48} />
            </div>
          </div>
        </div>

        {/* DETAILS */}
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-[#B76E79] transition-colors">
            {product.name}
          </h3>

          <div className="mt-2 flex items-center gap-2">
            {product.brand && (
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                {product.brand}
              </span>
            )}
            {product.subcategory && (
              <span className="text-xs text-gray-400 capitalize">{product.subcategory}</span>
            )}
          </div>

          {/* PRICE */}
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            {product.originalPrice && product.originalPrice > product.price ? (
              <>
                <span className="line-through text-gray-400 text-sm">₹{product.originalPrice.toLocaleString()}</span>
                <span className="text-[#B76E79] font-bold text-lg">₹{product.price.toLocaleString()}</span>
              </>
            ) : (
              <span className="text-[#B76E79] font-bold text-lg">₹{product.price.toLocaleString()}</span>
            )}
            {discountPercentage > 0 && (
              <span className="bg-[#B76E79]/10 text-[#B76E79] text-xs font-semibold px-2 py-0.5 rounded-full">
                {discountPercentage}% OFF
              </span>
            )}
          </div>

          {/* STOCK INDICATOR */}
          <div className="mt-2 flex items-center gap-2">
            <span className={`px-2 py-0.5 text-xs rounded-full ${
              product.stock === 0 ? "bg-red-100 text-red-600" :
              product.stock <= 10 ? "bg-yellow-100 text-yellow-600" :
              "bg-green-100 text-green-600"
            }`}>
              {product.stock === 0 ? "Out of Stock" : product.stock <= 10 ? `Only ${product.stock} left` : "In Stock"}
            </span>
            {product.hasVariants && (
              <span className="text-xs text-gray-400">Variants available</span>
            )}
          </div>

          {/* ACTIONS - Fixed at bottom */}
          <div className="mt-auto pt-4 border-t border-gray-100 flex gap-2">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onAddToCart(product);
              }}
              disabled={product.stock === 0 && !product.hasVariants}
              className="flex-1 py-2 rounded-lg bg-gradient-to-r from-black to-gray-800 text-white hover:from-[#B76E79] hover:to-[#d9a1aa] transition duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCart size={16} />
              {product.stock === 0 && !product.hasVariants ? "Out of Stock" : "Add to Cart"}
            </button>
            <Link
              to={`/products/${product.slug || product._id}`}
              className="py-2 px-4 border border-black rounded-lg flex items-center justify-center hover:bg-black hover:text-white transition"
            >
              View
            </Link>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default Products;