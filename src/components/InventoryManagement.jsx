import React, { useEffect, useState } from "react";
import { Search, AlertTriangle, Package, Plus, Minus, RefreshCw, Download, Filter, ChevronDown, ChevronUp, MoreHorizontal, Edit, Trash2, History, ArrowUpRight, ArrowDownLeft, AlertCircle, CheckCircle, XCircle } from "lucide-react";

const InventoryManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState(""); // all, low, out, healthy
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [summary, setSummary] = useState({ lowStock: 0, outOfStock: 0, totalProducts: 0 });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustData, setAdjustData] = useState({ quantityChange: 0, type: "adjustment", reason: "", variantSku: "" });
  const [adjustLoading, setAdjustLoading] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const API_BASE = import.meta.env.VITE_API_BASE_URL || "localhost:4000";

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const params = new URLSearchParams({
        page: currentPage,
        limit: 20,
        search: search,
        ...(stockFilter && { stockStatus: stockFilter })
      });

      const res = await fetch(`http://${API_BASE}/inventory/overview?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (res.ok) {
        setProducts(data.products);
        setSummary(data.summary);
        setTotalPages(data.pagination.totalPages);
        setTotalProducts(data.pagination.totalProducts);
      } else {
        console.error("Failed to fetch inventory:", data.error);
      }
    } catch (err) {
      console.error("Error fetching inventory:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async (productId) => {
    setLogsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://${API_BASE}/inventory/logs/${productId}?limit=50`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (res.ok) {
        setLogs(data.logs);
      } else {
        console.error("Failed to fetch logs:", data.error);
      }
    } catch (err) {
      console.error("Error fetching logs:", err);
    } finally {
      setLogsLoading(false);
    }
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    setAdjustLoading(true);
    
    try {
      const token = localStorage.getItem("token");
      const payload = {
        productId: selectedProduct._id,
        quantityChange: parseInt(adjustData.quantityChange),
        type: adjustData.type,
        reason: adjustData.reason,
      };
      
      if (adjustData.variantSku) {
        payload.variantSku = adjustData.variantSku;
      }

      const res = await fetch(`http://${API_BASE}/inventory/adjust`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (res.ok) {
        alert("Stock adjusted successfully!");
        setShowAdjustModal(false);
        setAdjustData({ quantityChange: 0, type: "adjustment", reason: "", variantSku: "" });
        fetchInventory();
        if (showLogsModal) fetchLogs(selectedProduct._id);
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      console.error("Error adjusting stock:", err);
      alert("Error adjusting stock");
    } finally {
      setAdjustLoading(false);
    }
  };

  const openAdjustModal = (product, variantSku = "") => {
    setSelectedProduct(product);
    setAdjustData({ quantityChange: 0, type: "adjustment", reason: "", variantSku });
    setShowAdjustModal(true);
  };

  const openLogsModal = (product) => {
    setSelectedProduct(product);
    setShowLogsModal(true);
    fetchLogs(product._id);
  };

  const getStockStatus = (product) => {
    if (product.stock === 0) return { label: "Out of Stock", class: "bg-red-100 text-red-800", icon: <XCircle size={14} /> };
    if (product.stock <= 10) return { label: "Low Stock", class: "bg-yellow-100 text-yellow-800", icon: <AlertTriangle size={14} /> };
    return { label: "In Stock", class: "bg-green-100 text-green-800", icon: <CheckCircle size={14} /> };
  };

  const getVariantStockStatus = (variant) => {
    const stock = variant.stock || 0;
    if (stock === 0) return { label: "Out", class: "bg-red-100 text-red-800" };
    if (stock <= 10) return { label: "Low", class: "bg-yellow-100 text-yellow-800" };
    return { label: "OK", class: "bg-green-100 text-green-800" };
  };

  useEffect(() => {
    fetchInventory();
  }, [currentPage, search, stockFilter]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
          <p className="text-gray-500 mt-1">Track stock levels, manage adjustments, and view inventory history</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={fetchInventory}
            disabled={loading}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition flex items-center gap-2"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Low Stock (≤10)</p>
              <h3 className="text-3xl font-bold text-yellow-600">{summary.lowStock}</h3>
            </div>
            <AlertTriangle className="text-yellow-300 text-4xl" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Out of Stock</p>
              <h3 className="text-3xl font-bold text-red-600">{summary.outOfStock}</h3>
            </div>
            <XCircle className="text-red-300 text-4xl" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Products</p>
              <h3 className="text-3xl font-bold text-blue-600">{summary.totalProducts}</h3>
            </div>
            <Package className="text-blue-300 text-4xl" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-xl shadow p-4 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#B76E79] focus:border-transparent"
          />
        </div>
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#B76E79] focus:border-transparent min-w-[180px]"
        >
          <option value="">All Stock Status</option>
          <option value="healthy">In Stock (&gt;10)</option>
          <option value="low">Low Stock (1-10)</option>
          <option value="out">Out of Stock (0)</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <RefreshCw className="animate-spin text-[#B76E79] mx-auto mb-2" size={24} />
            <p className="text-gray-500">Loading inventory...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="text-gray-300 mx-auto mb-2" size={48} />
            <p className="text-gray-500">No products found</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Product</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Category</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Main Stock</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Variants</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((product) => {
                    const status = getStockStatus(product);
                    const lowVariants = product.variants?.filter(v => (v.stock || 0) > 0 && (v.stock || 0) <= 10).length || 0;
                    const outVariants = product.variants?.filter(v => (v.stock || 0) === 0).length || 0;
                    
                    return (
                      <tr key={product._id} className="hover:bg-gray-50 transition">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            {product.images && product.images[0] ? (
                              <img src={product.images[0]} alt={product.name} className="w-12 h-12 object-cover rounded-lg" />
                            ) : (
                              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                <Package className="text-gray-400" size={20} />
                              </div>
                            )}
                            <div>
                              <p className="font-medium text-gray-900">{product.name}</p>
                              <p className="text-xs text-gray-500">SKU: {product.sku || "N/A"}</p>
                              {product.brand && <p className="text-xs text-gray-400">{product.brand}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full">
                            {product.category} / {product.subcategory}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span className={`font-mono font-semibold ${product.stock === 0 ? "text-red-600" : product.stock <= 10 ? "text-yellow-600" : "text-green-600"}`}>
                            {product.stock}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {product.variants && product.variants.length > 0 ? (
                              <>
                                <span className="text-xs text-gray-500">{product.variants.length} variants</span>
                                {lowVariants > 0 && <span className="px-1.5 py-0.5 text-xs bg-yellow-100 text-yellow-800 rounded">{lowVariants} low</span>}
                                {outVariants > 0 && <span className="px-1.5 py-0.5 text-xs bg-red-100 text-red-800 rounded">{outVariants} out</span>}
                              </>
                            ) : (
                              <span className="text-xs text-gray-400">No variants</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${status.class}`}>
                            {status.icon}
                            {status.label}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openAdjustModal(product)}
                              className="p-2 text-gray-500 hover:text-[#B76E79] hover:bg-[#B76E79]/10 rounded-lg transition"
                              title="Adjust Main Stock"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                            {product.variants && product.variants.length > 0 && (
                              <button
                                onClick={() => openAdjustModal(product, product.variants[0]?.sku)}
                                className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                title="Adjust Variant Stock"
                              >
                                <Package className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => openLogsModal(product)}
                              className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                              title="View History"
                            >
                              <History className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Showing {((currentPage - 1) * 20) + 1} to {Math.min(currentPage * 20, totalProducts)} of {totalProducts} products
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 border border-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Previous
                  </button>
                  <span className="px-3 py-1 text-sm text-gray-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 border border-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Adjust Stock Modal */}
      {showAdjustModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Adjust Stock</h2>
              <button
                onClick={() => setShowAdjustModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle size={24} />
              </button>
            </div>
            <form onSubmit={handleAdjustStock} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                <p className="text-gray-900">{selectedProduct.name}</p>
              </div>
              
              {adjustData.variantSku && selectedProduct.variants && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Variant</label>
                  <p className="text-gray-900">
                    {selectedProduct.variants.find(v => v.sku === adjustData.variantSku)?.size || ""} / 
                    {selectedProduct.variants.find(v => v.sku === adjustData.variantSku)?.color || ""}
                    (SKU: {adjustData.variantSku})
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Stock</label>
                <p className="text-2xl font-bold">
                  {adjustData.variantSku 
                    ? selectedProduct.variants?.find(v => v.sku === adjustData.variantSku)?.stock || 0
                    : selectedProduct.stock}
                </p>
              </div>

              <div>
                <label htmlFor="quantityChange" className="block text-sm font-medium text-gray-700 mb-1">Quantity Change <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  id="quantityChange"
                  value={adjustData.quantityChange}
                  onChange={(e) => setAdjustData({...adjustData, quantityChange: e.target.value})}
                  required
                  min="-999"
                  max="999"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#B76E79] focus:border-transparent"
                  placeholder="e.g., +10 to add, -5 to remove"
                />
                <p className="text-xs text-gray-500 mt-1">Positive to add stock, negative to remove</p>
              </div>

              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">Adjustment Type</label>
                <select
                  id="type"
                  value={adjustData.type}
                  onChange={(e) => setAdjustData({...adjustData, type: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#B76E79] focus:border-transparent"
                >
                  <option value="adjustment">Manual Adjustment</option>
                  <option value="restock">Restock</option>
                  <option value="sale">Sale</option>
                  <option value="return">Return</option>
                  <option value="damage">Damage</option>
                  <option value="transfer">Transfer</option>
                </select>
              </div>

              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-1">Reason / Notes</label>
                <textarea
                  id="reason"
                  value={adjustData.reason}
                  onChange={(e) => setAdjustData({...adjustData, reason: e.target.value})}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#B76E79] focus:border-transparent"
                  placeholder="Optional: reason for adjustment"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAdjustModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjustLoading || !adjustData.quantityChange}
                  className="flex-1 px-4 py-2 bg-[#B76E79] text-white rounded-lg hover:shadow-lg transition disabled:opacity-50"
                >
                  {adjustLoading ? "Saving..." : "Save Adjustment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inventory Logs Modal */}
      {showLogsModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Inventory History - {selectedProduct.name}</h2>
              <button
                onClick={() => setShowLogsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle size={24} />
              </button>
            </div>
            <div className="p-6">
              {logsLoading ? (
                <div className="text-center py-8">
                  <RefreshCw className="animate-spin text-[#B76E79] mx-auto mb-2" size={24} />
                  <p className="text-gray-500">Loading history...</p>
                </div>
              ) : logs.length === 0 ? (
                <div className="text-center py-8">
                  <History className="text-gray-300 mx-auto mb-2" size={48} />
                  <p className="text-gray-500">No inventory history found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                        <th className="px-4 py-2 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Change</th>
                        <th className="px-4 py-2 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Prev Stock</th>
                        <th className="px-4 py-2 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">New Stock</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Reason</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">By</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {logs.map((log) => (
                        <tr key={log._id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-700">
                            {new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString()}
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 capitalize">{log.type}</span>
                          </td>
                          <td className="px-4 py-3 text-center font-mono font-medium">
                            {log.quantityChange > 0 ? (
                              <span className="text-green-600">+{log.quantityChange}</span>
                            ) : (
                              <span className="text-red-600">{log.quantityChange}</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700">{log.previousStock}</td>
                          <td className="px-4 py-3 text-center text-sm font-medium text-gray-900">{log.newStock}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{log.reason || "-"}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {log.performedBy?.name || log.performedBy?.email || "Unknown"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagement;