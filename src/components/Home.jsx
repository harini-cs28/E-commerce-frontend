import React, { useRef, useState, useEffect } from "react";
import Banner from "./Banner";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";

const trendingItems = [
  {
    id: 1,
    title: "Anarkali Elegance",
    tag: "TRENDING",
    image:
      "https://subhvastra.in/cdn/shop/files/mihika-blue-georgette-flared-anarkali-suit-set_7_2048x.jpg?v=1734161853",
  },
  {
    id: 2,
    title: "Athleisure Footwear",
    tag: "JUST DROPPED",
    image: "https://redtape.com/cdn/shop/files/RLO2184A_1.jpg?v=1756809906",
  },
  {
    id: 3,
    title: "Hyaluronic Acid Moisturizer",
    tag: "TRENDING",
    image:
      "https://myhinine.com/cdn/shop/files/slide_1_2532ea37-9f96-4e66-813f-a0d10c81a4de.jpg?v=1723812416",
  },
  {
    id: 4,
    title: "Bomber Jackets",
    tag: "NEW ARRIVAL",
    image:
      "https://images-cdn.ubuy.ae/655fe02f9cefd124dd34f5fb-tacvasen-men-39-s-jackets-bomber-jacket.jpg",
  },
  {
    id: 5,
    title: "Ankle Boots",
    tag: "TRENDING",
    image:
      "https://www.voganow.com/cdn/shop/files/VNLFB-792-SUD-01-ZP-SL_1.jpg?v=1754552923",
  },
  {
    id: 6,
    title: "Premium Deodorant Spray",
    tag: "NEW ARRIVAL",
    image:
      "https://images-cdn.ubuy.co.in/6686dd5b67f77a7f447720c2-axe-fine-fragrance-collection-premium.jpg",
  },
];
const bestSellers = [
  {
    id: 1,
    name: "Cotton Kurti Set",
    price: 699,
    image:
      "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcQgil4iJBD5nzRee7WWzKZ2ccqaEjbSsZV9rAEs7dKbp-ib0KK0uXAyLK0bkBLfdzAl50FPjJmheCOg4MwhtvznUapSt8cxHntTAAzDhvhROX7DNfi9ePN7Mg",
  },
  {
    id: 2,
    name: "Oversized Graphic T-Shirt",
    price: 1199,
    image:
      "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcRZn1rfkNA-HUavroYcXBWcq6DwQdcZLMcb-mg-Avau5jyQXpUXVjJTnUKZoFhHLloLltUoMZRwGMv1Z7zYjHGPifIQCq8jVjB3jaqZt3w",
  },
  {
    id: 3,
    name: "Classic White Sneakers",
    price: 899,
    image:
      "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcT8Hlfy3wXv9rLqeqLgZEiG2-WQqUyVF5weA4xkMNH0JRmjHNCNi6brhMGlHB69EQ_xlRuHCnQltOVTJxbWUc5r0OzhxCwAz_x0_KLbOE5R6hrnQSToBFaTew",
  },
  {
    id: 4,
    name: "Comfort Walking Sandals",
    price: 1599,
    image:
      "https://media.glamourmagazine.co.uk/photos/67e1436983ae9b738f86ef84/3:4/w_748%2Cc_limit/Best%2520Walking%2520Sandals%2520For%2520Women24032025%252018.jpg",
  },
  {
    id: 5,
    name: "Vitamin C Brightening Serum",
    price: 399,
    image:
      "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcQe-a9jOxowJqcn4EDuNW1Ye86db1cufmTXml_xVuIJ5otGh5MO03yRLBCaQUkW1NIGI7VLPhF2qod6p4lpLe6Au5UrdRnZe6EoHNEKf64d8rLurIWpoOIAfg",
  },
  {
    id: 6,
    name: "Matte Hair Styling Clay",
    price: 2156,
    image: "https://m.media-amazon.com/images/I/61WjwakpvIL.jpg",
  },
];
const Home = () => {
  const sliderRef = useRef(null);
  const [wishlist, setWishlist] = useState(() => {
    return JSON.parse(localStorage.getItem("wishlist")) || [];
  });

  const toggleWishlist = (product) => {
    const exists = wishlist.find((item) => item.id === product.id);

    const updated = exists
      ? wishlist.filter((item) => item.id !== product.id)
      : [...wishlist, product];

    setWishlist(updated);
    localStorage.setItem("wishlist", JSON.stringify(updated));
  };
  const scroll = (dir) => {
    sliderRef.current.scrollBy({
      left: dir === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };
  return (
    <div className="space-y-20">
      <Banner />
      <section className="max-w-6xl mx-auto px-6">
        <h2 className="text-2xl font-bold mb-6">Trending Right Now 🔥</h2>

        <div className="relative">
          <button
            onClick={() => scroll("left")}
            className="absolute -left-5 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg p-2 rounded-full"
          >
            <ChevronLeft />
          </button>

          <div
            ref={sliderRef}
            className="flex gap-6 overflow-hidden scroll-smooth"
          >
            {trendingItems.map((item, idx) => (
              <div
                key={item.id}
                className="min-w-[280px] relative rounded-xl overflow-hidden"
              >
                <span className="absolute top-3 left-3 bg-black text-white text-xs px-3 py-1 rounded-full">
                  #{idx + 1}
                </span>

                <span className="absolute top-3 right-3 bg-[#B76E79] text-white text-xs px-3 py-1 rounded-full">
                  {item.tag}
                </span>

                <img
                  src={item.image}
                  alt={item.title}
                  className="h-72 w-full object-cover"
                />

                <div className="absolute inset-0 bg-black/30" />

                <p className="absolute bottom-4 left-4 text-white font-semibold">
                  {item.title}
                </p>
              </div>
            ))}
          </div>

          <button
            onClick={() => scroll("right")}
            className="absolute -right-5 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg p-2 rounded-full"
          >
            <ChevronRight />
          </button>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-bold mb-8">Best Sellers ✨</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {bestSellers.map((p) => (
            <div
              key={p.id}
              className="relative bg-white rounded-xl shadow-md p-4 hover:shadow-xl transition"
            >
              <span className="absolute top-3 left-3 bg-black text-white text-xs px-3 py-1 rounded-full">
                🔥 Best Seller
              </span>
              <button
                onClick={() => toggleWishlist(p)}
                className="absolute top-3 right-3 bg-white p-2 rounded-full shadow hover:scale-110 transition"
              >
                <Heart
                  size={18}
                  className={
                    wishlist.some((item) => item.id === p.id)
                      ? "text-red-500 fill-red-500"
                      : "text-gray-400"
                  }
                />
              </button>

              <div className="h-40 flex items-center justify-center mb-4">
                <img src={p.image} alt={p.name} className="h-full object-contain" />
              </div>

              <p className="font-semibold text-center">{p.name}</p>
              <p className="text-[#B76E79] font-bold text-center mt-1">
                ₹{p.price}
              </p>

              <button className="w-full mt-4 py-2 rounded-lg bg-black text-white hover:bg-[#B76E79] hover:text-black transition">
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
