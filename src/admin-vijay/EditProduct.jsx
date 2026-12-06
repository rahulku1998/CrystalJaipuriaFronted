import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API, { clearApiCache } from "../api/axios";
import { FALLBACK_PRODUCTS } from "../data/fallbackData";
import RichTextEditor from "../Components/RichTextEditor";
import AIAssistantModal from "../Components/AIAssistantModal";
import H1SuggestionsModal from "../Components/H1SuggestionsModal";
import {
  packProductMetadata,
  unpackProductMetadata,
  generateSuperMetaTags,
  getVedicVastuForProduct,
} from "../utils/productMetadata";
import { formatAdditionalInfo, getStandardizedProduct } from "../utils/productStandardizer";
import { generateShortDetail, estimateProductSpecs } from "../utils/aiGenerator";
import { compressImageForUpload } from "../utils/imageOptimizer";
import { detectCategoryAndSubCategory } from "../utils/categoryResolver";
import {
  FaCloudUploadAlt,
  FaTimes,
  FaTrashAlt,
  FaImages,
  FaPlusCircle,
  FaQuestionCircle,
  FaMagic,
  FaSearch,
  FaSpinner,
  FaHeading,
} from "react-icons/fa";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showH1Modal, setShowH1Modal] = useState(false);
  const [generatingDetail, setGeneratingDetail] = useState(false);
  const [isFallbackOnly, setIsFallbackOnly] = useState(false);
  const [targetDbId, setTargetDbId] = useState(id);

  const [form, setForm] = useState({
    name: "",
    heading: "",
    description: "",
    price: "",
    discountPrice: "",
    categoryId: "",
    subCategoryId: "",
    stock: "",
    additionalInfo: "",
    detail: "",
    weight: "",
    pricePerGram: "",
    pricePerCarat: "",
    pricePerUnit: "",
    size: ""
  });
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [faqs, setFaqs] = useState([{ question: "", answer: "" }]);
  const [vedicVastu, setVedicVastu] = useState({
    placementDirection: "",
    chakraPlanet: "",
    poojaVidhi: "",
    vedicBenefits: "",
  });

  const handleAutoGenerateVedic = () => {
    if (!form.name?.trim()) {
      alert("Please enter a product name first!");
      return;
    }
    const generated = getVedicVastuForProduct(form.name);
    setVedicVastu(generated);
  };

  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [allSubCategories, setAllSubCategories] = useState([]);
  const [autoDetectedBadge, setAutoDetectedBadge] = useState("");
  const [priceGuide, setPriceGuide] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [initialGalleryUrls, setInitialGalleryUrls] = useState([]);

  const autoDetectCategory = (nameToTest, force = true, cats = categories, allSubs = allSubCategories) => {
    const testName = nameToTest !== undefined ? nameToTest : form.name;
    if (!testName?.trim() || cats.length === 0) return;

    const detected = detectCategoryAndSubCategory(testName, cats, allSubs);
    if (detected.categoryId) {
      const filteredSubs = allSubs.filter(
        (s) => (s.categoryId?._id || s.categoryId) === detected.categoryId
      );
      setSubCategories(filteredSubs);
      setForm((prev) => ({
        ...prev,
        categoryId: detected.categoryId,
        subCategoryId: detected.subCategoryId || (filteredSubs[0]?._id || ""),
      }));
      setAutoDetectedBadge(`${detected.categoryName} > ${detected.subCategoryName || filteredSubs[0]?.name || ""}`);
    }
  };

  // input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // file change: appends new files to the unified gallery
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    const newItems = files.map((file, idx) => ({
      id: `new-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      type: "new",
      url: URL.createObjectURL(file),
      file: file,
    }));
    setGallery((prev) => [...prev, ...newItems]);
    e.target.value = "";
  };

  // Live Shuffle / Reorder Handlers
  const handleMoveImage = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= gallery.length) return;
    setGallery((prev) => {
      const updated = [...prev];
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, moved);
      return updated;
    });
  };

  const handleSetFeatured = (index) => {
    if (index === 0) return;
    handleMoveImage(index, 0);
  };

  const handleRemoveImageItem = (index) => {
    setGallery((prev) => {
      const item = prev[index];
      if (item.type === "new" && item.url) {
        URL.revokeObjectURL(item.url);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  // fetch product
  const fetchProduct = async () => {
    try {
      setLoading(true);

      let p = null;
      let fromFallback = false;
      try {
        const res = await API.get(`/products/${id}`);
        p = res.data?.product;
      } catch (err) {
        console.warn("Product not found in database, looking in catalog fallbacks:", err);
      }

      if (!p) {
        const fbMatch = FALLBACK_PRODUCTS.find((fp) => fp._id === id || fp.slug === id);
        if (fbMatch) {
          try {
            const allRes = await API.get("/products");
            const allProds = allRes.data?.products || [];
            const dbMatch = allProds.find(
              (dp) =>
                (fbMatch.slug && dp.slug === fbMatch.slug) ||
                (fbMatch.name && dp.name && dp.name.toLowerCase().trim() === fbMatch.name.toLowerCase().trim())
            );
            if (dbMatch) {
              p = dbMatch;
              fromFallback = false;
              setTargetDbId(dbMatch._id);
            } else {
              p = fbMatch;
              fromFallback = true;
            }
          } catch {
            p = fbMatch;
            fromFallback = true;
          }
        }
      } else {
        setTargetDbId(p._id || id);
      }
      setIsFallbackOnly(fromFallback);

      if (!p) {
        alert("Product not found");
        return;
      }

      p = getStandardizedProduct(p);

      // Unpack embedded metadata (FAQs, Super Meta Title & Description)
      const unpacked = unpackProductMetadata(p);
      const cleanAdditionalInfo = unpacked.cleanAdditionalInfo || p.additionalInfo || "";
      const formattedAdditionalInfo = formatAdditionalInfo(cleanAdditionalInfo, p);

      setForm({
        name: p.name || "",
        heading: unpacked.heading || p.heading || p.h1 || "",
        description: p.description || "",
        price: p.price || "",
        discountPrice: p.discountPrice || "",
        categoryId: p.categoryId?._id || "",
        subCategoryId: p.subCategoryId?._id || "",
        stock: p.stock || "",
        additionalInfo: formattedAdditionalInfo,
        detail: p.detail || "",
        weight: p.weight || "",
        pricePerGram: p.pricePerGram || "",
        pricePerCarat: p.pricePerCarat || "",
        pricePerUnit: p.pricePerUnit || (p.pricePerGram ? `₹${p.pricePerGram} / gram` : p.pricePerCarat ? `₹${p.pricePerCarat} / carat` : ""),
        size: p.size || "",
        slug: p.slug || ""
      });

      const rawImages = p.images || [];
      const initialGallery = rawImages.map((img, idx) => ({
        id: `existing-${idx}-${Date.now()}`,
        type: "existing",
        url: typeof img === "string" ? img : (img?.url || ""),
        raw: img,
      }));
      setGallery(initialGallery);
      setInitialGalleryUrls(initialGallery.map((item) => item.url));
      setMetaTitle(unpacked.metaTitle || p.metaTitle || "");
      setMetaDescription(unpacked.metaDescription || p.metaDescription || "");

      if (unpacked.faqs && unpacked.faqs.length > 0) {
        setFaqs(unpacked.faqs);
      } else if (Array.isArray(p.faqs) && p.faqs.length > 0) {
        setFaqs(p.faqs);
      } else {
        setFaqs([{ question: "", answer: "" }]);
      }

      if (unpacked.vedicVastu && (unpacked.vedicVastu.placementDirection || unpacked.vedicVastu.chakraPlanet || unpacked.vedicVastu.poojaVidhi || unpacked.vedicVastu.vedicBenefits)) {
        setVedicVastu(unpacked.vedicVastu);
      } else {
        setVedicVastu(getVedicVastuForProduct(p));
      }

      if (p.categoryId?._id) {
        const subRes = await API.get(
          `/subcategories/category/${p.categoryId._id}`
        );
        setSubCategories(subRes.data.subCategories);
      }

      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  const handleAddFaq = () => {
    setFaqs((prev) => [...prev, { question: "", answer: "" }]);
  };

  const handleFaqChange = (index, field, value) => {
    setFaqs((prev) =>
      prev.map((faq, i) => (i === index ? { ...faq, [field]: value } : faq))
    );
  };

  const handleRemoveFaq = (index) => {
    setFaqs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleGenerateShortDetail = async () => {
    if (!form.name.trim()) {
      alert("Please enter a product name first!");
      return;
    }
    setGeneratingDetail(true);
    try {
      const catName = categories.find((c) => c._id === form.categoryId)?.name || "";
      const generated = await generateShortDetail(form.name, catName);
      setForm((prev) => ({
        ...prev,
        detail: generated,
      }));
    } catch (e) {
      console.log("Error generating short detail:", e);
    } finally {
      setGeneratingDetail(false);
    }
  };

  const handleGenerateSuperMeta = () => {
    const categoryName = categories.find((c) => c._id === form.categoryId)?.name || "";
    const generated = generateSuperMetaTags(
      form.name,
      categoryName,
      form.weight,
      form.size,
      form.price || form.discountPrice
    );
    setMetaTitle(generated.metaTitle);
    setMetaDescription(generated.metaDescription);
  };

  useEffect(() => {
    fetchProduct();
    fetchCategories();
  }, [id]);

  const fetchCategories = async () => {
    try {
      const [cRes, sRes] = await Promise.all([
        API.get("/categories"),
        API.get("/subcategories"),
      ]);
      setCategories(cRes.data?.categories || []);
      setAllSubCategories(sRes.data?.subCategories || []);
    } catch (err) {
      console.log(err);
    }
  };

  const handleCategoryChange = async (e) => {
    const categoryId = e.target.value;

    if (!categoryId) {
      setForm((prev) => ({
        ...prev,
        categoryId: "",
        subCategoryId: "",
      }));
      setSubCategories([]);
      setAutoDetectedBadge("");
      return;
    }

    let subs = allSubCategories.filter(
      (s) => (s.categoryId?._id || s.categoryId) === categoryId
    );

    if (subs.length === 0) {
      try {
        const res = await API.get(`/subcategories/category/${categoryId}`);
        subs = res.data?.subCategories || [];
      } catch (err) {
        console.log(err);
      }
    }

    setSubCategories(subs);

    // Auto-select matching subcategory based on product name, or default to first
    const matchedSub =
      subs.find((s) => (form.name || "").toLowerCase().includes((s.name || "").toLowerCase())) ||
      subs[0];

    setForm((prev) => ({
      ...prev,
      categoryId,
      subCategoryId: matchedSub?._id || "",
    }));

    const catObj = categories.find((c) => c._id === categoryId);
    setAutoDetectedBadge(catObj ? `${catObj.name} > ${matchedSub?.name || ""}` : "");
  };

  const handleQuickAiPrice = () => {
    const prodName = form.name.trim();
    if (!prodName) {
      alert("Please enter a product name first to calculate AI Market Price & Weight!");
      return;
    }
    const catName = categories.find((c) => c._id === form.categoryId)?.name || "";
    const specs = estimateProductSpecs(prodName, catName);
    setPriceGuide(specs);
    setForm((prev) => ({
      ...prev,
      price: String(specs.suggestedPrice),
      weight: specs.weight,
      size: specs.size,
      pricePerGram: specs.pricePerGram
    }));
    setAutoDetectedBadge(`AI Price: ₹${specs.suggestedPrice.toLocaleString("en-IN")} | Weight: ${specs.weight}`);
    setTimeout(() => setAutoDetectedBadge(""), 5000);
  };

  // submit update
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      const formData = new FormData();

      // Ensure categoryId and subCategoryId are properly resolved
      let finalSubCategoryId = form.subCategoryId;
      if (!finalSubCategoryId && form.categoryId) {
        const matching = allSubCategories.filter(
          (s) => (s.categoryId?._id || s.categoryId) === form.categoryId
        );
        if (matching.length > 0) {
          finalSubCategoryId = matching[0]._id;
        } else if (subCategories.length > 0) {
          finalSubCategoryId = subCategories[0]._id;
        }
      }

      Object.keys(form).forEach((key) => {
        if (key === "subCategoryId") {
          if (finalSubCategoryId) formData.append("subCategoryId", finalSubCategoryId);
        } else if (key !== "additionalInfo" && form[key] !== "" && form[key] !== null && form[key] !== undefined) {
          formData.append(key, form[key]);
        }
      });

      // Filter and append valid FAQs
      const validFaqs = faqs.filter((f) => f.question.trim() || f.answer.trim());
      formData.append("faqs", JSON.stringify(validFaqs));
      formData.append("metaTitle", metaTitle);
      formData.append("metaDescription", metaDescription);
      if (form.heading?.trim()) {
        formData.append("h1", form.heading.trim());
      }

      // Pack metadata into additionalInfo so backend MongoDB persistence is 100% guaranteed!
      const packedAdditionalInfo = packProductMetadata({
        additionalInfo: form.additionalInfo,
        faqs: validFaqs,
        metaTitle,
        metaDescription,
        heading: form.heading?.trim() || "",
        galleryOrder: gallery.filter((item) => item.type === "existing").map((item) => item.url),
        vedicVastu,
      });
      formData.append("additionalInfo", packedAdditionalInfo);

      const seoImageSlug = (form.name || "product")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      if (gallery.length === 0) {
        alert("Please ensure the product has at least 1 image.");
        setSubmitting(false);
        return;
      }

      // Check if gallery was changed by user (new images added, existing removed, or sequence changed)
      const hasNewImages = gallery.some((item) => item.type === "new");
      const currentUrls = gallery.map((item) => item.url);
      const galleryChanged =
        isFallbackOnly ||
        hasNewImages ||
        currentUrls.length !== initialGalleryUrls.length ||
        currentUrls.some((url, idx) => url !== initialGalleryUrls[idx]);

      const getExtFromMime = (type = "") => {
        if (type.includes("png")) return "png";
        if (type.includes("webp")) return "webp";
        return "jpg";
      };

      const appendGalleryFiles = async (targetFormData) => {
        const cappedGallery = gallery.slice(0, 5);
        for (let idx = 0; idx < cappedGallery.length; idx++) {
          const item = cappedGallery[idx];
          if (item.type === "new" && item.file) {
            const compressed = await compressImageForUpload(item.file, 1400, 0.85);
            const ext = getExtFromMime(compressed.type || item.file.type);
            const cleanFileName = idx === 0 ? `${seoImageSlug}.${ext}` : `${seoImageSlug}-${idx + 1}.${ext}`;
            targetFormData.append("images", compressed, cleanFileName);
          } else if (item.type === "existing") {
            try {
              const imgUrl = typeof item.raw === "string" ? item.raw : (item.raw?.url || item.url);
              if (imgUrl) {
                const res = await fetch(imgUrl);
                if (res.ok) {
                  const blob = await res.blob();
                  const origExt = getExtFromMime(blob.type);
                  const rawFile = new File([blob], `img-${idx}.${origExt}`, { type: blob.type || "image/webp" });
                  const compressed = await compressImageForUpload(rawFile, 1400, 0.85);
                  const ext = getExtFromMime(compressed.type || blob.type);
                  const cleanFileName = idx === 0 ? `${seoImageSlug}.${ext}` : `${seoImageSlug}-${idx + 1}.${ext}`;
                  targetFormData.append("images", compressed, cleanFileName);
                }
              }
            } catch (fetchErr) {
              console.warn("Could not fetch existing image blob:", fetchErr);
            }
          }
        }
      };

      if (galleryChanged) {
        await appendGalleryFiles(formData);
      }

      // Always pass existing images in their exact reordered sequence
      const orderedExisting = gallery
        .filter((item) => item.type === "existing")
        .map((item) => item.raw);
      formData.append("existingImages", JSON.stringify(orderedExisting));

      if (!formData.get("description")) {
        const fallbackDesc = form.detail || `<p>${form.name || "Handcrafted Gemstone Statue"} by Crystal Jaipuria, Jaipur.</p>`;
        formData.set("description", fallbackDesc);
      }
      if (!formData.get("detail")) {
        const plainDetail = String(formData.get("description") || form.name || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 400);
        formData.set("detail", plainDetail);
      }

      const postOrUpdateExisting = async () => {
        try {
          await API.post("/products", formData);
        } catch (postErr) {
          const msg =
            postErr.response?.data?.message ||
            postErr.response?.data?.error ||
            postErr.message ||
            "";
          if (msg.includes("E11000") || msg.toLowerCase().includes("duplicate key")) {
            const dupSlug = msg.match(/slug:\s*"([^"]+)"/i)?.[1] || seoImageSlug;
            const allRes = await API.get("/products", { skipCache: true });
            const existing = (allRes.data?.products || []).find(
              (dp) =>
                dp.slug === dupSlug ||
                dp.slug === seoImageSlug ||
                (dp.name || "").toLowerCase().trim() === (form.name || "").toLowerCase().trim()
            );
            if (existing?._id) {
              setTargetDbId(existing._id);
              setIsFallbackOnly(false);
              await API.put(`/products/${existing._id}`, formData);
              return;
            }
          }
          throw postErr;
        }
      };

      if (isFallbackOnly) {
        // Fallback-only product does not exist in MongoDB yet: create it via POST /products
        if (!formData.get("price")) formData.set("price", "999");
        if (!formData.get("stock")) formData.set("stock", "10");
        await postOrUpdateExisting();
      } else {
        try {
          await API.put(`/products/${targetDbId}`, formData);
        } catch (putErr) {
          if (putErr.response?.status === 404) {
            if (!galleryChanged) {
              await appendGalleryFiles(formData);
            }
            if (!formData.get("price")) formData.set("price", "999");
            if (!formData.get("stock")) formData.set("stock", "10");
            await postOrUpdateExisting();
          } else {
            throw putErr;
          }
        }
      }

      clearApiCache();
      alert("Product & SEO Meta Updated Successfully!");
      navigate("/admin-vijay/dashboard");
    } catch (err) {
      console.error("Edit product error:", err);
      const errMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Update failed";
      alert(`Update failed: ${errMsg}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <h3 style={{ textAlign: "center" }}>Loading...</h3>;
  }

  return (

<div className="min-h-screen bg-gray-100 p-6 md:p-10">

<div className="max-w-5xl mx-auto">

<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
  <div>
    <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">
      Edit Product
    </h1>
    <p className="text-gray-500 mt-1 text-sm">
      Update product details with SEO & AI Overview optimization
    </p>
  </div>

  <button
    type="button"
    onClick={() => setShowAiModal(true)}
    className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 via-purple-600 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-2xl shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer self-start sm:self-auto"
  >
    <FaMagic className="text-amber-200 text-sm" />
    <span>✨ AI Content & FAQ Assistant</span>
  </button>
</div>

<AIAssistantModal
  isOpen={showAiModal}
  onClose={() => setShowAiModal(false)}
  productName={form.name}
  categoryName={categories.find((c) => c._id === form.categoryId)?.name || ""}
  onApplyDescription={(html) => setForm((prev) => ({ ...prev, description: html }))}
  onApplyFaqs={(generatedFaqs) => setFaqs(generatedFaqs)}
  onApplyMeta={(meta) => {
    if (meta?.metaTitle) setMetaTitle(meta.metaTitle);
    if (meta?.metaDescription) setMetaDescription(meta.metaDescription);
  }}
  onApplyName={(formattedName) => {
    setForm((prev) => ({ ...prev, name: formattedName }));
    autoDetectCategory(formattedName, true);
  }}
  onApplyH1={(h1Text) => setForm((prev) => ({ ...prev, heading: h1Text }))}
  onApplyCategory={(prodName) => autoDetectCategory(prodName, true)}
  onApplyDetail={(detailText) => setForm((prev) => ({ ...prev, detail: detailText }))}
  onApplyPrice={(price) => setForm((prev) => ({ ...prev, price: String(price) }))}
  onApplyDiscountPrice={(mrp) => setForm((prev) => ({ ...prev, discountPrice: String(mrp) }))}
  onApplyPricePerGram={(rate) => setForm((prev) => ({ ...prev, pricePerGram: String(rate) }))}
  onApplyWeight={(w) => setForm((prev) => ({ ...prev, weight: w }))}
  onApplySize={(s) => setForm((prev) => ({ ...prev, size: s }))}
  onApplyAdditionalInfo={(info) => setForm((prev) => ({ ...prev, additionalInfo: info }))}
/>

<H1SuggestionsModal
  isOpen={showH1Modal}
  onClose={() => setShowH1Modal(false)}
  productName={form.name || ""}
  categoryName={categories.find((c) => c._id === form.categoryId)?.name || ""}
  weight={form.weight || ""}
  size={form.size || ""}
  price={form.price || form.discountPrice || 0}
  currentHeading={form.heading || ""}
  onSelectH1={(chosenH1) => setForm((prev) => ({ ...prev, heading: chosenH1 }))}
/>

<div className="bg-white rounded-3xl shadow-xl p-8">


<form
onSubmit={handleSubmit}
className="space-y-8"
>



<Input
label={
<>
Product Name <span className="text-red-500">*</span>
</>
}
name="name"
value={form.name}
onChange={handleChange}
placeholder="Enter product name"
/>

{/* Product Page H1 Heading with AI Best Options */}
<div className="bg-gradient-to-r from-purple-50/80 via-indigo-50/50 to-slate-50 border border-purple-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-2.5">
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div>
      <label className="font-bold text-gray-800 text-sm sm:text-base flex items-center gap-2">
        <FaHeading className="text-purple-600 text-sm" />
        <span>Product Page H1 Heading (Custom H1)</span>
        <span className="text-[10px] uppercase font-bold tracking-wider text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
          Optional
        </span>
      </label>
      <p className="text-xs text-gray-500 mt-0.5">
        Product detail page par main &lt;h1&gt; heading kya dikhana hai. Blank chhodne par default Product Name show hoga.
      </p>
    </div>

    <button
      type="button"
      onClick={() => {
        if (!form.name.trim()) {
          alert("Please enter Product Name first to generate AI H1 options!");
          return;
        }
        setShowH1Modal(true);
      }}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-700 hover:from-purple-700 hover:to-indigo-800 text-white text-xs font-bold shadow-xs transition active:scale-95 cursor-pointer"
    >
      <FaMagic className="text-amber-300 text-xs" />
      <span>✨ AI Best H1 Options</span>
    </button>
  </div>

  <div className="relative">
    <input
      type="text"
      name="heading"
      value={form.heading || ""}
      onChange={handleChange}
      placeholder={
        form.name
          ? `Default: "${form.name}" (or click '✨ AI Best H1 Options' above)`
          : "e.g. Handcrafted Rose Quartz Ganesha Idol with 24K Gold Work"
      }
      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 pr-16"
    />
    {form.heading && (
      <button
        type="button"
        onClick={() => setForm((prev) => ({ ...prev, heading: "" }))}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 text-xs font-semibold cursor-pointer"
        title="Reset to default Product Name"
      >
        Reset
      </button>
    )}
  </div>

  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-gray-500 px-1">
    <span>
      Active &lt;h1&gt; on Page:{" "}
      <strong className="text-gray-800 font-semibold">
        {form.heading?.trim() || form.name?.trim() || "Product Name"}
      </strong>
    </span>
    {form.heading?.trim() ? (
      <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
        ✓ Custom H1 Active ({form.heading.length} chars)
      </span>
    ) : (
      <span className="text-gray-400">Using standard Product Name</span>
    )}
  </div>
</div>



            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="font-semibold text-gray-700">
                  Details (Short Summary)
                </label>
                <button
                  type="button"
                  onClick={handleGenerateShortDetail}
                  disabled={generatingDetail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-bold shadow-xs transition active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {generatingDetail ? (
                    <FaSpinner className="animate-spin text-xs" />
                  ) : (
                    <FaMagic className="text-xs text-amber-200" />
                  )}
                  <span>{generatingDetail ? "Generating..." : "✨ AI Generate Short Details (50-55 words)"}</span>
                </button>
              </div>

              <textarea
                name="detail"
                value={form.detail}
                onChange={handleChange}
                rows="4"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-5 py-4 outline-none focus:bg-white focus:ring-2 focus:ring-amber-400 text-sm leading-relaxed"
                placeholder="Enter concise product details or click 'AI Generate' above (50-55 words max)..."
              />

              <div className="flex justify-between items-center mt-1 px-1 text-xs">
                <span className="text-gray-500">Short summary for top product overview &amp; snippet</span>
                <span
                  className={`font-mono font-semibold ${
                    (form.detail?.trim() ? form.detail.trim().split(/\s+/).length : 0) > 55
                      ? "text-red-600"
                      : (form.detail?.trim() ? form.detail.trim().split(/\s+/).length : 0) >= 45
                      ? "text-emerald-600"
                      : "text-gray-500"
                  }`}
                >
                  {form.detail?.trim() ? form.detail.trim().split(/\s+/).length : 0} / 55 words max
                </span>
              </div>
            </div>

<div>
  <RichTextEditor
    label={
      <>
        Description <span className="text-red-500">*</span>
      </>
    }
    name="description"
    value={form.description}
    onChange={handleChange}
    rows={6}
    placeholder="Enter product description..."
    currentSlug={form.slug || ""}
    currentName={form.name || ""}
  />
</div>





<div className="grid md:grid-cols-2 gap-6">



<Input
label={
  <div className="flex items-center justify-between">
    <span>
      Price <span className="text-red-500">*</span>
    </span>
    <button
      type="button"
      onClick={handleQuickAiPrice}
      className="text-xs text-amber-700 hover:text-amber-800 font-semibold underline flex items-center gap-1 cursor-pointer"
      title="Calculate competitor market price & weight based on mineral density"
    >
      ⚡ AI Market Price &amp; Weight
    </button>
  </div>
}
name="price"
type="text"
value={form.price}
onChange={handleChange}
placeholder="e.g. 5200, 6500, 11/GRAM"
/>

{priceGuide && (
  <div className="col-span-full bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-200 rounded-xl p-3.5 shadow-sm space-y-2.5">
    <div className="flex items-start justify-between gap-2">
      <div className="flex items-center gap-2">
        <span className="text-xl">📊</span>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">Competitor Price Benchmark</span>
            <span className="text-[11px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full font-semibold">{priceGuide.archetypeLabel}</span>
          </div>
          <p className="text-xs text-amber-800 font-medium mt-0.5">
            💡 Market Insight: <span className="italic">{priceGuide.competitorNote}</span>
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPriceGuide(null)}
        className="text-gray-400 hover:text-gray-600 text-sm p-1 rounded hover:bg-amber-100 transition-colors cursor-pointer"
        title="Close Guide"
      >
        ✕
      </button>
    </div>

    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-amber-200/70">
      <span className="text-xs font-bold text-gray-700 mr-1">1-Click Apply:</span>
      
      <button
        type="button"
        onClick={() => setForm((prev) => ({ ...prev, price: String(priceGuide.economyPrice) }))}
        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
          String(form.price) === String(priceGuide.economyPrice)
            ? "bg-amber-600 text-white border-amber-600 shadow-sm"
            : "bg-white text-gray-700 border-gray-300 hover:border-amber-400 hover:bg-amber-50"
        }`}
        title="Economy competitive price for rapid listing sales"
      >
        <span className="inline-block w-2 h-2 rounded-full bg-amber-400"></span>
        Budget / Fast Sale: <b>₹{priceGuide.economyPrice?.toLocaleString("en-IN")}</b>
      </button>

      <button
        type="button"
        onClick={() => setForm((prev) => ({ ...prev, price: String(priceGuide.sweetSpotPrice) }))}
        className={`px-3.5 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
          String(form.price) === String(priceGuide.sweetSpotPrice)
            ? "bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-300"
            : "bg-white text-emerald-800 border-emerald-300 hover:border-emerald-500 hover:bg-emerald-50"
        }`}
        title="Best balanced price based on mineral weight and competitor market average"
      >
        <span>⭐</span>
        AI Recommended: <b>₹{priceGuide.sweetSpotPrice?.toLocaleString("en-IN")}</b>
      </button>

      <button
        type="button"
        onClick={() => setForm((prev) => ({ ...prev, price: String(priceGuide.premiumPrice) }))}
        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
          String(form.price) === String(priceGuide.premiumPrice)
            ? "bg-purple-600 text-white border-purple-600 shadow-sm"
            : "bg-white text-gray-700 border-gray-300 hover:border-purple-400 hover:bg-purple-50"
        }`}
        title="Premium showroom / retail boutique pricing"
      >
        <span className="inline-block w-2 h-2 rounded-full bg-purple-400"></span>
        Premium Retail: <b>₹{priceGuide.premiumPrice?.toLocaleString("en-IN")}</b>
      </button>

      {priceGuide.mrp && priceGuide.mrp > priceGuide.sweetSpotPrice && (
        <span className="text-xs text-gray-500 ml-auto font-medium">
          Retail MRP: <del className="text-gray-400">₹{priceGuide.mrp?.toLocaleString("en-IN")}</del>
        </span>
      )}
    </div>
  </div>
)}

