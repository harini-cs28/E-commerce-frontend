import { Outlet, Link, useNavigate } from "react-router";
import { useEffect, useState, useRef } from "react";

const HomeLayout = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const dropdownRef = useRef();
  const fileInputRef = useRef();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedCart = localStorage.getItem("cart");

    if (storedUser) setUser(JSON.parse(storedUser));
    if (storedCart) setCartCount(JSON.parse(storedCart).length);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    sessionStorage.clear();
    setUser(null);
    navigate("/");
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const updatedUser = { ...user, avatar: reader.result };
      sessionStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">

      {/* Top Banner */}
      <div className="bg-[#B76E79] text-white text-sm text-center py-1">
        🚚 Free Delivery on Orders Above ₹999
      </div>

      {/* Navbar */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <nav className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">

          {/* Logo */}
          <h1
            className="text-2xl font-extrabold tracking-tight cursor-pointer"
            onClick={() => navigate("/")}
          >
            <span className="text-black">Urban</span>
            <span className="text-[#B76E79]">Style</span>
          </h1>

          {/* Search */}
          <input
            type="text"
            placeholder="Search for products, brands and more..."
            className="hidden md:block w-96 px-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#B76E79]"
          />

          {/* Navigation */}
          <div className="flex items-center gap-6 text-black font-medium">

            <Link to="/" className="hover:text-[#B76E79] transition">
              Home
            </Link>

            <Link to="/products" className="hover:text-[#B76E79] transition">
              Products
            </Link>

            {/* Cart with Badge */}
            <Link to="/cart" className="relative hover:text-[#B76E79] transition">
              Cart
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-[#B76E79] text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link to="/orders" className="hover:text-[#B76E79] transition">
              Orders
            </Link>

            {/* Profile */}
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setOpen(!open)}
                  className="flex items-center gap-3 px-4 py-1.5
                  bg-white border border-[#B76E79]/30
                  rounded-full shadow-sm
                  hover:shadow-md hover:scale-105
                  transition duration-300"
                >
                  {/* Avatar */}
                  <div
                    onClick={() => fileInputRef.current.click()}
                    className="w-8 h-8 rounded-full overflow-hidden cursor-pointer"
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt="profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full 
                        bg-gradient-to-br from-[#B76E79] to-[#d9a1aa]
                        flex items-center justify-center text-white font-semibold">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <span className="text-black font-medium">
                    {user.name}
                  </span>

                  {/* Arrow */}
                  <span
                    className={`transition-transform duration-300 ${
                      open ? "rotate-180" : ""
                    }`}
                  >
                    ▼
                  </span>
                </button>

                {/* Hidden file input */}
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  className="hidden"
                />

                {/* Dropdown */}
                <div
                  className={`absolute right-0 mt-3 w-44
                  bg-white rounded-xl shadow-lg
                  border border-gray-200 overflow-hidden
                  transform transition-all duration-300 ${
                    open
                      ? "opacity-100 translate-y-0 scale-100"
                      : "opacity-0 -translate-y-2 scale-95 pointer-events-none"
                  }`}
                >
                  <button
                    onClick={() => {
                      navigate("/profile");
                      setOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 transition"
                  >
                    My Profile
                  </button>

                  <button
                    onClick={() => {
                      navigate("/orders");
                      setOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 transition"
                  >
                    My Orders
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100 transition"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-black text-white px-4 py-1.5 rounded-full hover:bg-[#B76E79] hover:text-black transition"
              >
                Login
              </Link>
            )}

          </div>
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-black text-white text-center py-4 text-sm">
        © {new Date().getFullYear()} UrbanStyle. All rights reserved.
      </footer>
    </div>
  );
};

export default HomeLayout;
