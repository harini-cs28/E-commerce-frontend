import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { Heart, ShoppingCart, Minus, Plus, Truck, Shield, RotateCcw, Star, StarHalf, X, ChevronLeft, ChevronRight, Tag, Package, Box, Sparkles, Check } from "lucide-react";

const Tabs = ({ defaultTab, tabs }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);
  return (
    <div>
      <div className="flex border-b border-gray-200 mb-6">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition ${
              activeTab === tab.id
                ? "border-[#B76E79] text-[#B76E79]"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div>
        {tabs.find(t => t.id === activeTab)?.content}
      </div>
    </div>
  );
};

const DescriptionTab = ({ product }) => (
  <div className="prose prose-gray max-w-none">
    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{product.description || "No description available."}</p>
    {product.shortDescription && <p className="text-gray-600 mt-4">{product.shortDescription}</p>}
  </div>
);

const SpecificationsTab = ({ specs }) => (
  <div className="overflow-x-auto">
    <table className="w-full">
      <tbody className="divide-y divide-gray-100">
        {specs.map((spec, idx) => (
          <tr key={idx} className="hover:bg-gray-50">
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 w-1/3">{spec.label}</th>
            <td className="px-4 py-3 text-left text-sm text-gray-900">{spec.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const ShippingTab = () => (
  <div className="space-y-6 text-gray-700">
    <div>
      <h3 className="font-semibold mb-2">Shipping</h3>
      <ul className="list-disc list-inside space-y-1">
        <li>Free standard shipping on orders over ₹999</li>
        <li>Standard delivery: 3-5 business days</li>
        <li>Express delivery: 1-2 business days (additional charges apply)</li>
        <li>International shipping available to select countries</li>
      </ul>
    </div>
    <div>
      <h3 className="font-semibold mb-2">Returns & Exchanges</h3>
      <ul className="list-disc list-inside space-y-1">
        <li>30-day return policy for unworn items with tags</li>
        <li>Free return shipping for defective or incorrect items</li>
        <li>Refunds processed within 5-7 business days</li>
        <li>Exchange for different size/color subject to availability</li>
      </ul>
    </div>
  </div>
);

const RelatedProductCard = ({ product }) => {
  const discountPercentage = product.discountPercentage || (product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0);

  return (
    <Link to={`/products/${product.slug || product._id}`} className="group">
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition">
        <div className="aspect-square bg-gray-50 relative overflow-hidden">
          {discountPercentage > 0 && (
            <span className="absolute top-2 left-2 bg-[#B76E79] text-white text-xs font-semibold px-2 py-1 rounded">
              -{discountPercentage}%
            </span>
          )}
          <img
            src={product.primaryImage || product.images?.[0] || product.image}
            alt={product.name}
            className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <div className="p-4">
          <h3 className="font-medium text-gray-900 line-clamp-2 group-hover:text-[#B76E79] transition">{product.name}</h3>
          <div className="mt-2 flex items-baseline gap-2">
            {product.originalPrice && product.originalPrice > product.price ? (
              <>
                <span className="text-sm line-through text-gray-400">₹{product.originalPrice.toLocaleString()}</span>
                <span className="text-[#B76E79] font-bold">₹{product.price.toLocaleString()}</span>
              </>
            ) : (
              <span className="text-[#B76E79] font-bold">₹{product.price.toLocaleString()}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

const ProductDetails = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [liked, setLiked] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);

  const API_BASE = import.meta.env.VITE_API_BASE_URL || "localhost:4000";

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await fetch(`http://${API_BASE}/products/slug/${slug}`);
        const data = await res.json();
        if (res.ok) {
          setProduct(data);
          setActiveImage(0);
          setSelectedVariant(data.variants?.[0] || null);
          fetchRelatedProducts(data._id);
        } else {
          setError(data.error || "Product not found");
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load product");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  const fetchRelatedProducts = async (productId) => {
    try {
      const res = await fetch(`http://${API_BASE}/products/related/${productId}?limit=8`);
      const data = await res.json();
      if (res.ok) {
        setRelatedProducts(data.products || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast("Please login first", { type: "warning" });
      return;
    }

    const variantId = selectedVariant?.sku || product._id;
    
    try {
      const res = await fetch(`http://${API_BASE}/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          productId: product._id,
          variantId: selectedVariant?.sku,
          quantity,
        }),
      });

      if (res.ok) {
        toast("Added to Cart!", { type: "success" });
      } else {
        const data = await res.json();
        toast(data.error || "Failed to add to cart", { type: "error" });
      }
    } catch (err) {
      console.error(err);
      toast("Error adding to cart", { type: "error" });
    }
  };

  const handleBuyNow = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast("Please login first", { type: "warning" });
      return;
    }

    const variantId = selectedVariant?.sku || product._id;
    
    try {
      const res = await fetch(`http://${API_BASE}/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          productId: product._id,
          variantId: selectedVariant?.sku,
          quantity,
        }),
      });

      if (res.ok) {
        window.location.href = "/checkout";
      } else {
        const data = await res.json();
        toast(data.error || "Failed to add to cart", { type: "error" });
      }
    } catch (err) {
      console.error(err);
      toast("Error", { type: "error" });
    }
  };

  const toggleWishlist = () => {
    setLiked(!liked);
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    if (liked) {
      localStorage.setItem("wishlist", JSON.stringify(wishlist.filter(item => item.id !== product._id)));
    } else {
      localStorage.setItem("wishlist", JSON.stringify([...wishlist, { id: product._id, name: product.name, price: product.price, image: product.primaryImage }]));
    }
  };

  const getAvailableStock = () => {
    if (selectedVariant) {
      return selectedVariant.stock;
    }
    return product.stock || 0;
  };

  const isOutOfStock = () => {
    return getAvailableStock() === 0 && (!product.variants || product.variants.length === 0);
  };

  const toast = (message, { type = "info" } = {}) => {
    const bg = type === "success" ? "bg-green-500" : type === "error" ? "bg-red-500" : type === "warning" ? "bg-yellow-500" : "bg-blue-500";
    const el = document.createElement("div");
    el.className = `fixed bottom-6 right-6 ${bg} text-white px-6 py-3 rounded-xl shadow-lg z-50 animate-slide-up`;
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F5F2] py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-8 animate-pulse">
            <div className="aspect-square bg-gray-200 rounded-2xl" />
            <div className="space-y-6">
              <div className="h-6 bg-gray-200 rounded w-1/3" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
              <div className="h-8 bg-gray-200 rounded w-1/4" />
              <div className="h-32 bg-gray-200 rounded" />
              <div className="h-12 bg-gray-200 rounded w-1/2" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#F8F5F2] flex items-center justify-center px-6">
        <div className="text-center">
          <Package className="text-gray-300 mx-auto mb-4" size={64} />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h2>
          <p className="text-gray-500 mb-6">{error || "The product you're looking for doesn't exist."}</p>
          <Link to="/products" className="px-6 py-3 bg-[#B76E79] text-white rounded-xl hover:shadow-lg transition inline-block">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const discountPercentage = product.discountPercentage || (product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0);

  const images = product.images && product.images.length > 0 ? product.images : [product.primaryImage, product.image].filter(Boolean);
  const currentImage = images[activeImage] || images[0];

  const variantOptions = product.variants && product.variants.length > 0 ? product.variants : null;
  const hasSizeVariants = variantOptions?.some(v => v.size);
  const hasColorVariants = variantOptions?.some(v => v.color);
  const hasShadeVariants = variantOptions?.some(v => v.shade);

  const availableSizes = [...new Set(variantOptions?.filter(v => v.isActive && v.stock > 0).map(v => v.size).filter(Boolean))];
  const availableColors = [...new Set(variantOptions?.filter(v => v.isActive && v.stock > 0).map(v => v.color).filter(Boolean))];
  const availableShades = [...new Set(variantOptions?.filter(v => v.isActive && v.stock > 0).map(v => v.shade).filter(Boolean))];

  const selectedSize = selectedVariant?.size;
  const selectedColor = selectedVariant?.color;
  const selectedShade = selectedVariant?.shade;

  const handleVariantSelect = (type, value) => {
    const newVariant = variantOptions?.find(v => {
      const sizeMatch = type !== 'size' || v.size === value;
      const colorMatch = type !== 'color' || !hasColorVariants || v.color === selectedColor;
      const shadeMatch = type !== 'shade' || !hasShadeVariants || v.shade === selectedShade;
      return sizeMatch && colorMatch && shadeMatch && v.isActive && v.stock > 0;
    });
    if (newVariant) {
      setSelectedVariant(newVariant);
    }
  };

  const specifications = [];
  if (product.fashionAttributes) {
    specifications.push(
      { label: "Gender", value: product.fashionAttributes.gender },
      { label: "Fabric", value: product.fashionAttributes.fabric },
      { label: "Fit", value: product.fashionAttributes.fit },
      { label: "Pattern", value: product.fashionAttributes.pattern },
      { label: "Sleeve Type", value: product.fashionAttributes.sleeveType },
      { label: "Neck Type", value: product.fashionAttributes.neckType },
      { label: "Occasion", value: product.fashionAttributes.occasion },
      { label: "Care Instructions", value: product.fashionAttributes.careInstructions },
    );
  }
  if (product.shoesAttributes) {
    specifications.push(
      { label: "Gender", value: product.shoesAttributes.gender },
      { label: "Shoe Type", value: product.shoesAttributes.shoeType },
      { label: "Material", value: product.shoesAttributes.material },
      { label: "Sole Material", value: product.shoesAttributes.soleMaterial },
      { label: "Closure Type", value: product.shoesAttributes.closureType },
      { label: "Heel Type", value: product.shoesAttributes.heelType },
      { label: "Occasion", value: product.shoesAttributes.occasion },
      { label: "Size System", value: product.shoesAttributes.sizeSystem },
    );
  }
  if (product.beautyAttributes) {
    specifications.push(
      { label: "Product Type", value: product.beautyAttributes.productType },
      { label: "Skin Type", value: product.beautyAttributes.skinType },
      { label: "Skin Concern", value: product.beautyAttributes.skinConcern },
      { label: "Shade", value: product.beautyAttributes.shade },
      { label: "Finish", value: product.beautyAttributes.finish },
      { label: "Ingredients", value: product.beautyAttributes.ingredients },
      { label: "Net Quantity", value: product.beautyAttributes.netQuantity },
      { label: "Shelf Life", value: product.beautyAttributes.shelfLife },
      { label: "Suitable For", value: product.beautyAttributes.suitableFor },
      { label: "Country of Origin", value: product.beautyAttributes.countryOfOrigin },
    );
  }

  const filteredSpecs = specifications.filter(s => s.value && s.value !== "");

  return (
    <div className="min-h-screen bg-[#F8F5F2]">
      {/* Breadcrumb */}
      <nav className="bg-white border-b border-gray-100 px-6 py-4" aria-label="Breadcrumb">
        <ol className="max-w-6xl mx-auto flex items-center gap-2 text-sm">
          <li><Link to="/" className="text-gray-500 hover:text-[#B76E79]">Home</Link></li>
          <li className="text-gray-300">/</li>
          <li><Link to="/products" className="text-gray-500 hover:text-[#B76E79]">Products</Link></li>
          <li className="text-gray-300">/</li>
          <li><Link to={`/products?category=${product.category}`} className="text-gray-500 hover:text-[#B76E79] capitalize">{product.category}</Link></li>
          <li className="text-gray-300">/</li>
          <li className="text-gray-900 truncate max-w-xs" aria-current="page">{product.name}</li>
        </ol>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8 lg:py-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Product Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden relative">
              {discountPercentage > 0 && (
                <span className="absolute top-4 left-4 z-10 bg-[#B76E79] text-white text-sm font-semibold px-3 py-1 rounded-full">
                  -{discountPercentage}%
                </span>
              )}
              <button
                onClick={toggleWishlist}
                className="absolute top-4 right-4 z-10 bg-white shadow-lg border border-gray-200 p-2 rounded-full hover:scale-110 transition"
                aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart
                  size={22}
                  className={liked ? "text-red-500 fill-red-500" : "text-gray-700"}
                />
              </button>
              <img
                src={currentImage}
                alt={product.name}
                className="w-full h-full object-contain p-4 lg:p-8"
              />
              {images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`w-2.5 h-2.5 rounded-full transition ${
                        idx === activeImage ? "bg-white" : "bg-white/50 hover:bg-white/75"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                      idx === activeImage ? "border-[#B76E79]" : "border-transparent hover:border-gray-300"
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-gray-100">
              <div className="flex items-center gap-2 text-gray-600">
                <Truck className="text-[#B76E79]" size={20} />
                <span className="text-sm">Free Shipping on orders ₹999+</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Shield className="text-[#B76E79]" size={20} />
                <span className="text-sm">Secure Payment</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <RotateCcw className="text-[#B76E79]" size={20} />
                <span className="text-sm">Easy Returns</span>
              </div>
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Category & Brand */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/products?category=${product.category}`}
                className="text-sm text-gray-500 hover:text-[#B76E79] capitalize"
              >
                {product.category}
              </Link>
              {product.subcategory && (
                <>
                  <span className="text-gray-300">/</span>
                  <Link
                    to={`/products?category=${product.category}&subcategory=${product.subcategory}`}
                    className="text-sm text-gray-500 hover:text-[#B76E79] capitalize"
                  >
                    {product.subcategory}
                  </Link>
                </>
              )}
              {product.brand && (
                <>
                  <span className="text-gray-300">/</span>
                  <span className="text-sm text-gray-500">{product.brand}</span>
                </>
              )}
            </div>

            {/* Product Name */}
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">{product.name}</h1>

            {/* Rating & Reviews */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Star className="text-yellow-400 fill-yellow-400" size={18} />
                <Star className="text-yellow-400 fill-yellow-400" size={18} />
                <Star className="text-yellow-400 fill-yellow-400" size={18} />
                <Star className="text-yellow-400 fill-yellow-400" size={18} />
                <StarHalf className="text-yellow-400 fill-yellow-400" size={18} />
              </div>
              <span className="text-gray-600">4.5 (128 reviews)</span>
              <Link to="#reviews" className="text-[#B76E79] hover:underline text-sm">Write a review</Link>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-4 flex-wrap">
              {product.originalPrice && product.originalPrice > product.price ? (
                <>
                  <span className="text-2xl line-through text-gray-400">₹{product.originalPrice.toLocaleString()}</span>
                  <span className="text-3xl lg:text-4xl font-bold text-[#B76E79]">₹{product.price.toLocaleString()}</span>
                </>
              ) : (
                <span className="text-3xl lg:text-4xl font-bold text-[#B76E79]">₹{product.price.toLocaleString()}</span>
              )}
              {discountPercentage > 0 && (
                <span className="bg-[#B76E79] text-white text-sm font-semibold px-3 py-1 rounded-full">
                  {discountPercentage}% OFF
                </span>
              )}
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-gray-500">Save ₹{(product.originalPrice - product.price).toLocaleString()}</span>
              )}
            </div>

            {/* Variant Selection */}
            {(hasSizeVariants || hasColorVariants || hasShadeVariants) && (
              <div className="border-t border-gray-100 pt-6 space-y-5">
                {hasSizeVariants && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Size</label>
                    <div className="flex flex-wrap gap-2">
                      {availableSizes.map(size => (
                        <button
                          key={size}
                          onClick={() => handleVariantSelect('size', size)}
                          disabled={!variantOptions?.some(v => v.size === size && v.isActive && v.stock > 0 && (!selectedColor || v.color === selectedColor) && (!selectedShade || v.shade === selectedShade))}
                          className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition ${
                            selectedSize === size
                              ? "border-[#B76E79] bg-[#B76E79]/10 text-[#B76E79]"
                              : "border-gray-200 hover:border-gray-300"
                          } ${!variantOptions?.some(v => v.size === size && v.isActive && v.stock > 0 && (!selectedColor || v.color === selectedColor) && (!selectedShade || v.shade === selectedShade)) ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {hasColorVariants && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Color</label>
                    <div className="flex flex-wrap gap-2">
                      {availableColors.map(color => (
                        <button
                          key={color}
                          onClick={() => handleVariantSelect('color', color)}
                          disabled={!variantOptions?.some(v => v.color === color && v.isActive && v.stock > 0 && (!selectedSize || v.size === selectedSize) && (!selectedShade || v.shade === selectedShade))}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 text-sm font-medium transition ${
                            selectedColor === color
                              ? "border-[#B76E79] bg-[#B76E79]/10 text-[#B76E79]"
                              : "border-gray-200 hover:border-gray-300"
                          } ${!variantOptions?.some(v => v.color === color && v.isActive && v.stock > 0 && (!selectedSize || v.size === selectedSize) && (!selectedShade || v.shade === selectedShade)) ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                          <span className="w-5 h-5 rounded-full border" style={{ backgroundColor: color.toLowerCase() }} />
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {hasShadeVariants && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Shade</label>
                    <div className="flex flex-wrap gap-2">
                      {availableShades.map(shade => (
                        <button
                          key={shade}
                          onClick={() => handleVariantSelect('shade', shade)}
                          disabled={!variantOptions?.some(v => v.shade === shade && v.isActive && v.stock > 0 && (!selectedSize || v.size === selectedSize) && (!selectedColor || v.color === selectedColor))}
                          className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition ${
                            selectedShade === shade
                              ? "border-[#B76E79] bg-[#B76E79]/10 text-[#B76E79]"
                              : "border-gray-200 hover:border-gray-300"
                          } ${!variantOptions?.some(v => v.shade === shade && v.isActive && v.stock > 0 && (!selectedSize || v.size === selectedSize) && (!selectedColor || v.color === selectedColor)) ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                          {shade}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quantity Selector */}
            <div className="border-t border-gray-100 pt-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">Quantity</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-gray-200 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 text-gray-600 hover:text-gray-900"
                    disabled={quantity <= 1}
                  >
                    <Minus size={20} />
                  </button>
                  <span className="px-6 py-3 text-lg font-semibold border-x border-gray-200">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(getAvailableStock() || 99, quantity + 1))}
                    className="p-3 text-gray-600 hover:text-gray-900"
                    disabled={quantity >= (getAvailableStock() || 99)}
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <span className="text-sm text-gray-500">
                  {getAvailableStock() > 0 ? `${getAvailableStock()} available` : "Out of Stock"}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mt-6">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock()}
                className="flex-1 py-4 rounded-xl bg-gradient-to-r from-black to-gray-800 text-white hover:from-[#B76E79] hover:to-[#d9a1aa] transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <ShoppingCart size={20} />
                {isOutOfStock() ? "Out of Stock" : "Add to Cart"}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={isOutOfStock()}
                className="flex-1 py-4 rounded-xl bg-[#B76E79] text-white hover:shadow-lg transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                Buy Now
              </button>
            </div>

            {/* Wishlist */}
            <button
              onClick={toggleWishlist}
              className="w-full py-3 border border-gray-200 rounded-xl flex items-center justify-center gap-2 text-gray-600 hover:bg-gray-50 transition"
            >
              <Heart size={20} className={liked ? "text-red-500 fill-red-500" : ""} />
              {liked ? "Remove from Wishlist" : "Add to Wishlist"}
            </button>

            {/* Product Details Tabs */}
            <div className="mt-10 border-t border-gray-100 pt-8">
              <Tabs defaultTab="description" tabs={[
                { id: "description", label: "Description", content: <DescriptionTab product={product} /> },
                { id: "specifications", label: "Specifications", content: <SpecificationsTab specs={filteredSpecs} /> },
                { id: "shipping", label: "Shipping & Returns", content: <ShippingTab /> },
              ]} />
            </div>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
              <div className="mt-12">
                <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {relatedProducts.map((p) => (
                    <RelatedProductCard key={p._id} product={p} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProductDetails;