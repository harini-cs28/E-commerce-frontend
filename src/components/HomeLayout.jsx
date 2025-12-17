import { Outlet, Link } from "react-router";

const HomeLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white">

      {/* PROMO STRIP */}
      <div className="bg-[#B76E79] text-white text-sm text-center py-1">
        🚚 Free Delivery on Orders Above ₹999
      </div>

      {/* HEADER / NAVBAR */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <nav className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">

          {/* LOGO */}
          <h1 className="text-2xl font-extrabold tracking-tight">
            <span className="text-black">Urban</span>
            <span className="text-[#B76E79]">Style</span>
          </h1>

          {/* SEARCH BAR */}
          <input
            type="text"
            placeholder="Search for products, brands and more..."
            className="hidden md:block w-96 px-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#B76E79]"
          />

          {/* NAV LINKS */}
          <div className="flex items-center gap-6 text-black font-medium">

            <Link to="/" className="hover:text-[#B76E79] transition">
              Home
            </Link>

            <Link to="/products" className="hover:text-[#B76E79] transition">
              Products
            </Link>

            <Link to="/cart" className="relative hover:text-[#B76E79] transition">
              Cart
            </Link>

            <Link to="/orders" className="hover:text-[#B76E79] transition">
              Orders
            </Link>

            {/* CTA BUTTON */}
            <Link
              to="/login"
              className="bg-black text-white px-4 py-1.5 rounded-full hover:bg-[#B76E79] hover:text-black transition"
            >
              Login
            </Link>
          </div>

        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="bg-black text-white text-center py-4 text-sm">
        © {new Date().getFullYear()} UrbanStyle. All rights reserved.
      </footer>

    </div>
  );
};

export default HomeLayout;