<Input
label ="Weight"
name="weight"
type="text"
value={form.weight}
onChange={handleChange}
placeholder="Enter weight"
/>

<Input
label ="Size"
name="size"
type="text"
value={form.size}
onChange={handleChange}
placeholder="Enter size"
/>

<Input
label="Price Per Unit (e.g. ₹10 / gram or ₹30 / carat)"
name="pricePerUnit"
type="text"
value={form.pricePerUnit}
onChange={handleChange}
placeholder="e.g. ₹10 / gram, ₹30 / carat"
/>

<div className="flex flex-col gap-1.5">
  <div className="flex items-center justify-between">
    <label className="text-xs font-semibold text-gray-700">
      Category <span className="text-red-500">*</span>
    </label>
    <button
      type="button"
      onClick={() => autoDetectCategory(form.name, true)}
      className="text-xs text-amber-700 hover:text-amber-800 font-medium underline flex items-center gap-1 cursor-pointer"
      title="Automatically detect category based on product title"
    >
      ⚡ Auto-detect Category
    </button>
  </div>
  <select
    name="categoryId"
    value={form.categoryId}
    onChange={handleCategoryChange}
    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-5 py-4 outline-none focus:bg-white focus:ring-2 focus:ring-amber-300 text-sm font-medium"
  >
    <option value="">Select Category</option>
    {categories.map((cat) => (
      <option key={cat._id} value={cat._id}>
        {cat.name}
      </option>
    ))}
  </select>
  {autoDetectedBadge && (
    <span className="text-[11px] text-emerald-700 font-medium">
      ✨ {autoDetectedBadge}
    </span>
  )}
