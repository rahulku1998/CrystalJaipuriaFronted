import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import { formatPrice, formatPricePerUnit } from "../utils/price";
import { getProductImageUrl } from "../utils/imageOptimizer";
import { unpackProductMetadata, getVedicVastuForProduct } from "../utils/productMetadata";
import { getStandardizedProduct, getSacredShloka, STANDARDIZED_SPECS, isSameCatalogProduct } from "../utils/productStandardizer";
import { getLegacyProductBySlug, resolveProductSlug } from "../utils/legacyProducts";
import { FALLBACK_PRODUCTS } from "../data/fallbackData";
import { applySmartInterlinking } from "../utils/internalLinker";
import {
  getProductMetaTitle,
  getProductMetaDescription,
  getProductSchema,
  getDefaultProductFaqs,
  SUPER_TITLE_MAPPINGS,
  SUPER_DESCRIPTION_MAPPINGS,
  toAbsoluteUrl,
} from "../utils/seo";
import {
  trackProductView,
  trackWhatsAppClick,
  trackInquirySubmit,
  trackContactClick,
  trackTabSwitch,
  trackProductShare,
  trackQueryModalOpen,
} from "../utils/analytics";
import NotFound from "./NotFound";
import {
  FaWhatsapp,
  FaFacebook,
  FaTwitter,
  FaLinkedin,
  FaLink,
  FaChevronDown,
  FaPhoneAlt,
  FaBolt,
  FaSlidersH,
  FaShieldAlt,
  FaBoxOpen,
  FaUndo,
} from "react-icons/fa";
import SEO from "../Components/SEO";
import BuyNowModal from "../Components/BuyNowModal";
import BrandLoader from "../Components/BrandLoader";
import ProductCard from "../Components/ProductCard";

const ProductDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [showBuyModal, setShowBuyModal] = useState(false);
  const [querySubmitted, setQuerySubmitted] = useState(false);
  const [showQueryForm, setShowQueryForm] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [openSections, setOpenSections] = useState({
    description: false,
    additional: false,
    vedic: false,
    faqs: false,
  });



  const toggleSection = (section) => {
    setOpenSections((prev) => {
      const nextState = !prev[section];
      if (nextState) {
        trackTabSwitch(section, product);
      }
      return {
        ...prev,
        [section]: nextState,
      };
    });
  };

  const [queryForm, setQueryForm] = useState({
    fullName: "",
    whatsappNumber: "",
    email: "",
    country: "",
    quantity: 1,
    weight: "",
    message: "",
  });

  const cleanSlug = useMemo(() => {
    return resolveProductSlug(String(slug || "").trim().toLowerCase().replace(/^\/product\//, "").replace(/\/$/, ""));
  }, [slug]);

  const fallbackProduct = useMemo(() => {
    const leg = getLegacyProductBySlug(cleanSlug);
    if (leg) return getStandardizedProduct(leg);
    const fb = FALLBACK_PRODUCTS.find(
      (p) => p.slug === cleanSlug || p._id === cleanSlug
    );
    return fb ? getStandardizedProduct(fb) : null;
  }, [cleanSlug]);

  const [product, setProduct] = useState(() => fallbackProduct);
  const [loading, setLoading] = useState(() => !fallbackProduct);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const handleQueryChange = (e) => {
    const { name, value } = e.target;
    setQueryForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleQuerySubmit = (e) => {
    e.preventDefault();
    const whatsappNumber = "918306317032";
    const message = `
Hello Crystal Jaipuria, I have a query regarding this product.

*Product:* ${product?.name || "N/A"}
*Full Name:* ${queryForm.fullName}
*WhatsApp Number:* ${queryForm.whatsappNumber}
*Email:* ${queryForm.email}
*Country:* ${queryForm.country}
*Quantity:* ${queryForm.quantity}
*Weight:* ${queryForm.weight || "Not specified"}
*Message:* ${queryForm.message || "N/A"}
*Product Link:* ${window.location.href}
    `.trim();

    trackInquirySubmit(queryForm, product);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
    setQuerySubmitted(true);
    setShowQueryForm(false);
    setQueryForm({
      fullName: "",
      whatsappNumber: "",
      email: "",
      country: "",
      quantity: 1,
      weight: "",
      message: "",
    });
  };

  useEffect(() => {
    if (fallbackProduct) {
      setProduct(fallbackProduct);
      setLoading(false);
    } else {
      setProduct(null);
      setLoading(true);
    }
    setSelectedImageIndex(0);
    if (slug) {
      const curSlug = (slug || "").toLowerCase().trim();
      const readableSlug = slug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
      const immediateTitle =
        SUPER_TITLE_MAPPINGS[curSlug] ||
        `${readableSlug} | Crystal Jaipuria`;
      document.title = immediateTitle;
      fetchProduct();
    }
  }, [slug, cleanSlug]);

  const fetchRelatedProducts = async (prod) => {
    try {
      if (!prod) return;

      // 1. Gather all candidates across entire catalog (API + Fallback data)
      let allCandidates = [];
      try {
        const allRes = await API.get("/products");
        allCandidates = allRes.data?.products || allRes.data || [];
      } catch {
        allCandidates = [];
      }

      const candidateMap = new Map();
      [...allCandidates, ...FALLBACK_PRODUCTS].forEach((item) => {
        const key = item.slug || item._id;
        if (key && !candidateMap.has(key)) {
          candidateMap.set(key, item);
        }
      });

      const currentSlug = (prod.slug || "").toLowerCase().trim();
      const currentId = String(prod._id || "").toLowerCase().trim();
      const candidates = Array.from(candidateMap.values()).filter((p) => {
        const pSlug = (p.slug || "").toLowerCase().trim();
        const pId = String(p._id || "").toLowerCase().trim();
        return pSlug !== currentSlug && pId !== currentId;
      });

      if (candidates.length === 0) return;

      // 2. Strict Subject & Deity Classification Engine
      const getProductArchetype = (item) => {
        const text = `${item?.name || ""} ${item?.slug || ""}`.toLowerCase();
        if (text.includes("shree yantra") || text.includes("sri yantra") || text.includes("meru yantra") || text.includes("yantra")) return "yantra";
        if (text.includes("shivling") || text.includes("lingam") || text.includes("shiva linga") || text.includes("jalhari")) return "shivling";
        if (text.includes("buddha") || text.includes("gautam buddha") || text.includes("laughing buddha")) return "buddha";
        if (text.includes("ganesh") || text.includes("ganpati") || text.includes("vinayaka")) return "ganesha";
        if (text.includes("shrinath") || text.includes("shree nath") || text.includes("nathji")) return "shrinathji";
        if (text.includes("krishna") || text.includes("radha") || text.includes("laddu gopal") || text.includes("kanha")) return "krishna";
        if (text.includes("hanuman") || text.includes("bajrang") || text.includes("anjaneya") || text.includes("maruti")) return "hanuman";
        if (text.includes("shiva") || text.includes("shiv ") || text.includes("mahadev") || text.includes("bholenath") || text.includes("nataraja") || text.includes("adiyogi")) return "shiva";
        if (text.includes("durga") || text.includes("kali") || text.includes("tara") || text.includes("devi") || text.includes("shakti")) return "devi";
        if (text.includes("lakshmi") || text.includes("laxmi") || text.includes("vaibhav")) return "lakshmi";
        if (text.includes("saraswati") || text.includes("veena vadini")) return "saraswati";
        if (text.includes("mahaveer") || text.includes("mahavir") || text.includes("parshvanath") || text.includes("tirthankar") || text.includes("jain")) return "jain";
        if (text.includes("ram darbar") || text.includes("shree ram") || text.includes("lord ram")) return "ram";
        if (text.includes("horse") || text.includes("horses") || text.includes("ashwa")) return "horses";
        if (text.includes("elephant") || text.includes("hathi") || text.includes("gaja")) return "elephant";
        if (text.includes("swan") || text.includes("swans") || text.includes("hans")) return "swan";
        if (text.includes("shankh") || text.includes("conch")) return "shankh";
        if (text.includes("diya") || text.includes("deepak") || text.includes("lamp")) return "diya";
        if (text.includes("angel")) return "angel";
        if (text.includes("tea set") || text.includes("teapot") || text.includes("cup")) return "tea-set";
        return "other";
      };

      // 3. Comprehensive Gemstone Materials
      const MATERIALS = [
        "ruby kyanite", "ruby zoisite", "lapis lazuli", "rose quartz", "clear quartz",
        "smokey quartz", "crystal quartz", "green aventurine", "dark green aventurine",
        "green jade", "australian jade", "black obsidian", "black agate", "black tourmaline",
        "tiger eye", "sunstone", "sodalite", "labradorite", "lepidolite", "howlite",
        "amethyst", "sphatik", "pyrite", "ruby", "jade", "opal", "agate", "jasper",
        "unakite", "cats eye", "gomedh", "sapphire", "corundum", "selenite"
      ];

      const currentArchetype = getProductArchetype(prod);
      const currentText = `${prod.name || ""} ${prod.slug || ""}`.toLowerCase();
      const currentMaterials = MATERIALS.filter((m) => currentText.includes(m));
      const curCatId = prod.categoryId?._id || prod.categoryId?.slug || prod.categoryId;
      const curSubId = prod.subCategoryId?._id || prod.subCategoryId?.slug || prod.subCategoryId;

      const scored = candidates.map((item) => {
        const itemArchetype = getProductArchetype(item);
        const itemText = `${item.name || ""} ${item.slug || ""}`.toLowerCase();
        let score = 0;

        // 1. Same Subject / Deity (Supreme Priority: 10,000 points ensures same product type ALWAYS wins)
        if (currentArchetype !== "other" && itemArchetype === currentArchetype) {
          score += 10000;
        } else if ((currentArchetype === "shrinathji" && itemArchetype === "krishna") || (currentArchetype === "krishna" && itemArchetype === "shrinathji")) {
          score += 8000;
        }

        // 2. Material match (70 points for multi-word exact match, 50 points for base mineral)
        for (const mat of currentMaterials) {
          if (itemText.includes(mat)) {
            score += (mat.includes(" ") ? 70 : 50);
            break;
          }
        }

        // 3. Subcategory match (+30 points)
        const itemSubId = item.subCategoryId?._id || item.subCategoryId?.slug || item.subCategoryId;
        if (itemSubId && curSubId && String(itemSubId) === String(curSubId)) {
          score += 30;
        }

        // 4. Category match (+20 points)
        const itemCatId = item.categoryId?._id || item.categoryId?.slug || item.categoryId;
        if (itemCatId && curCatId && (itemCatId === curCatId || String(itemCatId) === String(curCatId))) {
          score += 20;
        }

        return { item: getStandardizedProduct(item), score };
      });

      scored.sort((a, b) => b.score - a.score);
      const topRelated = scored.slice(0, 5).map((s) => s.item);

      setRelatedProducts(topRelated);
    } catch (err) {
      console.log("Error fetching related products:", err);
    }
  };

  const fetchProduct = async () => {
    try {
      const rawSlug = String(slug || "").trim().toLowerCase().replace(/^\/product\//, "").replace(/\/$/, "");
      const cleanSlug = resolveProductSlug(rawSlug);
      if (rawSlug !== cleanSlug) {
        navigate(`/product/${cleanSlug}`, { replace: true });
        return;
      }
      if (!fallbackProduct && !product) {
        setLoading(true);
      }

      let data = null;

      // 1. Try DB fetch by slug
      try {
        const res = await API.get(`/products/slug/${cleanSlug}`, { skipCache: true });
        const resData = res.data?.product || (res.data?.name ? res.data : null);
        if (resData && (resData.name || resData._id)) {
          data = resData;
        }
      } catch {
        data = null;
      }

      // 2. Try DB fetch by ID if slug is MongoDB ID
      if (!data) {
        try {
          const idRes = /^[a-f0-9]{24}$/i.test(cleanSlug) ? await API.get(`/products/${cleanSlug}`) : null;
          const idData = idRes?.data?.product || (idRes?.data?.name ? idRes.data : null);
          if (idData && (idData.name || idData._id)) {
            data = idData;
          }
        } catch {
          data = null;
        }
      }

      // 3. Fallback to full products catalog search
      if (!data) {
        try {
          const allRes = await API.get("/products", { skipCache: true });
          const allProds = allRes.data?.products || allRes.data || [];
          const found = allProds.find(
            (p) =>
              (p.slug && p.slug.toLowerCase() === cleanSlug) ||
              p._id === cleanSlug ||
              (p.name && p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") === cleanSlug) ||
              (fallbackProduct && isSameCatalogProduct(p, fallbackProduct))
          );
          if (found) {
            data = found;
          }
        } catch {
          // ignore
        }
      }

      // 4. Fallback to legacy products registry (with auto-sync to live DB product if already published)
      if (!data) {
        const leg = getLegacyProductBySlug(cleanSlug);
        if (leg) {
          try {
            const allRes = await API.get("/products", { skipCache: true });
            const allProds = allRes.data?.products || allRes.data || [];
            const norm = (s) => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
            const liveMatch = allProds.find((p) => norm(p.name) === norm(leg.name));
            data = liveMatch || leg;
          } catch {
            data = leg;
          }
        }
      }

      // 5. Fallback to offline catalog (FALLBACK_PRODUCTS)
      if (!data) {
        const norm = (s) => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        const cleanNorm = norm(cleanSlug);
        const fbMatch = FALLBACK_PRODUCTS.find(
          (p) =>
            p.slug === cleanSlug ||
            p._id === cleanSlug ||
            norm(p.slug) === cleanNorm ||
            norm(p.name) === cleanNorm
        );
        if (fbMatch) {
          data = fbMatch;
        }
      }

      if (data) {
        const spec = STANDARDIZED_SPECS[cleanSlug] || STANDARDIZED_SPECS[data.slug];
        if (spec) {
          if (spec.price) data.price = spec.price;
          if (spec.weight) data.weight = spec.weight;
          if (spec.size) data.size = spec.size;
          if (spec.pricePerUnit) data.pricePerUnit = spec.pricePerUnit;
        } else {
          const norm = (s) => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
          const cleanNorm = norm(cleanSlug);
          const fbMatch = FALLBACK_PRODUCTS.find(
            (p) =>
              p.slug === cleanSlug ||
              p._id === cleanSlug ||
              norm(p.slug) === cleanNorm ||
              norm(p.name) === cleanNorm
          );
          if (fbMatch) {
            if (fbMatch.price) data.price = fbMatch.price;
            if (fbMatch.weight) data.weight = fbMatch.weight;
            if (fbMatch.size) data.size = fbMatch.size;
            if (fbMatch.pricePerUnit) data.pricePerUnit = fbMatch.pricePerUnit;
          }
        }
        data.pricePerUnit = formatPricePerUnit(data.pricePerUnit, data.price, data.weight);
      }

      // Automatically strip junk query parameters from browser URL
      if (typeof window !== "undefined" && window.location.search) {
        const searchParams = new URLSearchParams(window.location.search);
        const allowedMarketingKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"];
        const hasOnlyMarketing = Array.from(searchParams.keys()).every((k) => allowedMarketingKeys.includes(k));
        if (!hasOnlyMarketing) {
          const cleanPath = `/product/${data?.slug || cleanSlug}`;
          window.history.replaceState(null, "", cleanPath);
        }
      }

      let standardized = null;
      if (data) {
        const norm = (s) => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        const curNorm = norm(data.slug || cleanSlug);
        const fbMatch = FALLBACK_PRODUCTS.find(
          (p) => p.slug === data.slug || p._id === data._id || norm(p.slug) === curNorm
        );
        const unpacked = unpackProductMetadata(data);
        const isJaipurTarget = (data.slug === "crystal-shivling" || data.slug === "natural-sphatik-shivling" || cleanSlug === "crystal-shivling" || cleanSlug === "natural-sphatik-shivling");
        const mergedData = {
          ...data,
          detail: (isJaipurTarget && fbMatch?.detail) ? fbMatch.detail : ((fbMatch?.detail && fbMatch.detail.length > (data.detail || "").length) ? fbMatch.detail : (data.detail || fbMatch?.detail)),
          description: (isJaipurTarget && fbMatch?.description) ? fbMatch.description : ((fbMatch?.description && fbMatch.description.length > (data.description || "").length) ? fbMatch.description : (data.description || fbMatch?.description)),
          faqs: (isJaipurTarget && fbMatch?.faqs) ? fbMatch.faqs : ((fbMatch?.faqs && fbMatch.faqs.length > (data.faqs?.length || 0)) ? fbMatch.faqs : ((unpacked.faqs && unpacked.faqs.length > 0) ? unpacked.faqs : data.faqs)),
          metaTitle: unpacked.metaTitle || data.metaTitle,
          metaDescription: unpacked.metaDescription || data.metaDescription,
          additionalInfo: (isJaipurTarget && fbMatch?.additionalInfo) ? fbMatch.additionalInfo : (unpacked.cleanAdditionalInfo || data.additionalInfo || fbMatch?.additionalInfo),
        };
        standardized = getStandardizedProduct(mergedData);
      }

      setProduct(standardized || null);

      if (standardized) {
        trackProductView(standardized);
        fetchRelatedProducts(standardized);

        setSelectedImageIndex(0);
      }
    } catch (err) {
      console.error("Error in fetchProduct:", err);
      const cleanSlug = String(slug || "").trim().toLowerCase().replace(/^\/product\//, "").replace(/\/$/, "");
      const fbMatch = FALLBACK_PRODUCTS.find(
        (p) => p.slug === cleanSlug || p._id === cleanSlug || (p.slug && p.slug.toLowerCase().includes(cleanSlug))
      );
      if (fbMatch) {
        const std = getStandardizedProduct(fbMatch);
        setProduct(std);
        setSelectedImageIndex(0);
        trackProductView(std);
        fetchRelatedProducts(std);
      } else {
        const legacyFallback = getLegacyProductBySlug(cleanSlug);
        if (legacyFallback) {
          const std = getStandardizedProduct(legacyFallback);
          setProduct(std);
          setSelectedImageIndex(0);
        } else {
          setProduct(null);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/product/${product?.slug || slug}` : "";
  const shareText = `Check out this amazing product: ${product?.name || ""}`;
  const whatsappShare = `https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`;
  const facebookShare = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const twitterShare = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
  const linkedinShare = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;

  const copyLink = async () => {
    trackProductShare("copy_link", product);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    }
  };

  if (loading && !product) {
    const curSlug = (slug || "").toLowerCase().trim();
    const readableSlug = (slug || "")
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
    const loadingTitle =
      SUPER_TITLE_MAPPINGS[curSlug] ||
      `${readableSlug} | Crystal Jaipuria`;
    return (
      <>
        <SEO title={loadingTitle} />
        <BrandLoader message="Loading authentic gemstone idol..." minHeight="65vh" />
      </>
    );
  }

  if (!product) {
    return <NotFound />;
  }

  const unpackedMetadata = unpackProductMetadata(product);
  const displayH1 = product.heading || product.h1 || unpackedMetadata.heading || product.name;
  const canonicalUrl = `https://www.crystaljaipuria.com/product/${product.slug || slug}`;
  const curSlug = (product.slug || slug || "").toLowerCase().trim();
  const metaTitle = SUPER_TITLE_MAPPINGS[curSlug] || product.metaTitle || unpackedMetadata.metaTitle || getProductMetaTitle(displayH1 || product.name, product.slug || slug);
  const metaDescription = SUPER_DESCRIPTION_MAPPINGS[curSlug] || product.metaDescription || unpackedMetadata.metaDescription || getProductMetaDescription(product);
  const schema = getProductSchema(product, canonicalUrl);
  const whatsappMessage = `Hi Crystal Jaipuria, I am interested in buying "${product.name}". Please share more details on this Number .`;
  const whatsappLink = `https://wa.me/918306317032?text=${encodeURIComponent(whatsappMessage)}`;

  // Parse FAQs with authentic gemstone fallback
  let productFaqs = [];
  if (product?.faqs) {
    try {
      productFaqs = typeof product.faqs === "string" ? JSON.parse(product.faqs) : product.faqs;
    } catch {
      productFaqs = [];
    }
  }
  if (!Array.isArray(productFaqs)) productFaqs = [];
  productFaqs = productFaqs.filter((f) => f && (f.question || f.answer));
  if (productFaqs.length === 0 && unpackedMetadata?.faqs?.length > 0) {
    productFaqs = unpackedMetadata.faqs;
  }
  if (productFaqs.length === 0 && product?.name) {
    productFaqs = getDefaultProductFaqs(product.name);
  }
  const hasFaqs = productFaqs.length > 0;
  const isPendingProduct = Boolean(product._id?.startsWith?.('legacy_') || product.isPending);
  const sacredShloka = getSacredShloka(product?.slug || product?.name);
  const vedicVastu = getVedicVastuForProduct(product);

  const processedDescription = useMemo(() => {
    const raw = product?.description || (product?.detail ? `<p>${product.detail}</p>` : "") || "";
    if (!raw) return "No description available.";
    return applySmartInterlinking(raw, {
      currentUrl: `/product/${product?.slug || slug}`,
      maxTotalLinks: 2,
      linkClass: "text-amber-800 font-semibold hover:text-amber-950 underline underline-offset-2 transition-colors",
    });
  }, [product, slug]);

  return (
    <>
      <SEO
        title={metaTitle}
        description={metaDescription}
        canonical={canonicalUrl}
        image={toAbsoluteUrl(getProductImageUrl(product, 0))}
        type="product"
        schema={schema}
        robots={isPendingProduct ? "noindex, nofollow" : "index, follow"}
      />

    <div className="min-h-screen bg-white">
      {/* SECTION 1: HERO PRODUCT SHOWCASE (PURE CRISP WHITE) */}
      <div className="bg-white pt-3 pb-10 sm:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Top Breadcrumb & Back Bar */}
          <div className="mb-6 flex items-center justify-between flex-wrap gap-2 text-xs sm:text-sm text-slate-500 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link to="/" className="hover:text-amber-600 transition">Home</Link>
              <span className="text-slate-300">/</span>
              <Link to="/shop" className="hover:text-amber-600 transition">Shop</Link>
              {product?.categoryId?.name && (
                <>
                  <span className="text-slate-300">/</span>
                  <span className="text-slate-700 font-medium">{product.categoryId.name}</span>
                </>
              )}
              <span className="text-slate-300">/</span>
              <span className="text-slate-900 font-semibold truncate max-w-[180px] sm:max-w-[280px]">{product?.name}</span>
            </div>
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1 text-stone-600 font-semibold hover:text-amber-700 hover:underline cursor-pointer text-xs sm:text-sm"
            >
              ← Back
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start">
            {/* LEFT: MAIN IMAGE & THUMBNAILS */}
            <div>
              <div className="w-full aspect-square sm:aspect-[4/3] lg:aspect-square max-h-[520px] bg-[#f8fafc] rounded-3xl border border-slate-200/80 overflow-hidden flex items-center justify-center p-3 shadow-xs">
              {(() => {
                const mainSrc = getProductImageUrl(product, selectedImageIndex);

                return (
                  <img
                    key={`main-img-${selectedImageIndex}`}
                    src={mainSrc}
                    onError={(e) => {
                      const rawFallback = (Array.isArray(product.images) && product.images[selectedImageIndex]?.url) || (product.images?.[selectedImageIndex]);
                      if (rawFallback && typeof rawFallback === "string" && e.target.src !== rawFallback) {
                        e.target.src = rawFallback;
                      } else if (!e.target.src.endsWith("/Gemstone.webp")) {
                        e.target.src = "/Gemstone.webp";
                      }
                    }}
                    alt={
                      selectedImageIndex === 0
                        ? `${product.name} - Natural Hand-Carved Gemstone Idol by Crystal Jaipuria, Jaipur`
                        : `${product.name} - Handcrafted Gemstone Idol Alternate View ${selectedImageIndex + 1} | Crystal Jaipuria`
                    }
                    width="600"
                    height="600"
                    itemProp="image"
                    fetchPriority="high"
                    loading="eager"
                    decoding="async"
                    className="max-h-full max-w-full object-contain rounded-xl"
                  />
                );
              })()}
            </div>

            {/* Thumbnails Row */}
            {Array.isArray(product.images) && product.images.length > 1 && (
              <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
                {product.images.map((img, idx) => {
                  const thumbSrc = getProductImageUrl(product, idx);

                  return (
                    <img
                      key={img.public_id || `thumb-${idx}`}
                      src={thumbSrc}
                      onError={(e) => {
                        const rawFallback = typeof img === 'string' ? img : (img?.url || '');
                        if (rawFallback && e.target.src !== rawFallback) {
                          e.target.src = rawFallback;
                        } else if (!e.target.src.endsWith("/Gemstone.webp")) {
                          e.target.src = "/Gemstone.webp";
                        }
                      }}
                      alt={`${product.name} - Handcrafted Gemstone Idol Alternate Angle View ${idx + 1} | Crystal Jaipuria`}
                      width="80"
                      height="80"
                      loading="lazy"
                      decoding="async"
                      onClick={() => {
                        setSelectedImageIndex(idx);
                        setSelectedImage(thumbSrc);
                      }}
                      className={`w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl border-2 cursor-pointer transition ${
                        selectedImageIndex === idx ? "border-amber-700 ring-2 ring-amber-200 shadow-sm" : "border-gray-200 hover:border-gray-400"
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT: PRODUCT INFO & BUY ACTIONS */}
          <div className="flex flex-col justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight">
                {displayH1}
              </h1>

              {product.price && (
                <div className="mt-3">
                  <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">
                    {formatPrice(product.price)}
                  </span>
                  {(() => {
                    const unitRate = formatPricePerUnit(product.pricePerUnit, product.price, product.weight);
                    return unitRate ? (
                      <p className="text-xs sm:text-sm font-semibold text-stone-500 mt-1">
                        ({unitRate})
                      </p>
                    ) : null;
                  })()}
                </div>
              )}

              {product.detail && (
                <p className="text-gray-600 text-sm sm:text-base leading-relaxed mt-4">
                  {product.detail}
                </p>
              )}

              {/* Specs Badges */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 mt-5 text-sm sm:text-base text-gray-700">
                {product.weight && (
                  <p>
                    <span className="font-semibold text-amber-700">Weight :</span> {product.weight}
                  </p>
                )}
                {product.size && (
                  <p>
                    <span className="font-semibold text-amber-700">Size :</span> {product.size}
                  </p>
                )}
                <p>
                  <span className="font-semibold">Availability :</span>{" "}
                  {product.stock === 0 || product.stock === "0" ? (
                    <span className="text-red-600 font-semibold">Out Of Stock</span>
                  ) : (
                    <span className="text-green-600 font-semibold">In Stock</span>
                  )}
                </p>
              </div>

              {/* ACTION BUTTONS (Clean Unified 2x2 Grid with Equal Sizes & Sharp Rectangular Shapes) */}
              <div className="space-y-3 mt-6">
                {/* ROW 1: PRIMARY ORDERING ACTIONS */}
                <div className="grid grid-cols-2 gap-3">
                  {/* BUTTON 1: BUY NOW */}
                  <button
                    type="button"
                    onClick={() => setShowBuyModal(true)}
                    className="group w-full h-12 sm:h-13.5 flex items-center justify-center gap-2 bg-white hover:bg-slate-900 text-slate-900 hover:text-white border border-slate-300 hover:border-slate-900 px-3 sm:px-4 rounded-sm text-xs sm:text-sm md:text-base font-bold shadow-2xs hover:shadow-md transition-all duration-200 active:scale-98 cursor-pointer"
                  >
                    <FaBolt className="text-amber-500 group-hover:text-amber-400 text-sm sm:text-base shrink-0" />
                    <span>Buy Now</span>
                  </button>

                  {/* BUTTON 2: WHATSAPP ENQUIRY */}
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick("product_details_enquire_button", product)}
                    className="group w-full h-12 sm:h-13.5 flex items-center justify-center gap-2 bg-white hover:bg-emerald-600 text-slate-900 hover:text-white border border-slate-300 hover:border-emerald-600 px-3 sm:px-4 rounded-sm text-xs sm:text-sm md:text-base font-bold shadow-2xs hover:shadow-md transition-all duration-200 active:scale-98"
                  >
                    <FaWhatsapp className="text-[#25D366] group-hover:text-white text-base sm:text-lg shrink-0" />
                    <span>WhatsApp Enquiry</span>
                  </a>
                </div>

                {/* ROW 2: DIRECT CONSULTATION & CUSTOMIZATION */}
                <div className="grid grid-cols-2 gap-3">
                  {/* BUTTON 3: CALL US */}
                  <a
                    href="tel:+918955613237"
                    onClick={() => trackContactClick("phone", "+918955613237")}
                    className="group w-full h-12 sm:h-13.5 flex items-center justify-center gap-2 bg-white hover:bg-slate-900 text-slate-900 hover:text-white border border-slate-300 hover:border-slate-900 px-3 sm:px-4 rounded-sm text-xs sm:text-sm md:text-base font-bold shadow-2xs hover:shadow-md transition-all duration-200 active:scale-98"
                  >
                    <FaPhoneAlt className="text-amber-500 group-hover:text-amber-400 text-xs sm:text-sm shrink-0" />
                    <span>Call Us</span>
                  </a>

                  {/* BUTTON 4: CUSTOM SPECIFICATION & BULK */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowQueryForm(true);
                      trackQueryModalOpen(product);
                    }}
                    className="group w-full h-12 sm:h-13.5 flex items-center justify-center gap-2 bg-white hover:bg-slate-900 text-slate-900 hover:text-white border border-slate-300 hover:border-slate-900 px-3 sm:px-4 rounded-sm text-xs sm:text-sm md:text-base font-bold shadow-2xs hover:shadow-md transition-all duration-200 active:scale-98 cursor-pointer"
                  >
                    <FaSlidersH className="text-amber-500 group-hover:text-amber-400 text-xs sm:text-sm shrink-0" />
                    <span className="hidden sm:inline">Custom Size &amp; Bulk Specs</span>
                    <span className="sm:hidden">Custom / Bulk</span>
                  </button>
                </div>
              </div>

              {/* SHARE PRODUCT ROW */}
              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
                <span className="text-xs sm:text-sm font-bold text-gray-700">Share Product:</span>
                <div className="flex items-center gap-3">
                  <a
                    href={whatsappShare}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackProductShare("whatsapp", product)}
                    className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-600 hover:text-white transition shadow-2xs"
                    title="Share on WhatsApp"
                  >
                    <FaWhatsapp className="text-base" />
                  </a>
                  <a
                    href={facebookShare}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackProductShare("facebook", product)}
                    className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition shadow-2xs"
                    title="Share on Facebook"
                  >
                    <FaFacebook className="text-base" />
                  </a>
                  <a
                    href={twitterShare}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackProductShare("twitter", product)}
                    className="w-8 h-8 rounded-full bg-gray-100 text-gray-800 flex items-center justify-center hover:bg-black hover:text-white transition shadow-2xs"
                    title="Share on X (Twitter)"
                  >
                    <FaTwitter className="text-base" />
                  </a>
                  <a
                    href={linkedinShare}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackProductShare("linkedin", product)}
                    className="w-8 h-8 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center hover:bg-blue-700 hover:text-white transition shadow-2xs"
                    title="Share on LinkedIn"
                  >
                    <FaLinkedin className="text-base" />
                  </a>
                  <button
                    type="button"
                    onClick={copyLink}
                    className="h-8 px-3 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold flex items-center gap-1 hover:bg-gray-200 transition cursor-pointer"
                    title="Copy Link"
                  >
                    <FaLink className="text-xs" />
                    <span>{copied ? "Copied!" : "Copy"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TRUST & AUTHENTICITY ASSURANCE (3-BOX FORMAT) */}
        <div className="mt-10 sm:mt-14 w-full p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/80 shadow-2xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
            {/* Box 1 */}
            <div className="flex items-start gap-3 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <FaShieldAlt className="text-xl sm:text-2xl text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-slate-900 font-bold text-xs sm:text-sm leading-snug">
                  100% Natural Earth-Mined Gemstone
                </h4>
                <p className="text-slate-600 text-[11px] sm:text-xs leading-relaxed mt-1">
                  Handcrafted by hereditary master carvers in Jaipur, Rajasthan. Zero synthetic resin or plastic melts.
                </p>
              </div>
            </div>

            {/* Box 2 */}
            <div className="flex items-start gap-3 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <FaBoxOpen className="text-xl sm:text-2xl text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-slate-900 font-bold text-xs sm:text-sm leading-snug">
                  Sacred Shockproof Packaging
                </h4>
                <p className="text-slate-600 text-[11px] sm:text-xs leading-relaxed mt-1">
                  5-layer shockproof protective packaging for 100% breakage-free delivery across India.
                </p>
              </div>
            </div>

            {/* Box 3 */}
            <div className="flex items-start gap-3 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <FaUndo className="text-xl sm:text-2xl text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-slate-900 font-bold text-xs sm:text-sm leading-snug">
                  7-Day Easy Returns &amp; Replacements
                </h4>
                <p className="text-slate-600 text-[11px] sm:text-xs leading-relaxed mt-1">
                  Complete peace of mind with dedicated Jaipur artisan support (+91 83063 17032).
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Strip: Authenticity Guide Link */}
          <div className="mt-4 pt-3.5 border-t border-slate-200/80 flex items-center justify-between flex-wrap gap-2 text-xs sm:text-sm">
            <span className="text-slate-700 font-medium">How to identify genuine gemstones?</span>
            <Link
              to="/gemstone-authenticity-guide"
              className="text-amber-700 font-bold hover:underline flex items-center gap-1"
            >
              Read Authenticity Guide &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>

      {/* SECTION 2: PRODUCT SPECIFICATIONS & ACCORDION */}
      <div className="bg-[#f8fafc] border-y border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          {/* 1. DESCRIPTION ACCORDION */}
          <div className="border border-slate-200 rounded-xl sm:rounded-2xl overflow-hidden bg-white shadow-xs transition-all duration-200">
            <button
              type="button"
              onClick={() => toggleSection("description")}
              className="w-full flex items-center justify-between py-4 px-5 sm:px-6 text-left cursor-pointer transition-colors bg-white hover:bg-slate-50/70"
              aria-expanded={openSections.description}
            >
              <span className="uppercase font-bold tracking-wider text-xs sm:text-sm md:text-base text-[#c05646]">
                Description
              </span>
              <FaChevronDown
                className={`text-[#c05646] text-xs sm:text-sm transition-transform duration-300 ${
                  openSections.description ? "rotate-180" : ""
                }`}
              />
            </button>
            {openSections.description && (
              <div className="p-5 sm:p-7 border-t border-slate-100 bg-white">
                {/* Sacred Sanskrit Shloka Box */}
                {sacredShloka && (
                  <div className="mb-5 p-3.5 sm:p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 text-amber-950">
                    <p className="text-xs sm:text-sm font-serif font-bold italic tracking-wide text-amber-900 text-center leading-relaxed">
                      {sacredShloka.shloka}
                    </p>
                    <p className="text-[11px] sm:text-xs text-amber-800/90 text-center mt-1.5 font-medium">
                      {sacredShloka.meaning}
                    </p>
                  </div>
                )}
                <div
                  className="text-slate-700 text-sm sm:text-base leading-7 sm:leading-8 prose max-w-none focus:outline-none [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-slate-900 [&_h1]:mt-6 [&_h1]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-slate-800 [&_h3]:mt-5 [&_h3]:mb-2 [&_h4]:text-base [&_h4]:font-semibold [&_h4]:text-slate-800 [&_h4]:mt-4 [&_h4]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-3 [&_li]:my-1.5 [&_p]:my-3 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:p-2 [&_td]:border [&_td]:p-2 [&_a]:text-stone-800 [&_a]:font-medium [&_a:hover]:text-amber-700 [&_a:hover]:underline"
                  dangerouslySetInnerHTML={{
                    __html: processedDescription,
                  }}
                />
              </div>
            )}
          </div>

          {/* 2. ADDITIONAL INFORMATION ACCORDION */}
          <div className="border border-slate-200 rounded-xl sm:rounded-2xl overflow-hidden bg-white shadow-xs transition-all duration-200">
            <button
              type="button"
              onClick={() => toggleSection("additional")}
              className="w-full flex items-center justify-between py-4 px-5 sm:px-6 text-left cursor-pointer transition-colors bg-white hover:bg-slate-50/70"
              aria-expanded={openSections.additional}
            >
              <span className="uppercase font-bold tracking-wider text-xs sm:text-sm md:text-base text-[#c05646]">
                Additional Information
              </span>
              <FaChevronDown
                className={`text-[#c05646] text-xs sm:text-sm transition-transform duration-300 ${
                  openSections.additional ? "rotate-180" : ""
                }`}
              />
            </button>
            {openSections.additional && (
              <div className="p-5 sm:p-7 border-t border-slate-100 bg-white">
                <div
                  className="text-slate-700 text-sm sm:text-base leading-7 sm:leading-8 prose max-w-none focus:outline-none [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-slate-900 [&_h1]:mt-6 [&_h1]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-slate-800 [&_h3]:mt-5 [&_h3]:mb-2 [&_h4]:text-base [&_h4]:font-semibold [&_h4]:text-slate-800 [&_h4]:mt-4 [&_h4]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-3 [&_li]:my-2 [&_p]:my-3 [&_strong]:font-bold [&_strong]:text-slate-900 [&_b]:font-bold [&_b]:text-slate-900 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:p-2 [&_td]:border [&_td]:p-2 [&_a]:text-stone-800 [&_a]:font-medium [&_a:hover]:text-amber-700 [&_a:hover]:underline"
                  dangerouslySetInnerHTML={{
                    __html: product.additionalInfo || "No additional information available.",
                  }}
                />
              </div>
            )}
          </div>

          {/* 3. SPECIFICATIONS & VEDIC DETAILS ACCORDION */}
          <div className="border border-slate-200 rounded-xl sm:rounded-2xl overflow-hidden bg-white shadow-xs transition-all duration-200">
            <button
              type="button"
              onClick={() => toggleSection("vedic")}
              className="w-full flex items-center justify-between py-4 px-5 sm:px-6 text-left cursor-pointer transition-colors bg-white hover:bg-slate-50/70"
              aria-expanded={openSections.vedic}
            >
              <span className="uppercase font-bold tracking-wider text-xs sm:text-sm md:text-base text-[#c05646]">
                Specifications &amp; Vedic Details
              </span>
              <FaChevronDown
                className={`text-[#c05646] text-xs sm:text-sm transition-transform duration-300 ${
                  openSections.vedic ? "rotate-180" : ""
                }`}
              />
            </button>
            {openSections.vedic && (
              <div className="p-5 sm:p-7 border-t border-slate-100 bg-white">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      Vedic Vastu &amp; Sacred Energization Guide
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Authentic astrological &amp; vastu placement principles for divine harmony
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 bg-amber-50 text-amber-800 rounded-full border border-amber-200 self-start sm:self-auto">
                    Certified Vedic Wisdom
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* 1. Placement Direction */}
                  <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-200/80 shadow-2xs flex flex-col justify-between">
                    <div>
                      <div className="mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Vastu Placement</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 leading-snug">
                        {vedicVastu.placementDirection}
                      </p>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-200/60">
                      Ideal quadrant for home mandir or living space.
                    </p>
                  </div>

                  {/* 2. Chakra & Ruling Planet */}
                  <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-200/80 shadow-2xs flex flex-col justify-between">
                    <div>
                      <div className="mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Chakra &amp; Planet</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 leading-snug">
                        {vedicVastu.chakraPlanet}
                      </p>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-200/60">
                      Subtle bio-magnetic &amp; planetary balance.
                    </p>
                  </div>

                  {/* 3. Pooja & Abhishekam */}
                  <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-200/80 shadow-2xs flex flex-col justify-between">
                    <div>
                      <div className="mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Abhishekam &amp; Pooja</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {vedicVastu.poojaVidhi}
                      </p>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-200/60">
                      Vedic purification &amp; consecration vidhi.
                    </p>
                  </div>

                  {/* 4. Spiritual Benefits */}
                  <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-200/80 shadow-2xs flex flex-col justify-between">
                    <div>
                      <div className="mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Spiritual Vibrations</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {vedicVastu.vedicBenefits}
                      </p>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-200/60">
                      Positive energy radiation &amp; harmony.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

            {/* 3. FREQUENTLY ASKED QUESTIONS ACCORDION */}
            {hasFaqs && (
              <div className="border border-slate-200 rounded-xl sm:rounded-2xl overflow-hidden bg-white shadow-xs transition-all duration-200">
                <button
                  type="button"
                  onClick={() => toggleSection("faqs")}
                  className="w-full flex items-center justify-between py-4 px-5 sm:px-6 text-left cursor-pointer transition-colors bg-white hover:bg-slate-50/70"
                  aria-expanded={openSections.faqs}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="uppercase font-bold tracking-wider text-xs sm:text-sm md:text-base text-[#c05646]">
                      Frequently Asked Questions
                    </span>
                    <span className="text-[11px] text-slate-500 font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200">
                      {productFaqs.length} Q&As
                    </span>
                  </div>
                  <FaChevronDown
                    className={`text-[#c05646] text-xs sm:text-sm transition-transform duration-300 ${
                      openSections.faqs ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openSections.faqs && (
                  <div className="p-4 sm:p-6 border-t border-slate-100 bg-slate-50/40 space-y-3">
                    {productFaqs.map((faq, index) => (
                      <div
                        key={index}
                        className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs transition-all duration-200 hover:border-amber-300"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                          className="w-full flex items-center justify-between p-3.5 sm:p-4 text-left font-semibold text-slate-800 hover:text-[#c05646] transition-colors cursor-pointer text-xs sm:text-sm"
                        >
                          <span className="pr-3">
                            {index + 1}. {faq.question}
                          </span>
                          <FaChevronDown
                            className={`text-slate-400 text-xs shrink-0 transition-transform duration-200 ${
                              openFaqIndex === index ? "rotate-180 text-[#c05646]" : ""
                            }`}
                          />
                        </button>
                        {openFaqIndex === index && (
                          <div className="px-3.5 pb-4 sm:px-4 sm:pb-4 text-xs sm:text-sm text-slate-600 border-t border-slate-100 pt-2.5 leading-relaxed bg-slate-50/50">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

      {/* SECTION 3: RELATED PRODUCTS (CRISP WHITE SHOWCASE - data-nosnippet prevents Google from mixing this with product snippet) */}
      {Array.isArray(relatedProducts) && relatedProducts.length > 0 && (
        <aside aria-label="Related Products" data-nosnippet className="bg-white py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-600">Curated For You</span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  You May Also Like
                </h2>
              </div>
              <Link to="/shop" className="text-xs sm:text-sm font-semibold text-amber-600 hover:text-amber-700 transition">
                View All →
              </Link>
            </div>
            {/* Desktop: strictly 1 row of 5 products. Mobile: 1-line horizontal swipeable track */}
            <div className="flex overflow-x-auto sm:grid sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-6 pb-2 sm:pb-0 scrollbar-none snap-x">
              {relatedProducts.slice(0, 5).map((item) => (
                <div key={item._id || item.slug} className="min-w-[165px] sm:min-w-0 snap-start flex-1">
                  <ProductCard product={item} headingTag="p" />
                </div>
              ))}
            </div>
          </div>
        </aside>
      )}
    </div>

      {/* Query Modal */}
      {showQueryForm && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">
            {querySubmitted ? (
              <div className="min-h-[400px] flex flex-col items-center justify-center text-center px-6 py-12">
                <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-green-600 flex items-center justify-center">
                    <span className="text-white text-4xl font-bold">✓</span>
                  </div>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Thank You!</h2>
                <p className="mt-3 text-gray-600 text-sm sm:text-base leading-relaxed">
                  Your query has been submitted successfully.
                  <br />
                  Our team will contact you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowQueryForm(false);
                    setQuerySubmitted(false);
                  }}
                  className="mt-8 px-8 py-3 bg-gray-800 hover:bg-gray-900 text-white rounded-lg font-semibold transition"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <div className="sticky top-0 z-10 flex items-center justify-between bg-white border-b px-5 sm:px-6 py-4 rounded-t-2xl">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Request a Query</h2>
                    <p className="text-sm text-gray-500 mt-1">Send your enquiry directly on WhatsApp</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowQueryForm(false)}
                    className="flex items-center justify-center w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-2xl transition"
                  >
                    ×
                  </button>
                </div>
                <form onSubmit={handleQuerySubmit} className="p-5 sm:p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Product Name</label>
                    <input
                      type="text"
                      value={product?.name || ""}
                      readOnly
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-100 text-gray-600 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={queryForm.fullName}
                      onChange={handleQueryChange}
                      required
                      placeholder="Enter your full name"
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 outline-none transition"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        WhatsApp Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        name="whatsappNumber"
                        value={queryForm.whatsappNumber}
                        onChange={handleQueryChange}
                        required
                        placeholder="Enter WhatsApp number"
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Email <span className="text-gray-400">(Optional)</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={queryForm.email}
                        onChange={handleQueryChange}
                        placeholder="Enter your email"
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 outline-none transition"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Country <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="country"
                      value={queryForm.country}
                      onChange={handleQueryChange}
                      required
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 outline-none transition"
                    >
                      <option value="">Select your country</option>
                      <option value="India">India</option>
                      <option value="United States">United States</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Canada">Canada</option>
                      <option value="Australia">Australia</option>
                      <option value="United Arab Emirates">United Arab Emirates</option>
                      <option value="Saudi Arabia">Saudi Arabia</option>
                      <option value="Singapore">Singapore</option>
                      <option value="Germany">Germany</option>
                      <option value="France">France</option>
                      <option value="Italy">Italy</option>
                      <option value="Spain">Spain</option>
                      <option value="Netherlands">Netherlands</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Quantity <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        name="quantity"
                        min="1"
                        value={queryForm.quantity}
                        onChange={handleQueryChange}
                        required
                        placeholder="Enter quantity"
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Weight <span className="text-gray-400">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        name="weight"
                        value={queryForm.weight}
                        onChange={handleQueryChange}
                        placeholder="e.g. 2 kg"
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 outline-none transition"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Message <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      name="message"
                      value={queryForm.message}
                      onChange={handleQueryChange}
                      rows="4"
                      placeholder="Write your query or requirements..."
                      required
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 outline-none transition resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-3.5 rounded-lg font-semibold text-base sm:text-lg transition"
                  >
                    <FaWhatsapp className="text-xl" />
                    Submit Query on WhatsApp
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* INSTANT BUY NOW / CHECKOUT MODAL (Google Merchant Center Requirement) */}
      <BuyNowModal
        isOpen={showBuyModal}
        onClose={() => setShowBuyModal(false)}
        product={product}
      />
    </>
  );
};

export default ProductDetails;