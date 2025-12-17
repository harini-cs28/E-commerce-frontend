import React from "react";
import Banner from "./Banner";

const trendingItems = [
  {
    id: 1,
    title: "Trending Denim",
    image:
      "https://images.unsplash.com/photo-1520975682031-ae44f8c8c8e3?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    title: "Street Sneakers",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    title: "Viral Beauty Picks",
    image:
      "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    title: "Everyday Fashion",
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
  },
];

const bestSellers = [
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
    <div className="space-y-20">

      {/* BANNER */}
      <Banner />

      {/* TRENDING RIGHT NOW */}
      <section className="max-w-6xl mx-auto px-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Trending Right Now 🔥
        </h2>

        <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
          {trendingItems.map((item) => (
            <div
              key={item.id}
              className="min-w-[260px] relative rounded-xl overflow-hidden group cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-72 w-full object-cover group-hover:scale-105 transition duration-500"
              />

              <div className="absolute inset-0 bg-black/30"></div>

              <p className="absolute bottom-4 left-4 text-white font-semibold text-lg">
                {item.title}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">
          Best Sellers ✨
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {bestSellers.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-xl shadow-md p-4 text-center hover:shadow-lg transition"
            >
              <div className="h-40 flex items-center justify-center mb-4">
                <img
                  src={p.image}
                  alt={p.name}
                  className="h-full object-contain"
                />
              </div>

              <p className="font-semibold text-gray-900">
                {p.name}
              </p>

              <p className="text-[#B76E79] font-bold mt-1">
                {p.price}
              </p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};

export default Home;