</div>

<div className="flex flex-col gap-1.5">
  <label className="text-xs font-semibold text-gray-700">
    Sub Category <span className="text-red-500">*</span>
  </label>
  <select
    name="subCategoryId"
    value={form.subCategoryId}
    onChange={handleChange}
    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-5 py-4 outline-none focus:bg-white focus:ring-2 focus:ring-amber-300 text-sm font-medium"
  >
    <option value="">Select Sub Category</option>
    {subCategories.map((sub) => (
      <option key={sub._id} value={sub._id}>
        {sub.name}
      </option>
    ))}
  </select>
</div>




<Input

label="Stock"

name="stock"

type="number"

value={form.stock}

onChange={handleChange}

placeholder="Available stock"

/>


</div>





<div>
  <RichTextEditor
    label="Additional Information"
    name="additionalInfo"
    value={form.additionalInfo}
    onChange={handleChange}
    rows={4}
    placeholder="Material, size, color, specifications etc."
    currentSlug={form.slug || ""}
    currentName={form.name || ""}
  />
</div>

{/* Product FAQs Section */}
<div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-xs">
  <div className="flex items-center justify-between mb-4">
    <div>
      <label className="font-bold text-gray-800 text-base sm:text-lg flex items-center gap-2">
        <FaQuestionCircle className="text-amber-500" />
        <span>Product FAQs (Frequently Asked Questions)</span>
      </label>
      <p className="text-xs sm:text-sm text-gray-500 mt-1">
        Add questions & answers for this product. If left empty, no FAQ section will appear on the product page.
      </p>
    </div>
    <button
      type="button"
      onClick={handleAddFaq}
      className="inline-flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl border border-amber-200 transition-colors cursor-pointer"
    >
      <FaPlusCircle className="text-sm" />
      <span>Add FAQ</span>
    </button>
  </div>

  {faqs.length === 0 ? (
    <div className="text-center py-6 border border-dashed border-gray-200 rounded-xl bg-gray-50">
      <p className="text-sm text-gray-400">No FAQs added yet.</p>
      <button
        type="button"
        onClick={handleAddFaq}
        className="mt-2 text-xs font-semibold text-indigo-600 hover:underline"
      >
        + Add first FAQ
      </button>
    </div>
  ) : (
    <div className="space-y-4">
      {faqs.map((faq, index) => (
        <div
          key={index}
          className="p-4 rounded-xl border border-gray-200 bg-gray-50/60 relative space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              FAQ #{index + 1}
            </span>
            <button
              type="button"
              onClick={() => handleRemoveFaq(index)}
              className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1 font-medium cursor-pointer"
              title="Delete FAQ"
            >
              <FaTrashAlt className="text-xs" />
              <span>Remove</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Question
            </label>
            <input
              type="text"
              value={faq.question}
              onChange={(e) => handleFaqChange(index, "question", e.target.value)}
              placeholder="e.g. Is this Sphatik Shivling energized and authentic?"
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Answer
            </label>
            <textarea
              rows={2}
              value={faq.answer}
              onChange={(e) => handleFaqChange(index, "answer", e.target.value)}
              placeholder="e.g. Yes, all our gemstone statues are carved from 100% natural, certified gemstones and safely packaged."
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400 leading-relaxed"
            />
          </div>
        </div>
      ))}
    </div>
  )}
