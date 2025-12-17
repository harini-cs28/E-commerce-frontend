import { Link } from "react-router";
import { useEffect, useState } from "react";

const banners = [
  {
    title: "DENIM JACKETS",
    subtitle: "NEW SEASON. NEW DRIP.",
    description: "Premium denim styles starting from just ₹1499",
    image:
      "https://images.pexels.com/photos/9789623/pexels-photo-9789623.jpeg",
    button: "Shop Denim",
  },
  {
    title: "SKINCARE ESSENTIALS",
    subtitle: "GLOW THAT SPEAKS ✨",
    description: "Glow kits, face creams & skincare favorites at 30% OFF",
    image:
      "https://www.shankara.in/cdn/shop/articles/13_Skincare_Tips_for_Dry_Skin___From_Cleansing_to_Moisturizing.jpg",
    button: "Shop Skincare",
  },
  {
    title: "SNEAKERS COLLECTION",
    subtitle: "STEP INTO THE HYPE 👟",
    description: "Fresh sneaker drops starting from just ₹999",
    image:
      "https://wrogn.com/cdn/shop/files/Category_Desktop_Banner.jpg",
    button: "Shop Sneakers",
  },
];

const Banner = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative h-[450px] md:h-[520px] overflow-hidden w-full">
      {banners.map((banner, i) => (
        <div
          key={i}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
          style={{
            backgroundImage: `url(${banner.image})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* DARK OVERLAY */}
          <div className="absolute inset-0 bg-black/60"></div>

          {/* LEFT CONTENT */}
          <div className="relative z-10 h-full flex items-center">
            <div className="px-10 md:px-20 max-w-xl text-white">

              {/* SUBTITLE (ROSE GOLD) */}
              <p className="uppercase tracking-[0.3em] text-sm font-semibold text-[#B76E79] mb-3">
                {banner.subtitle}
              </p>

              {/* TITLE */}
              <h1 className="text-5xl md:text-6xl font-extrabold mb-4">
                {banner.title}
              </h1>

              {/* DESCRIPTION */}
              <p className="text-lg text-white/90 mb-7">
                {banner.description}
              </p>

              {/* CTA BUTTON */}
              <Link
                to="/products"
                className="inline-block bg-black text-white px-8 py-3 rounded-full font-semibold shadow-lg hover:bg-[#B76E79] hover:text-black transition"
              >
                {banner.button}
              </Link>
            </div>
          </div>
        </div>
      ))}

      {/* DOTS */}
      <div className="absolute bottom-6 w-full flex justify-center gap-2 z-20">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`h-2 w-2 rounded-full transition ${
              i === index ? "bg-white" : "bg-white/50"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default Banner;
