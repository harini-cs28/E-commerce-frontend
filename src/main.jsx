import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter, Routes, Route } from "react-router";
import HomeLayout from "./components/HomeLayout.jsx";
import Products from "./components/Products.jsx";
import Cart from "./components/Cart.jsx";
import Orders from "./components/Orders.jsx";
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx"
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

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Routes>
      <Route element={<HomeLayout />}>
        <Route path="/" element={<App />} />
        <Route path="/products" element={<Products />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/profile" element={<ProtectedRoute> <Profile /> </ProtectedRoute>} />
        <Route path="/add-address" element={<ProtectedRoute> <AddAddress /> </ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute> <Checkout /> </ProtectedRoute>} />
      </Route>
      <Route path="/admin" element={<AdminRoute> <Admin /> </AdminRoute> } />
      <Route path="/admin/dashboard" element={<AdminRoute> <AdminDashboard /> </AdminRoute>} />
      <Route path="/admin/add-product" element={<AdminRoute> <AddProduct /> </AdminRoute>} />
      <Route path="/admin/manage-products" element={<AdminRoute> <ManageProduct /> </AdminRoute>} />
      <Route path="/admin/orders" element={<AdminRoute> <AdminOrders /> </AdminRoute>} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

    </Routes>
  </BrowserRouter>
);