</div>

{/* Super SEO Meta Tags Section (Google Search & AI Overview) */}
<div className="bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/30 border border-indigo-200/80 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-100 pb-3">
    <div>
      <label className="font-bold text-gray-800 text-base sm:text-lg flex items-center gap-2">
        <FaSearch className="text-indigo-600" />
        <span>Super SEO & Meta Tags (Google Search & AI Overviews)</span>
      </label>
      <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
        Custom title and description for Google search results, social shares, and AI bot citations.
      </p>
    </div>

    <button
      type="button"
      onClick={handleGenerateSuperMeta}
      className="inline-flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-transform active:scale-95 cursor-pointer self-start sm:self-auto"
    >
      <FaMagic className="text-amber-300" />
      <span>✨ 1-Click Generate Super SEO Tags</span>
    </button>
  </div>

  <div className="space-y-4">
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs font-semibold text-gray-700">
          SEO Meta Title
        </label>
        <span
          className={`text-[11px] font-bold ${
            metaTitle.length > 105
              ? "text-red-600"
              : metaTitle.length >= 70
              ? "text-emerald-600 font-extrabold"
              : "text-gray-400"
          }`}
        >
          {metaTitle.length}/100 chars {metaTitle.length >= 70 && metaTitle.length <= 105 ? "✔ (Winning AI Formula)" : ""}
        </span>
      </div>
      <input
        type="text"
        value={metaTitle}
        onChange={(e) => setMetaTitle(e.target.value)}
        placeholder="e.g. Natural Green Jade Stone Panchmukhi Shivling (500g, 4.5&quot;) | Pashupatinath Swaroop | Crystal Jaipuria"
        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400"
      />
    </div>

    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs font-semibold text-gray-700">
          SEO Meta Description
        </label>
        <span
          className={`text-[11px] font-bold ${
            metaDescription.length > 165
              ? "text-red-600"
              : metaDescription.length >= 148 && metaDescription.length <= 162
              ? "text-emerald-600 font-extrabold"
              : "text-gray-400"
          }`}
        >
          {metaDescription.length}/160 chars {metaDescription.length >= 148 && metaDescription.length <= 162 ? "✔ (Optimal SERP)" : ""}
        </span>
      </div>
      <textarea
        rows={3}
        value={metaDescription}
        onChange={(e) => setMetaDescription(e.target.value)}
        placeholder="e.g. Buy 100% Certified Natural Green Jade Stone Panchmukhi Shivling (500g, 4.5&quot;). 5 divine faces of Pashupatinath Mahadev. Handcrafted in Jaipur at ₹5,000 direct."
        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 leading-relaxed"
      />
    </div>

    {/* Live Google Search Snippet Preview */}
    <div className="p-3.5 bg-white border border-gray-200 rounded-xl shadow-2xs space-y-1">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
        Google Search Result Preview:
      </span>
      <p className="text-xs text-emerald-700 truncate font-mono">
        https://www.crystaljaipuria.com/product/{form.slug || "product-name"}
      </p>
      <p className="text-sm font-semibold text-indigo-800 hover:underline cursor-pointer line-clamp-1">
        {metaTitle || form.name || "Product Title | Crystal Jaipuria"}
      </p>
      <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
        {metaDescription || form.detail || "Product description preview..."}
      </p>
    </div>
  </div>
