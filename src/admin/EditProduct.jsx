import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API, { clearApiCache } from "../api/axios";
import { FALLBACK_PRODUCTS } from "../data/fallbackData";
import RichTextEditor from "../Components/RichTextEditor";
import {
  packProductMetadata,
  unpackProductMetadata,
} from "../utils/productMetadata";
import { formatAdditionalInfo, getStandardizedProduct } from "../utils/productStandardizer";
import { detectCategoryAndSubCategory } from "../utils/categoryResolver";
import { compressImageForUpload } from "../utils/imageOptimizer";
import {
  FaCloudUploadAlt,
  FaTimes,
  FaTrashAlt,
  FaImages,
  FaPlusCircle,
  FaQuestionCircle,
  FaSearch,
} from "react-icons/fa";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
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
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [allSubCategories, setAllSubCategories] = useState([]);
  const [autoDetectedBadge, setAutoDetectedBadge] = useState("");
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
        galleryOrder: gallery.filter((item) => item.type === "existing").map((item) => item.url)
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
      navigate("/admin/dashboard");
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
      Update product details and save changes.
    </p>
  </div>
</div>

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



<div>

<label className="block mb-2 font-semibold text-gray-700">
Details
</label>

<textarea

name="detail"

value={form.detail}

onChange={handleChange}

rows="3"

placeholder="Enter product details"

className="w-full rounded-xl border border-gray-200 bg-gray-50 px-5 py-4 outline-none focus:bg-white focus:ring-2 focus:ring-gray-300"

></textarea>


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

label={<>

Price <span className="text-red-500">*</span>

</>}

name="price"

type="text"

value={form.price}
onChange={handleChange}
placeholder="e.g. 1000, 6/GRAM, 500/carat"
/>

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