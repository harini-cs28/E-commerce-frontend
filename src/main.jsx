import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter, Routes, Route } from "react-router";
import HomeLayout from "./components/HomeLayout.jsx";
import Products from "./components/Products.jsx";
import Cart from "./components/Cart.jsx";
import Orders from "./components/Orders.jsx";
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx";
import ForgotPassword from "./components/ForgotPassword.jsx";
import ResetPassword from "./components/ResetPassword.jsx";
import Admin from "./components/Admin.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import Profile from "./components/Profile.jsx";
import AddAddress from "./components/AddAddress.jsx";
import Checkout from "./components/Checkout.jsx";
import AdminDashboard from "./components/AdminDashboard.jsx";
import AddProduct from "./components/AddProduct.jsx";
import ManageProduct from "./components/ManageProduct.jsx";
import AdminOrders from "./components/AdminOrders.jsx";
import AdminProfile from "./components/AdminProfile.jsx";
import CategoryManagement from "./components/CategoryManagement.jsx";
import AddCategory from "./components/AddCategory.jsx";
import InventoryManagement from "./components/InventoryManagement.jsx";
import ProductDetails from "./components/ProductDetails.jsx";
import OrderSuccess from "./components/OrderSuccess.jsx";
import OrderTracking from "./components/OrderTracking.jsx";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Routes>
      <Route element={<HomeLayout />}>
        <Route path="/" element={<App />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:slug" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/orders" element={<Orders />} />
      <Route path="/order-success/:orderId" element={<OrderSuccess />} />
      <Route path="/order-tracking/:orderId" element={<OrderTracking />} />
        <Route path="/profile" element={<ProtectedRoute> <Profile /> </ProtectedRoute>} />
        <Route path="/add-address" element={<ProtectedRoute> <AddAddress /> </ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute> <Checkout /> </ProtectedRoute>} />
      </Route>
      <Route path="/admin" element={<AdminRoute> <Admin /> </AdminRoute>} />
      <Route path="/admin/dashboard" element={<AdminRoute> <AdminDashboard /> </AdminRoute>} />
      <Route path="/admin/add-product" element={<AdminRoute> <AddProduct /> </AdminRoute>} />
      <Route path="/admin/manage-products" element={<AdminRoute> <ManageProduct /> </AdminRoute>} />
      <Route path="/admin/orders" element={<AdminRoute> <AdminOrders /> </AdminRoute>} />
      <Route path="/admin/profile" element={<AdminRoute> <AdminProfile /> </AdminRoute>} />
      <Route path="/admin/categories" element={<AdminRoute> <CategoryManagement /> </AdminRoute>} />
      <Route path="/admin/categories/add" element={<AdminRoute> <AddCategory /> </AdminRoute>} />
      <Route path="/admin/categories/edit/:id" element={<AdminRoute> <AddCategory /> </AdminRoute>} />
      <Route path="/admin/inventory" element={<AdminRoute> <InventoryManagement /> </AdminRoute>} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
    </Routes>
  </BrowserRouter>
);