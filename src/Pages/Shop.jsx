import { useEffect, useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import API from "../api/axios";
import ProductCard from "../Components/ProductCard";
import SEO from "../Components/SEO";
import { FaSearch, FaArrowRight, FaTimes, FaFilter, FaSortAmountDown } from "react-icons/fa";
import { trackSearchNoResults } from "../utils/analytics";

import { FALLBACK_PRODUCTS } from "../data/fallbackData";
import { isSameCatalogProduct } from "../utils/productStandardizer";

const ITEMS_PER_PAGE = 15;

const SHOP_CATEGORIES = [
  {
    name: "God Statues",
    slug: "god-statues",
    icon: "🕉️",
    image: "/images/green-jade-stone-ganesha-with-arch.webp",
    tagline: "Vedic murtis in Jade, Sphatik & Quartz",
    href: "/god-statues",
  },
  {
    name: "Luxurious Idols & Decor",
    slug: "luxurious-idols-decor",
    icon: "👑",
    image: "/images/silver-natural-rose-quartz-stone-shrinath-ji.webp",
    tagline: "Grand idols with 925 Silver & 24K Gold work",
    href: "/luxurious-idols-decor",
  },
  {
    name: "Shivling",
    slug: "shivling",
    icon: "🔱",
    image: "/images/natural-sphatik-shivling.webp",
    tagline: "Natural stone & pure quartz Shivlings",
    href: "/shivling",
  },
  {
    name: "Shree Yantra",
    slug: "shree-yantra",
    icon: "✨",
    image: "/images/crystal-shree-yantra.webp",
    tagline: "3D Meru Sri Chakra Yantras",
    href: "/shree-yantra",
  },
  {
    name: "Crystal Statues",
    slug: "crystal-statues",
    icon: "🕊️",
    image: "/images/natural-rose-quartz-pair-of-swan.webp",
    tagline: "Healing animals, angels & spiritual diyas",
    href: "/crystal-statues",
  },
];

const matchesCategory = (product, selectedSlug) => {
  if (!selectedSlug || selectedSlug === "all") return true;
  const prodCat =
    typeof product.categoryId === "object"
      ? product.categoryId?.slug || product.categoryId?._id || ""
      : product.categoryId || "";
  const cleanProdCat = String(prodCat).toLowerCase().trim();
  const target = selectedSlug.toLowerCase().trim();

  if (cleanProdCat === target) return true;
  if (
    target === "crystal-statues" &&
    (cleanProdCat === "angel" || cleanProdCat === "diya")
  )
    return true;
  if (
    target === "luxurious-idols-decor" &&
    (cleanProdCat === "luxurious-idols-&-decor" ||
      cleanProdCat === "luxurious-idols-decor")
  )
    return true;

  const catName = (
    product.categoryName ||
    product.categoryId?.name ||
    ""
  ).toLowerCase();
  if (target === "god-statues" && catName.includes("god")) return true;
  if (
    target === "shivling" &&
    (catName.includes("shivling") ||
      product.name?.toLowerCase().includes("shivling"))
  )
    return true;
  if (
    target === "shree-yantra" &&
    (catName.includes("yantra") || product.name?.toLowerCase().includes("yantra"))
  )
    return true;
  if (target === "luxurious-idols-decor" && catName.includes("luxur"))
    return true;
  if (
    target === "crystal-statues" &&
    (catName.includes("crystal") ||
      catName.includes("statue") ||
      catName.includes("angel") ||
      catName.includes("diya"))
  )
    return true;
  return false;
};

const Shop = () => {
  const [allProducts, setAllProducts] = useState(() => FALLBACK_PRODUCTS);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "all"
  );
  const [sortBy, setSortBy] = useState("latest");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await API.get("/products", { skipCache: true });
      const dbList = res.data?.products || res.data || [];
      const missingFallbacks = FALLBACK_PRODUCTS.filter(
        (fb) => !dbList.some((p) => isSameCatalogProduct(p, fb))
      );
      // Prepend missing fallbacks in chronological latest order so new arrivals appear at the top on Page 1
      const mergedList = [...missingFallbacks, ...dbList];
      setAllProducts(mergedList.length > 0 ? mergedList : FALLBACK_PRODUCTS);
    } catch (error) {
      console.warn("Shop API fetch error, fallback active:", error);
      setAllProducts(FALLBACK_PRODUCTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Sync category from URL if changed from outside
  useEffect(() => {
    const catFromUrl = searchParams.get("category") || "all";
    setSelectedCategory(catFromUrl);
  }, [searchParams]);

  const handleSelectCategory = (catSlug) => {
    const nextCat = catSlug === selectedCategory && catSlug !== "all" ? "all" : catSlug;
    setSelectedCategory(nextCat);
    setPage(1);

    const newParams = new URLSearchParams(searchParams);
    if (nextCat === "all") {
      newParams.delete("category");
    } else {
      newParams.set("category", nextCat);
    }
    setSearchParams(newParams);
  };

  const getCategoryCount = (slug) => {
    if (slug === "all") return allProducts.length;
    return allProducts.filter((p) => matchesCategory(p, slug)).length;
  };

  const filteredProducts = useMemo(() => {
    let list = allProducts.filter((product) => {
      const catOk = matchesCategory(product, selectedCategory);
      if (!catOk) return false;

      const q = search.toLowerCase().trim();
      if (!q) return true;
      const nameMatch = product.name?.toLowerCase().includes(q);
      const catMatch = product.categoryId?.name?.toLowerCase().includes(q);
      const descMatch = product.detail?.toLowerCase().includes(q);
      return nameMatch || catMatch || descMatch;
    });

    if (sortBy === "price-low") {
      list = [...list].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    } else if (sortBy === "price-high") {
      list = [...list].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    } else if (sortBy === "name") {
      list = [...list].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }
    // 'latest' retains the newest-first chronological order

    return list;
  }, [allProducts, selectedCategory, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const displayedProducts = filteredProducts.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  useEffect(() => {
    if (search && filteredProducts.length === 0 && !loading) {
      trackSearchNoResults(search);
    }
  }, [search, filteredProducts.length, loading]);

  const activeCategoryObj = SHOP_CATEGORIES.find((c) => c.slug === selectedCategory);

  const seo = (
    <SEO
      title="Shop Gemstone Statues & Crystal Handicrafts | Crystal Jaipuria"
      description="Shop handcrafted gemstone statues, crystal carvings, Shivlings, Shree Yantra, Diyas and spiritual decor from Crystal Jaipuria, Jaipur, India."
      canonical="https://www.crystaljaipuria.com/shop"
      ogTitle="Shop Gemstone Statues & Crystal Handicrafts | Crystal Jaipuria"
      ogDescription="Explore handcrafted gemstone statues, crystal carvings, Shivlings, Shree Yantra, Diyas and spiritual decor from Crystal Jaipuria in Jaipur, India."
      twitterTitle="Shop Gemstone Statues & Crystal Handicrafts | Crystal Jaipuria"
      twitterDescription="Explore handcrafted gemstone statues, crystal carvings, Shivlings, Shree Yantra, Diyas and spiritual decor from Crystal Jaipuria in Jaipur, India."
      image="https://www.crystaljaipuria.com/logo.png"
      type="website"
    />
  );

  return (
    <>
      {seo}
      <div className="min-h-screen bg-[#FAF9F6] py-5 sm:py-10">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-8">
          {/* HEADER & SEARCH BAR & SORT */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 sm:mb-8">
            <div>
              <h1 className="text-xl sm:text-3xl lg:text-4xl font-bold text-gray-850">
                Shop All Products
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Showing {filteredProducts.length} of {allProducts.length} certified gemstone statues, Shivlings &amp; crystal carvings
              </p>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              {/* SEARCH BAR */}
              <div className="flex-1 sm:w-[260px] lg:w-[320px] relative">
                <input
                  type="text"
                  placeholder="Search Ruby, Jade, Shivling, Ganesha..."
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  className="w-full px-4 py-3 pr-11 rounded-xl border border-stone-300 bg-white shadow-xs outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-xs sm:text-sm transition-all"
                />
                <FaSearch className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
              </div>

              {/* COMPACT SORT ICON BUTTON */}
              <div
                className="relative shrink-0 w-11 h-11 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 shadow-xs flex items-center justify-center text-stone-700 transition-all cursor-pointer"
                title={`Sort: ${
                  sortBy === "latest"
                    ? "Latest Arrivals"
                    : sortBy === "price-low"
                    ? "Price: Low to High"
                    : sortBy === "price-high"
                    ? "Price: High to Low"
                    : "Name: A to Z"
                }`}
              >
                <FaSortAmountDown className={`text-base pointer-events-none ${sortBy !== "latest" ? "text-amber-700" : "text-stone-600"}`} />
                {sortBy !== "latest" && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-600 pointer-events-none" />
                )}
                <label htmlFor="shop-sort-select" className="sr-only">
                  Sort products
                </label>
                <select
                  id="shop-sort-select"
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                >
                  <option value="latest">Latest Arrivals (Newest First)</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Product Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* CATEGORY FILTER CHIPS BAR */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
            <button
              type="button"
              onClick={() => handleSelectCategory("all")}
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === "all"
                  ? "bg-stone-900 text-white shadow-xs"
                  : "bg-white text-stone-700 border border-stone-200 hover:border-stone-300 hover:bg-stone-50"
              }`}
            >
              <span>All Products</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${selectedCategory === "all" ? "bg-stone-700 text-white" : "bg-stone-100 text-stone-600"}`}>
                {allProducts.length}
              </span>
            </button>

            {SHOP_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.slug;
              const count = getCategoryCount(cat.slug);

              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleSelectCategory(cat.slug)}
                  className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-amber-700 text-white shadow-xs"
                      : "bg-white text-stone-700 border border-stone-200 hover:border-amber-300 hover:bg-stone-50"
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${isSelected ? "bg-amber-800 text-white" : "bg-stone-100 text-stone-600"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* ACTIVE FILTER NOTICE & DEDICATED PAGE LINK */}
          {activeCategoryObj && (
            <div className="mb-6 p-3.5 sm:p-4 rounded-xl bg-amber-50 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-amber-950 font-medium">
                <FaFilter className="text-amber-600 shrink-0" />
                <span>
                  Filtering by <strong>{activeCategoryObj.name}</strong> ({filteredProducts.length} items found)
                </span>
              </div>
              <Link
                to={activeCategoryObj.href}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 hover:text-amber-950 underline underline-offset-2"
              >
                <span>View Dedicated {activeCategoryObj.name} Collection Page</span>
                <FaArrowRight className="text-[10px]" />
              </Link>
            </div>
          )}

          {/* PRODUCTS GRID */}
          {displayedProducts.length === 0 && !loading ? (
            <div className="text-center py-20 text-gray-500 text-lg bg-white rounded-2xl border border-stone-200 p-8">
              <p className="text-stone-700 font-bold mb-2">No Products Found</p>
              <p className="text-stone-500 text-sm mb-4">
                No items match &ldquo;{search}&rdquo; in {selectedCategory === "all" ? "the catalog" : activeCategoryObj?.name || "this category"}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("all");
                  setSearchParams({});
                }}
                className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Reset Filters &amp; View All
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-6">
              {displayedProducts.map((product) => (
                <ProductCard key={product._id || product.slug} product={product} />
              ))}
            </div>
          )}

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center flex-wrap gap-2 mt-12">
              <button
                disabled={page === 1}
                onClick={() => {
                  setPage(page - 1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="px-3 sm:px-4 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 disabled:opacity-40 text-sm font-semibold cursor-pointer transition-colors shadow-2xs"
              >
                Prev
              </button>

              {Array.from({ length: totalPages }, (_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setPage(index + 1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`px-3 sm:px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition-colors shadow-2xs ${
                    page === index + 1
                      ? "bg-amber-700 text-white border border-amber-700 shadow-xs"
                      : "bg-white hover:bg-stone-50 border border-stone-200 text-stone-700"
                  }`}
                >
                  {index + 1}
                </button>
              ))}

              <button
                disabled={page === totalPages}
                onClick={() => {
                  setPage(page + 1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="px-3 sm:px-4 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 disabled:opacity-40 text-sm font-semibold cursor-pointer transition-colors shadow-2xs"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Shop;
