import React from "react";
import Banner from "./Banner";

const topProducts = [
  {
    id: 1,
    name: "Smart Watch",
    price: "₹2499",
    image:
      "https://rukminim2.flixcart.com/image/832/832/xif0q/smartwatch/n/o/z/-original-imah76jstup5zdww.jpeg?q=70&crop=false",
  },
  {
    id: 2,
    name: "Wireless Headphones",
    price: "₹1999",
    image:
      "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcTbIn8N6yoVVtWRp9KyjBWPm3V7AVJguB86oMe9mAKS_9dz5Xa6cwdYyWF804mRo7AMhSuLZ43V2RlsOPPczS1bvHQQX6ZrkdfD6WwRzOMjAsbKFbNWPgL8kQ",
  },
  {
    id: 3,
    name: "Bluetooth Speaker",
    price: "₹1499",
    image:
      "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcTZ9Ky8CTbrLxRqzVp_YUuBUK8oFBG_DCresvpBs3Ur3a0R7OkyUKOyube0MKmYXsaQL6s0pZF07Sty7O6IJqaDB1GTorC_YZ-muYRXddDN6b8SzGU0VQWQ",
  },
];

const Home = () => {
  return (
    <div className="space-y-16">

      {/* Banner Section */}
      <Banner />

      {/* Category Section */}
      <section className="max-w-6xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">
          Shop by Category
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {["Fashion", "Beauty", "Shoes"].map((cat) => (
            <div
              key={cat}
              className="bg-white rounded-xl shadow-md p-6 text-center hover:shadow-lg transition"
            >
              <h3 className="text-xl font-semibold mb-2">{cat}</h3>
              <p className="text-gray-600 mb-4">
                Explore latest {cat.toLowerCase()} collections
              </p>
              <button className="text-purple-600 font-medium hover:underline">
                View Products →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Top Products */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">
          Top Products
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {topProducts.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-xl shadow-md p-4 text-center hover:shadow-lg transition"
            >
              <div className="h-36 flex items-center justify-center mb-3">
                <img
                  src={p.image}
                  alt={p.name}
                  className="h-full object-contain"
                />
              </div>
              <p className="font-semibold text-gray-800">{p.name}</p>
              <p className="text-purple-600 font-bold mt-1">{p.price}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};

export default Home;