</div>

            {/* Vedic & Vastu Wisdom Section */}
            <div className="bg-gradient-to-br from-emerald-50/60 via-white to-teal-50/40 border border-emerald-200/80 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-100 pb-3">
                <div>
                  <label className="font-bold text-gray-800 text-base sm:text-lg flex items-center gap-2">
                    <span className="text-xl">🌿</span>
                    <span>वैदिक एवं वास्तु विवरण (Vedic &amp; Vastu Wisdom)</span>
                  </label>
                  <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                    स्थापना दिशा, चक्र/ग्रह, अभिषेक पूजा विधि एवं वास्तु लाभ (लाइव पेज व Google Rich Schema हेतु)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAutoGenerateVedic}
                  className="inline-flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-transform active:scale-95 cursor-pointer self-start sm:self-auto"
                >
                  <FaMagic className="text-amber-300" />
                  <span>⚡ 1-Click Auto-Fill Vedic Details</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                    <span>🧭</span>
                    <span>स्थापना दिशा (Vastu Placement Direction)</span>
                  </label>
                  <input
                    type="text"
                    value={vedicVastu.placementDirection}
                    onChange={(e) => setVedicVastu({ ...vedicVastu, placementDirection: e.target.value })}
                    placeholder="उदा. North-East (Ishanya Kon) / East Altar"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                    <span>🌀</span>
                    <span>संबद्ध चक्र एवं ग्रह (Chakra &amp; Ruling Planet)</span>
                  </label>
                  <input
                    type="text"
                    value={vedicVastu.chakraPlanet}
                    onChange={(e) => setVedicVastu({ ...vedicVastu, chakraPlanet: e.target.value })}
                    placeholder="उदा. Heart Chakra (Anahata) · Mercury (Budh)"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400 font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                    <span>🪔</span>
                    <span>अभिषेक एवं पूजा विधि (Pooja &amp; Abhishekam Rituals)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={vedicVastu.poojaVidhi}
                    onChange={(e) => setVedicVastu({ ...vedicVastu, poojaVidhi: e.target.value })}
                    placeholder="उदा. गंगाजल व कच्चे गाय के दूध से अभिषेक, शुद्ध देशी घी का दीपक एवं तुलसी पत्र अर्पण..."
                    className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400 leading-relaxed"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                    <span>✨</span>
                    <span>आध्यात्मिक एवं वास्तु लाभ (Spiritual &amp; Vastu Benefits)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={vedicVastu.vedicBenefits}
                    onChange={(e) => setVedicVastu({ ...vedicVastu, vedicBenefits: e.target.value })}
                    placeholder="उदा. पारिवारिक प्रेम, मानसिक शांति, दांपत्य सामंजस्य और नकारात्मक ऊर्जा का निवारण..."
                    className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400 leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* Product Image Manager with Live Reorder / Shuffle */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-gray-100">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <FaImages className="text-amber-500" />
                    <span>Product Images &amp; Sequence Order</span>
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Image at <strong>#1 (Featured)</strong> is displayed on home page, cards, and Google Shopping. Use arrows or &quot;⭐ Make 1st&quot; to shuffle order.
                  </p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 bg-amber-50 text-amber-700 rounded-full border border-amber-200 self-start sm:self-auto">
                  {gallery.length} {gallery.length === 1 ? "Image" : "Images"} Total
                </span>
              </div>

              {/* Unified Gallery Grid */}
              {gallery.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                  {gallery.map((item, index) => (
                    <div
                      key={item.id}
                      className={`relative rounded-xl overflow-hidden border-2 transition-all shadow-sm bg-gray-50 flex flex-col justify-between ${
                        index === 0
                          ? "border-amber-500 ring-2 ring-amber-300/60 bg-amber-50/20"
                          : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      {/* Image Display */}
                      <div className="relative aspect-square w-full bg-white flex items-center justify-center overflow-hidden">
                        <img
                          src={item.url}
                          alt={`Product View ${index + 1}`}
                          className="w-full h-full object-contain p-2"
                        />
                        {/* Position Badge */}
                        <div className="absolute top-2 left-2 flex items-center gap-1.5 z-10">
                          {index === 0 ? (
                            <span className="bg-amber-500 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-md flex items-center gap-1">
                              ⭐ 1st (Featured)
                            </span>
                          ) : (
                            <span className="bg-gray-900/80 text-white text-xs font-semibold px-2 py-1 rounded-md shadow-md">
                              #{index + 1} View
                            </span>
                          )}
                          {item.type === "new" && (
                            <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                              NEW
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Controls Bar */}
                      <div className="p-2.5 bg-white border-t border-gray-200 flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => handleMoveImage(index, index - 1)}
                            className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed text-gray-800 font-bold flex items-center justify-center text-sm transition cursor-pointer"
                            title="Move Left (Earlier in sequence)"
                          >
                            ◀
                          </button>
                          <button
                            type="button"
                            disabled={index === gallery.length - 1}
                            onClick={() => handleMoveImage(index, index + 1)}
                            className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed text-gray-800 font-bold flex items-center justify-center text-sm transition cursor-pointer"
                            title="Move Right (Later in sequence)"
                          >
                            ▶
                          </button>
                          {index !== 0 && (
                            <button
                              type="button"
                              onClick={() => handleSetFeatured(index)}
                              className="px-2 h-8 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 hover:bg-amber-100 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                              title="Make this image #1 Featured"
                            >
                              ⭐ Make 1st
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveImageItem(index)}
                          className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition text-sm cursor-pointer"
                          title="Remove Image"
                        >
                          <FaTrashAlt />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300 mb-6">
                  No images currently selected. Please upload at least one product image below.
                </div>
              )}

              {/* Upload Drop Area for New Images */}
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-indigo-300 hover:border-indigo-500 bg-indigo-50/30 hover:bg-indigo-50/70 rounded-2xl p-6 cursor-pointer transition-all duration-200 group">
                <FaCloudUploadAlt className="text-4xl text-indigo-500 group-hover:scale-110 duration-200 mb-2" />
                <span className="font-semibold text-indigo-950 text-sm sm:text-base">
                  Click to add more images (Select one or multiple)
                </span>
                <span className="text-xs text-gray-500 mt-1">
                  PNG, JPG, WEBP • Newly added images will appear above and can be shuffled or set as Featured
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>







<button
  type="submit"
  disabled={submitting}
  className={`w-full py-4 rounded-xl font-semibold text-lg transition shadow-lg ${
    submitting ? "bg-gray-400 cursor-not-allowed text-white" : "bg-black text-white hover:bg-gray-800"
  }`}
>
  {submitting ? "Uploading & Updating Images..." : "Update Product"}
</button>





</form>



</div>


</div>


</div>

);

};
const Input = ({label,...props}) => (

  <div>

    <label className="block mb-2 font-semibold text-gray-700">
      {label}
    </label>


    <input

      {...props}

      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-5 py-4 outline-none focus:bg-white focus:ring-2 focus:ring-gray-300 transition"

    />

  </div>

);



export default EditProduct;