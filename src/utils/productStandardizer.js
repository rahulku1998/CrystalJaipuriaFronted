import { STATIC_CATALOG_SLUGS } from "./imageOptimizer.js";
import { formatPricePerUnit } from "./price.js";
import { generateBuiltInContent } from "./aiGenerator.js";

/**
 * Product Data Standardizer for Crystal Jaipuria
 * Normalizes price ranges, unit rates (e.g. 6/GRAM), missing weights & dimensions
 * to industry-standard realistic single pricing and precise specs.
 */

export const STANDARDIZED_SPECS = {
  "australian-jade-chrysoprase-ganesha": {
    price: 28500,
    weight: "1.45 kg",
    size: "7.0 in (H) x 5.2 in (W) x 2.8 in (D)",
    pricePerUnit: "₹28,500",
  },
  "ruby-panchmukhi-ganesha-carving-833": {
    price: 19500,
    weight: "833 Carats (166.6 g)",
    size: "3.2 in (H) x 2.5 in (W) x 1.8 in (D)",
    pricePerUnit: "₹23.4 / carat",
  },
  "milky-quartz-ganesh-statue-with-gold": {
    price: 17800,
    weight: "1.35 kg",
    size: "6.5 in (H) x 4.8 in (W) x 3.0 in (D)",
    pricePerUnit: "₹17,800",
  },
  "natural-hand-carved-rose-quartz-ganesha": {
    price: 6800,
    weight: "850 g",
    size: "4.5 in (H) x 3.5 in (W) x 2.2 in (D)",
    pricePerUnit: "₹6,800",
  },
  "natural-handmade-emerald-ganesha-statue": {
    price: 29500,
    weight: "1420 Carats (284 g)",
    size: "4.2 in (H) x 3.0 in (W) x 2.0 in (D)",
    pricePerUnit: "₹20.7 / carat",
  },
  "ruby-ganesha-2195-carat-hand-carved-ruby": {
    price: 34500,
    weight: "2195 Carats (439 g)",
    size: "5.2 in (H) x 4.0 in (W) x 2.6 in (D)",
    pricePerUnit: "₹15.7 / carat",
  },
  "ruby-ganesha-idol-25-handcrafted-statue": {
    price: 11900,
    weight: "560 Carats (112 g)",
    size: "2.5 in (H) x 1.8 in (W) x 1.4 in (D)",
    pricePerUnit: "₹21.2 / carat",
  },
  "blue-sapphire-shiva-head-handmade": {
    price: 13900,
    weight: "1.15 kg (5750 Carats)",
    size: "5.5 in (H) x 3.8 in (W) x 2.5 in (D)",
    pricePerUnit: "₹13,900",
  },
  "ruby-zoisite-ganesha-statue-hand-carved": {
    price: 14500,
    weight: "1180 Carats (236 g)",
    size: "4.8 in (H) x 3.2 in (W) x 2.2 in (D)",
    pricePerUnit: "₹12.2 / carat",
  },
  "natural-emerald-green-stone-shivling": {
    price: 8900,
    weight: "420 g",
    size: "2.8 in (H) x 3.2 in (L) x 2.0 in (W)",
    pricePerUnit: "₹8,900",
  },
  "breathtaking-natural-hessonite-garnet-shivling": {
    price: 9800,
    weight: "385 g",
    size: "2.6 in (H) x 3.0 in (L) x 1.9 in (W)",
    pricePerUnit: "₹9,800",
  },
  "emerald-ganesh-statue-3625-carat-ganesh": {
    price: 58000,
    weight: "3625 Carats (725 g)",
    size: "6.0 in (H) x 5.0 in (W) x 3.2 in (D)",
    pricePerUnit: "₹16.0 / carat",
  },
  "ruby-ram-darbar-carving": {
    price: 759000,
    weight: "4.85 kg",
    size: "8.5 in (H) x 7.5 in (W) x 3.5 in (D)",
    pricePerUnit: "₹1,56,494 / kg",
  },
  "green-aventurine-lord-shiva": {
    price: 112300,
    weight: "6.4 kg",
    size: "10 in (H) x 7 in (W) x 4.5 in (D)",
    pricePerUnit: "₹17.5 / gram",
  },
  "goddess-tara-in-green-aventurine": {
    price: 61600,
    weight: "4.2 kg",
    size: "10 in (H) x 6 in (W) x 3.8 in (D)",
    pricePerUnit: "₹14.6 / gram",
  },
  "tirupati-balaji-in-tiger-eye": {
    price: 72400,
    weight: "3.6 kg",
    size: "9 in (H) x 5 in (W) x 3.2 in (D)",
    pricePerUnit: "₹20.1 / gram",
  },
  "carving-of-4-horse-bust-together-in-lapis-lazuli": {
    price: 383000,
    weight: "11.2 kg",
    size: "11 in (H) x 14 in (W) x 5.5 in (D)",
    pricePerUnit: "₹34.1 / gram",
  },
  "7-running-horses-in-lapis-lazuli": {
    price: 345800,
    weight: "14.5 kg",
    size: "12 in (H) x 16 in (W) x 6.2 in (D)",
    pricePerUnit: "₹23.8 / gram",
  },
  "tea-set-in-crystal-quartz": {
    price: 111270,
    weight: "2.45 kg",
    size: "Teapot: 5.5 x 7.5 in, 4 Cups: 2.2 x 2.8 in",
    pricePerUnit: "₹45.4 / gram",
  },
  "sodalite-buddha": {
    price: 192000,
    weight: "18.2 kg",
    size: "17 in (H) x 13 in (W) x 7.5 in (D)",
    pricePerUnit: "₹10.5 / gram",
  },
  "ruby-kyanite-buddha": {
    price: 234500,
    weight: "12.6 kg",
    size: "14 in (H) x 8.5 in (W) x 5.2 in (D)",
    pricePerUnit: "₹18.6 / gram",
  },
  "goddess-kali-in-black-obsidian": {
    price: 106000,
    weight: "3.8 kg",
    size: "11 in (H) x 7 in (W) x 3.5 in (D)",
    pricePerUnit: "₹27.8 / gram",
  },
  "special-sphatik-crystal-lingam-for-temple": {
    price: 293000,
    weight: "16.375 kg",
    size: "Lingam 12 in (H) x 5.5 in (W), Base 3 in (H), Total 13 in (H)",
    pricePerUnit: "₹17.9 / gram",
  },
  "laughing-buddha-in-labradorite": {
    price: 87000,
    weight: "4.5 kg",
    size: "10 in (H) x 8 in (W) x 4.2 in (D)",
    pricePerUnit: "₹19.3 / gram",
  },
  "lord-ganesha-in-green-aventurine": {
    price: 109000,
    weight: "6.2 kg",
    size: "13 in (H) x 9 in (W) x 5 in (D)",
    pricePerUnit: "₹17.5 / gram",
  },
  "buddha-in-ruby-kyanite": {
    price: 123000,
    weight: "8.5 kg",
    size: "12 in (H) x 15 in (W) x 5.5 in (D)",
    pricePerUnit: "₹14.4 / gram",
  },
  "lord-parasnath-in-lapis-lazuli": {
    price: 115000,
    weight: "1.25 kg",
    size: "6.5 in (H) x 4 in (W) x 2.5 in (D)",
    pricePerUnit: "₹92 / gram",
  },
  "lord-krishna-in-ruby-zoisite": {
    price: 141000,
    weight: "220 g",
    size: "3 in (H) x 2 in (W) x 1.2 in (D)",
    pricePerUnit: "₹640.9 / gram",
  },
  "red-jade-shree-yantra": { price: 1100, size: "1.6 L × 1.6 B × 1.9 H in", weight: "88 g", pricePerUnit: "₹12.5 / gram" },
  "sunstone-shree-yantra": { price: 1000, size: "1.4 L × 1.4 B × 1.6 H in", weight: "58 g", pricePerUnit: "₹17.2 / gram" },
  "tiger-eye-shree-yantra": { price: 975, size: "1.6 L × 1.6 B × 1.3 H in", weight: "49 g", pricePerUnit: "₹19.9 / gram" },
  "unakite-shree-yantra": { price: 1085, size: "1.2 L × 1.2 B × 1.5 H in", weight: "47 g", pricePerUnit: "₹23.1 / gram" },
  "yellow-jade-shree-yantra": { price: 725, size: "1.6 L × 1.6 W × 1.5 H in", weight: "58 g", pricePerUnit: "₹12.5 / gram" },
  "amethyst-shree-yantra": { price: 1375, size: "1.6 L × 1.6 B × 1.7 H in", weight: "70 g", pricePerUnit: "₹19.6 / gram" },
  "blue-sodalite-shree-yantra": { price: 1020, size: "1.5 L × 1.5 B × 1.5 H in", weight: "51 g", pricePerUnit: "₹20 / gram" },
  "blue-sunstone-shree-yantra": { price: 625, size: "1.3 L × 1.3 B × 1.5 H in", weight: "42 g", pricePerUnit: "₹14.9 / gram" },
  "emerald-shree-yantra-on-lotus": { price: 16275, size: "H 1.7 in; Base Diameter 0.7 in", weight: "174.30 carats (34.86 g)", pricePerUnit: "₹93.4 / carat" },
  "fluorite-shree-yantra": { price: 1560, size: "1.5 L × 1.5 B × 1.7 H in", weight: "78 g", pricePerUnit: "₹20 / gram" },
  "howlite-shree-yantra": { price: 2975, size: "1.6 L × 1.6 B × 2.1 H in", weight: "119 g", pricePerUnit: "₹25 / gram" },
  "labradorite-shree-yantra": { price: 1675, size: "1.7 L × 1.7 B × 1.4 H in", weight: "72 g", pricePerUnit: "₹23.3 / gram" },
  "lapis-lazuli-shree-yantra": { price: 1725, size: "1.6 L × 1.6 B × 1.7 H in", weight: "86 g", pricePerUnit: "₹20.1 / gram" },
  "rose-quartz-kurma-shree-yantra": { price: 2900, size: "3.1 L × 2.1 W × 2.5 H in", weight: "193 g", pricePerUnit: "₹15 / gram" },
  "cats-eye-shree-yantra": { price: 1475, size: "1.2 L × 1.2 B × 1.3 H in", weight: "33 g", pricePerUnit: "₹44.7 / gram" },
  "gomedh-shree-yantra": { price: 2075, size: "1.2 L × 1.2 W × 1.7 H in", weight: "69 g", pricePerUnit: "₹30.1 / gram" },
  "jasper-shree-yantra": { price: 800, size: "1 L × 1 B × 2 H in", weight: "47 g", pricePerUnit: "₹17 / gram" },
  "lapis-lazuli-elephant-idols-set-of-2": { price: 5550, size: "2.6 L × 1.1 W × 2 H in", weight: "225 g", pricePerUnit: "₹24.7 / gram" },
  "sunstone-ganesha": { price: 18350, size: "4.75 L × 3 W × 5.25 H in", weight: "1,223 g", pricePerUnit: "₹15 / gram" },
  "tiger-eye-ganesha-idol": { price: 7200, size: "2.5 L × 1.1 W × 4 H in", weight: "260 g", pricePerUnit: "₹27.7 / gram" },
  "emerald-ganesha-idol": { price: 64300, size: "1.6 L × 1.1 W × 2.7 H in", weight: "102 g / 509.10 carats", pricePerUnit: "₹126.3 / carat" },

  "silver-natural-rose-quartz-stone-shrinath-ji": {
    price: 12000,
    weight: "Approx. 2.5 – 3 kg",
    size: "3.5 in (H) x 2.8 in (W) x 2.0 in (D)",
    pricePerUnit: "₹4 / gram",
  },
  "hand-carved-rose-quartz-ganesha-with-sterling-silver-testing": {
    price: 5800,
    weight: "371 g to 2 kg",
    size: "2 in to 5 inch",
    pricePerUnit: "₹10 / gram",
  },
  "australian-jade-ganesha-carving": {
    price: 500,
    weight: "50 gram to 500 gram",
    size: "2 inch to 7 inch",
    pricePerUnit: "₹4.5 / gram",
  },
  "hand-carved-ruby-ganesha": {
    price: 30,
    weight: "200 carat to 5000 carat",
    size: "2 inch to 5 inch",
    pricePerUnit: "₹30 / carat",
  },
  "natural-ruby-radha-krishna-idol-hand-carved": {
    price: 20300,
    weight: "200 carat to 4500 carat",
    size: "4 inch to 8 inch",
    pricePerUnit: "₹60 / carat",
  },
  "green-jade-ganesha": {
    price: 5200,
    weight: "50 gram to 1 kg",
    size: "2 inch to 7 inch",
    pricePerUnit: "₹4.5 / gram",
  },
  "rose-quartz-ganesha": {
    price: 500,
    weight: "50 gram to 1 kg",
    size: "2 inch to 5 in",
    pricePerUnit: "₹4.5 / gram",
  },
  "crystal-ganesha": {
    price: 25,
    weight: "50 gram to 2 kg",
    size: "2 inch to 5 inch",
    pricePerUnit: "₹50 / gram",
  },
  "blue-sodalite-carved-ganesha-statue": {
    price: 9500,
    weight: "500 gram to 10 kg",
    size: "4 inch to 12 inch",
    pricePerUnit: "₹6 / gram",
  },
  "rose-quartz-ganesha-with-gold-painted": {
    price: 16500,
    weight: "1 kg to 50 kg",
    size: "8 inch to 40 inch",
    pricePerUnit: "₹3 / gram",
  },
  "blue-sodalite-carved-lord-shiva-statue": {
    price: 14000,
    weight: "1 kg to 25 kg",
    size: "5 inch to 20 inch",
    pricePerUnit: "₹10 / gram",
  },
  "natural-blue-sodalite-hanuman-ji-statue": {
    price: 13500,
    weight: "1 kg to 30 kg",
    size: "5 inch to 25 inch",
    pricePerUnit: "₹15 / gram",
  },
  "blue-sodalite-carving-shiva-face-idol": {
    price: 11000,
    weight: "500 gram to 15 kg",
    size: "5 inch to 15 inch",
    pricePerUnit: "₹15 / gram",
  },
  "labradorite-power-mini-shiva-face": {
    price: 2200,
    weight: "200 gram to 50 kg",
    size: "4 inch to 45 inch",
    pricePerUnit: "₹8 / gram",
  },
  "natural-yellow-jade-ganesha-statue": {
    price: 12500,
    weight: "500 gram to 20 kg",
    size: "5 inch to 15 inch",
    pricePerUnit: "₹5 / gram",
  },
  "rose-quartz-bhagwan-mahaveer-statue": {
    price: 14000,
    weight: "1 kg to 50 kg",
    size: "5 inch to 50 inch",
    pricePerUnit: "₹15 / gram",
  },
  "tiger-eye-carving-shiva-statue": {
    price: 16500,
    weight: "500 gram to 25 kg",
    size: "4 inch to 40 inch",
    pricePerUnit: "₹15 / gram",
  },
  "rose-quartz-carved-shree-krishna-ji-idol": {
    price: 21000,
    weight: "5 kg to 100 kg",
    size: "4 inch to 80 inch",
    pricePerUnit: "₹10 / gram",
  },
  "natural-amethyst-gemstone-shiva-face-idol": {
    price: 18000,
    weight: "200 gram to 10 kg",
    size: "3 inch to 10 inch",
    pricePerUnit: "₹15 / gram",
  },
  "green-jade-mahalakshmi-ji-idol": {
    price: 19500,
    weight: "1 kg to 10 kg",
    size: "5 inch to 12 inch",
    pricePerUnit: "₹20 / gram",
  },
  "green-aventurine-parshvanath-ji-statue": {
    price: 9500,
    weight: "1 kg to 50 kg",
    size: "5 inch to 50 inch",
    pricePerUnit: "₹10 / gram",
  },
  "green-jade-goddess-maa-saraswati-carving": {
    price: 24000,
    weight: "1 kg to 20 kg",
    size: "5 inch to 20 inch",
    pricePerUnit: "₹15 / gram",
  },
  "smokey-quartz-crystal-shiva-face-idol": {
    price: 16500,
    weight: "200 gram to 2 kg",
    size: "5 inch to 15 inch",
    pricePerUnit: "₹17 / gram",
  },
  "green-jade-radha-krishna-statue-carving": {
    price: 38000,
    weight: "5 kg to 50 kg",
    size: "15 inch to 40 inch",
    pricePerUnit: "₹20 / gram",
  },
  "rose-quartz-shiva-statue-with-gold-painting": {
    price: 28000,
    weight: "1 kg to 70 kg",
    size: "10 inch to 40 inch",
    pricePerUnit: "₹5 / gram",
  },
  "natural-lapis-lazuli-lord-krishna-statue": {
    price: 22000,
    weight: "1 kg to 50 kg",
    size: "8 inch to 20 inch",
    pricePerUnit: "₹21 / gram",
  },
  "natural-lapis-lazuli-shiva-face-carving-idol": {
    price: 24000,
    weight: "500 gram to 50 kg",
    size: "5 inch to 20 inch",
    pricePerUnit: "₹19 / gram",
  },
  "green-jade-shiva-statue-with-gold-panting": {
    price: 4200,
    weight: "5 kg to 100 kg",
    size: "5 inch to 40 inch",
    pricePerUnit: "₹5 / gram",
  },
  "blue-sapphire-carving-shiva-statue": {
    price: 14700,
    weight: "50 carat to 2000 carat",
    size: "2 inch to 6 inch",
    pricePerUnit: "₹50 / carat",
  },
  "green-jade-carved-shree-krishana-statue": {
    price: 5400,
    weight: "10 kg to 80 kg",
    size: "15 inch to 50 inch",
    pricePerUnit: "₹10 / gram",
  },
  "green-jade-carving-shiva-face-statue": {
    price: 37500,
    weight: "1 kg to 50 kg",
    size: "10 in to 50 inch",
    pricePerUnit: "₹5 / gram",
  },
  "black-agate-gemstone-carving-of-ganesh": {
    price: 12000,
    weight: "2 kg to 10 kg",
    size: "5 inch to 15 inch",
    pricePerUnit: "₹5 / gram",
  },
  "crystal-clear-mahvaveer-ji-statue": {
    price: 4200,
    weight: "500 gram to 10 kg",
    size: "7 inch to 29 inch",
    pricePerUnit: "₹100 / gram",
  },
  "green-jade-shivling": {
    price: 4200,
    weight: "20 gram to 500 gram",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹4 / gram",
  },
  "crystal-shivling": {
    price: 4500,
    weight: "20 gram to 500 gram",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹15 / gram",
  },
  "natural-red-jasper-gemstone-shivling": {
    price: 1200,
    weight: "20 gram to 500 gram",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹7 / gram",
  },
  "natural-labradorite-gemstone-shivling": {
    price: 2400,
    weight: "20 gram to 500 gram",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹8 / gram",
  },
  "natural-howlite-gemstone-shivling": {
    price: 1400,
    weight: "20 gram to 500 gram",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹8 / gram",
  },
  "natural-tiger-eye-gemstone-shivling": {
    price: 1800,
    weight: "20 gram to 200 gram",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹9 / gram",
  },
  "natural-opal-stone-shivling": {
    price: 3500,
    weight: "20 gram to 300 gram",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹7 / gram",
  },
  "natural-sphatik-shivling": {
    price: 2500,
    weight: "20 gram to 200 gram",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹20 / gram",
  },
  "clear-crystal-quartz-shivling-with-shiva-face": {
    price: 3800,
    weight: "500 gram to 10 kg",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹25 / gram",
  },
  "pyrite-gemston-shivling": {
    price: 3800,
    weight: "20 gram to 500 gram",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹10 / gram",
  },
  "green-jade-panchmukhi-shivling": {
    price: 3800,
    weight: "1 kg to 10 kg",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹10 / gram",
  },
  "natural-ruby-shivling": {
    price: 8750,
    weight: "20 carat to 1000 carat",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹50 / carat",
  },
  "lapis-lazuli-gemstone-shiva-linga-with-face-of-shiva": {
    price: 2500,
    weight: "500 gram to 10 kg",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹15 / gram",
  },
  "crystal-shree-yantra": {
    price: 5800,
    weight: "50 gram to 2 kg",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹15 / gram",
  },
  "green-jade-shree-yantra": {
    price: 4900,
    weight: "50 gram to 5 kg",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹8 / gram",
  },
  "gemston-ruby-shree-yantra": {
    price: 16800,
    weight: "100 carat to 1000 carat",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹40 / carat",
  },
  "crystal-sphtik-shree-yantra-on-kamal-flower": {
    price: 2000,
    weight: "50 gram to 1 kg",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹10 / gram",
  },
  "amethyst-gemston-angel": {
    price: 350,
    weight: "37 g",
    size: "1 inch to 6 inch",
    pricePerUnit: "",
  },
  "natural-rose-quartz-pair-of-swan": {
    price: 2000,
    weight: "50 gram to 500 gram",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹4.5 / gram",
  },
  "green-jade-elephant-staute": {
    price: 800,
    weight: "100 gram to 500gram",
    size: "1 inch to 6 inch",
    pricePerUnit: "₹6 / gram",
  },
  "gemston-amethyst-diya": {
    price: 250,
    weight: "66 g",
    size: "2.5 Inch",
    pricePerUnit: "",
  },
  "rose-quartz-ganesh-with-silver-work-idol-for-luxury-decor": {
    price: 30000,
    weight: "5 kg to Custom Order",
    size: "10 in to 18 inch",
    pricePerUnit: "₹6 / gram",
  },
  "rose-quartz-ganesh-with-silver-work": {
    price: 30000,
    weight: "5 kg to Custom Order",
    size: "10 in to 18 inch",
    pricePerUnit: "₹6 / gram",
  },
  "green-jade-carved-ganesha-statue-with-silver-gold-work": {
    price: 32000,
    weight: "4 kg to Custom Order",
    size: "8 in to 16 inch",
    pricePerUnit: "₹8 / gram",
  },
  "green-jade-carved-ganesha": {
    price: 32000,
    weight: "4 kg to Custom Order",
    size: "8 in to 16 inch",
    pricePerUnit: "₹8 / gram",
  },
  "durga-devi-ruby-idol-432-carats": {
    price: 110000,
    weight: "432 ct (86.4 g)",
    size: "4.2 in (H) x 3.4 in (L) x 4.1 in (W)",
    pricePerUnit: "₹255 / carat",
    stock: 1
  },
  "durga-devi-ruby-idol": {
    price: 110000,
    weight: "432 ct (86.4 g)",
    size: "4.2 in (H) x 3.4 in (L) x 4.1 in (W)",
    pricePerUnit: "₹255 / carat",
    stock: 1
  },
  "green-aventurine-shankh-648g": {
    price: 12500,
    weight: "648 g",
    size: "5.4 in (H) x 2.9 in (L) x 2.9 in (W)",
    pricePerUnit: "₹19.3 / gram",
  },
  "green-aventurine-shankh": {
    price: 12500,
    weight: "648 g",
    size: "5.4 in (H) x 2.9 in (L) x 2.9 in (W)",
    pricePerUnit: "₹19.3 / gram",
  },
  "nataraja-dancing-shiva-sunstone-idol-22kg": {
    price: 33900,
    weight: "2,214 g (2.21 kg)",
    size: "10.5 in (H) x 6.1 in (L) x 2.6 in (W)",
    pricePerUnit: "₹15.3 / gram",
  },
  "nataraja-dancing-shiva-sunstone-idol": {
    price: 33900,
    weight: "2,214 g (2.21 kg)",
    size: "10.5 in (H) x 6.1 in (L) x 2.6 in (W)",
    pricePerUnit: "₹15.3 / gram",
  },
  "lord-shiva-in-natural-lepidolite-101kg": {
    price: 8600,
    weight: "1,010 g (1.01 kg)",
    size: "5 in (H) x 4.3 in (L) x 2.8 in (W)",
    pricePerUnit: "₹8.5 / gram",
  },
  "shiva-in-lepidolite": {
    price: 8600,
    weight: "1,010 g (1.01 kg)",
    size: "5 in (H) x 4.3 in (L) x 2.8 in (W)",
    pricePerUnit: "₹8.5 / gram",
  },
  "black-agate-diya": {
    price: 4000,
    weight: "95 g",
    size: "3.0 in (L) x 2.2 in (W) x 1.0 in (H)",
    pricePerUnit: "₹4,000",
  },
  "lapis-lazuli-diya": {
    price: 515,
    weight: "105 g",
    size: "3.0 in (L) x 2.2 in (W) x 1.0 in (H)",
    pricePerUnit: "₹515",
  },
  "rose-quartz-diya": {
    price: 600,
    weight: "100 g",
    size: "3.2 in (L) x 2.3 in (W) x 1.0 in (H)",
    pricePerUnit: "₹600",
  },
  "yellow-aventurine-diya": {
    price: 639,
    weight: "95 g",
    size: "3.0 in (L) x 2.2 in (W) x 1.0 in (H)",
    pricePerUnit: "₹639",
  },
  "moonstone-diya": {
    price: 639,
    weight: "105 g",
    size: "3.1 in (L) x 2.2 in (W) x 1.1 in (H)",
    pricePerUnit: "₹639",
  },
  "green-jade-diya": {
    price: 639,
    weight: "95 g",
    size: "3.0 in (L) x 2.2 in (W) x 1.0 in (H)",
    pricePerUnit: "₹639",
  },
  "green-aventurine-diya": {
    price: 499,
    weight: "95 g",
    size: "3.0 in (L) x 2.2 in (W) x 1.0 in (H)",
    pricePerUnit: "₹499",
  },
  "corundum-ruby-gemstone-ganesh-statue": {
    price: 89500,
    weight: "12.5 kg",
    size: "15.0 in (H) x 11.5 in (W) x 6.0 in (D)",
    pricePerUnit: "₹89,500",
  },
  "natural-jade-stone-ganesha-with-arch": {
    price: 82500,
    weight: "5.80 kg",
    size: "14.5 in (H) x 12.0 in (W) x 6.5 in (D)",
    pricePerUnit: "₹82,500",
  },
  "green-jade-stone-ganesha-with-arch": {
    price: 35000,
    weight: "2.85 kg",
    size: "11.0 in (H) x 8.5 in (W) x 4.8 in (D)",
    pricePerUnit: "₹35,000",
  },
  "dark-green-aventurine-ganesha-idol": {
    price: 18000,
    weight: "2.10 kg",
    size: "9.5 in (H) x 7.0 in (W) x 4.2 in (D)",
    pricePerUnit: "₹18,000",
  },
  "lapis-lazuli-ganesha-with-arch": {
    price: 42500,
    weight: "3.20 kg",
    size: "11.5 in (H) x 8.0 in (W) x 4.5 in (D)",
    pricePerUnit: "₹42,500",
  },
  "natural-lapis-lazuli-ganesha-idol": {
    price: 29500,
    weight: "1.55 kg",
    size: "5.7 in (H) x 5.3 in (W) x 3.5 in (D)",
    pricePerUnit: "₹29,500",
  },
  "intricately-carved-wooden-ganesha-shrine": {
    price: 24000,
    weight: "2.40 kg",
    size: "12.0 in (H) x 9.5 in (W) x 5.0 in (D)",
    pricePerUnit: "₹24,000",
  },
};

/**
 * Products that are already ranking well on Google Search & Merchant Center.
 * These are strictly preserved and never auto-modified so their live SEO rankings remain untouched.
 */
export const PROTECTED_RANKING_SLUGS = new Set([
  "rose-quartz-ganesh-with-silver-work-idol-for-luxury-decor",
  "rose-quartz-ganesh-with-silver-work",
  "green-jade-carved-ganesha-statue-with-silver-gold-work",
  "green-jade-carved-ganesha",
  "natural-sphatik-shivling",
  "gemston-ruby-shree-yantra",
  "pyrite-gemston-shivling",
  "natural-rose-quartz-pair-of-swan",
  "gemston-amethyst-diya",
  "clear-crystal-quartz-shivling-with-shiva-face",
  "green-jade-shiva-statue-with-gold-panting",
  "green-jade-panchmukhi-shivling",
  "crystal-sphtik-shree-yantra-on-kamal-flower",
  "black-agate-gemstone-carving-of-ganesh",
  "crystal-clear-mahvaveer-ji-statue",
  "amethyst-gemston-angel",
]);

export const SACRED_SHLOKAS = {
  shivling: {
    shloka: "स्फटिकस्य प्रपूजनात् सर्वकामसमृद्धिः स्यात्।",
    source: "Shiva Purana",
    meaning: "Sacred Shivling worship bestows peace, spiritual vitality, and fulfillment of noble desires.",
  },
  shiva: {
    shloka: "ध्यायेन्नित्यं महेशं रजतगिरिनिभं चारुचंद्रावतंसम्।",
    source: "Dhyana Shloka",
    meaning: "Meditate upon Lord Shiva, serene like a silver peak, radiating supreme consciousness.",
  },
  "shree-yantra": {
    shloka: "ॐ श्रीं ह्रीं क्लीं त्रिभुवन महालक्ष्म्यै अस्मांक दारिद्र्य नाशय नाशय प्रसीद प्रसीद।",
    source: "Lakshmi Suktam",
    meaning: "Invoking supreme Mahalakshmi to dispel lack and usher continuous abundance and grace.",
  },
  ganesha: {
    shloka: "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥",
    source: "Ganapati Dhyanam",
    meaning: "Salutations to Lord Ganesha, remover of obstacles and harbinger of success.",
  },
  krishna: {
    shloka: "वसुदेवसुतं देवं कंसचाणूरमर्दनम्। देवकीपरमानन्दं कृष्णं वन्दे जगद्गुरुम्॥",
    source: "Gita Dhyanam",
    meaning: "Salutations to Lord Krishna, the supreme divine guide, radiating joy and wisdom.",
  },
  shrinathji: {
    shloka: "श्री कृष्णः शरणं मम । अधरं मधुरं वदनं मधुरं नयनं मधुरं हसितं मधुरम् ॥",
    source: "Vallabhacharya - Madhurashtakam",
    meaning: "Lord Krishna is my supreme refuge. Sweet is His divine countenance, sweet His grace, and sweet His boundless compassion.",
  },
  jain: {
    shloka: "नमो अरिहंताणं नमो सिद्धाणं नमो आयरियाणं। नमो उवज्झायाणं नमो लोए सव्व साहूणं॥",
    source: "Ṇamōkāra Mahamantra",
    meaning: "Universal veneration to the enlightened conquerors, teachers, and seekers of Ahimsa.",
  },
  durga: {
    shloka: "सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके। शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥",
    source: "Devi Mahatmyam",
    meaning: "Salutations to Maa Durga, the auspicious of all auspiciousness, fulfilling all righteous pursuits.",
  },
  shankh: {
    shloka: "त्वं पुरा सागरोत्पन्नो विष्णूना विधृतः करे। निर्मितः सर्वदेवैश्च पाञ्चजन्य नमोऽस्तु ते॥",
    source: "Varaha Purana",
    meaning: "Born of the cosmic ocean and held in the sacred hand of Lord Vishnu, salutations to the divine Conch.",
  },
};

export const getSacredShloka = (nameOrSlug = "") => {
  const text = (nameOrSlug || "").toLowerCase();
  if (text.includes("shivling") || text.includes("lingam") || text.includes("shiva-linga")) return SACRED_SHLOKAS.shivling;
  if (text.includes("shree yantra") || text.includes("shree-yantra") || text.includes("meru")) return SACRED_SHLOKAS["shree-yantra"];
  if (text.includes("ganesh") || text.includes("ganpati")) return SACRED_SHLOKAS.ganesha;
  if (text.includes("shrinath") || text.includes("shree nath") || text.includes("nathji")) return SACRED_SHLOKAS.shrinathji;
  if (text.includes("krishna") || text.includes("krishana") || text.includes("radha")) return SACRED_SHLOKAS.krishna;
  if (text.includes("durga") || text.includes("devi") || text.includes("shakti")) return SACRED_SHLOKAS.durga;
  if (text.includes("shankh") || text.includes("conch")) return SACRED_SHLOKAS.shankh;
  if (text.includes("shiva") || text.includes("shiv") || text.includes("nataraja")) return SACRED_SHLOKAS.shiva;
  if (text.includes("mahvaveer") || text.includes("mahaveer") || text.includes("jain")) return SACRED_SHLOKAS.jain;
  return null;
};

/**
 * Format and convert any Additional Information string or HTML into standard bullet points
 * with bold labels (e.g. <strong>Color :</strong> White, <strong>Weight :</strong> 500 Gram)
 */
export const formatAdditionalInfo = (inputHtmlOrText, product = {}) => {
  const slug = (product.slug || "").toLowerCase().trim();
  const spec = STANDARDIZED_SPECS[slug] || {};

  const cleanWeight = product.weight || spec.weight || "";
  const cleanSize = product.size || spec.size || "";
  const cleanDimensions = product.dimensions || spec.dimensions || "";

  if (
    !inputHtmlOrText ||
    inputHtmlOrText.trim().length < 5 ||
    inputHtmlOrText.toLowerCase().includes("all the size and weight")
  ) {
    // Generate clean comprehensive default bullet specs
    const name = product.name || "Handcrafted Gemstone Artifact";
    const category = product.categoryId?.name || "Natural Gemstones";
    return `
<ul class="space-y-2.5 list-disc pl-5 text-gray-700 leading-relaxed font-normal">
  <li><strong class="font-bold text-gray-900">Product Name :</strong> ${name}</li>
  <li><strong class="font-bold text-gray-900">Brand &amp; Manufacturer :</strong> Crystal Jaipuria, Jaipur (est. 1989)</li>
  <li><strong class="font-bold text-gray-900">Category :</strong> ${category}</li>
  ${cleanWeight ? `<li><strong class="font-bold text-gray-900">Weight :</strong> ${cleanWeight}</li>` : ""}
  ${cleanSize ? `<li><strong class="font-bold text-gray-900">Size :</strong> ${cleanSize}</li>` : ""}
  ${cleanDimensions ? `<li><strong class="font-bold text-gray-900">Dimensions :</strong> ${cleanDimensions}</li>` : ""}
  <li><strong class="font-bold text-gray-900">Material :</strong> 100% Certified Pure Natural Gemstone</li>
  <li><strong class="font-bold text-gray-900">Surface Finish :</strong> Highly Polished, Smooth &amp; Lustrous</li>
  <li><strong class="font-bold text-gray-900">Craftsmanship :</strong> Hand-Carved with Vedic Shilpa Shastra Precision</li>
  <li><strong class="font-bold text-gray-900">Suitable For :</strong> Home Temple, Pooja Room, Meditation Altar, Vastu &amp; Gifting</li>
  <li><strong class="font-bold text-gray-900">Country of Origin :</strong> Jaipur, Rajasthan, India</li>
  <li><strong class="font-bold text-gray-900">Packaging :</strong> Secure, Multi-Layer Shockproof Packaging for Worldwide Shipping</li>
</ul>
    `.trim();
  }

  // Parse existing content
  let text = inputHtmlOrText
    .replace(/<\/?(div|p|li|tr|br\s*\/?)>/gi, "\n")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/<[^>]+>/g, ""); // Strip remaining tags

  const rawLines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const items = [];
  const seenKeys = new Set();

  for (const line of rawLines) {
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0 && colonIdx < 40) {
      let key = line.substring(0, colonIdx).trim();
      let val = line.substring(colonIdx + 1).trim();

      // Normalize key capitalization
      key = key.replace(/\b\w/g, (c) => c.toUpperCase());

      // Key specific normalizations
      if (key.toLowerCase() === "colour") key = "Color";
      if (key.toLowerCase() === "craftmanship") key = "Craftsmanship";
      if (
        key.toLowerCase() === "usage/application" ||
        key.toLowerCase() === "usage / application"
      ) {
        key = "Usage & Application";
      }

      if (key.toLowerCase().includes("weight") && cleanWeight) {
        val = cleanWeight;
      }
      if ((key.toLowerCase().includes("size") || key.toLowerCase().includes("dimension")) && cleanSize) {
        val = cleanSize;
      }

      if (val && !seenKeys.has(key.toLowerCase())) {
        items.push({ key, val });
        seenKeys.add(key.toLowerCase());
      }
    } else {
      const cleanLine = line.replace(/^[•\-*\s\d.]+/, "").trim();
      if (cleanLine && cleanLine.length > 2) {
        items.push({ key: "", val: cleanLine });
      }
    }
  }

  // Ensure weight and size from standardizer are included if missing
  if (cleanWeight && !seenKeys.has("weight")) {
    items.push({ key: "Weight", val: cleanWeight });
    seenKeys.add("weight");
  }
  if (cleanSize && !seenKeys.has("size") && !seenKeys.has("dimensions")) {
    items.push({ key: "Size", val: cleanSize });
    seenKeys.add("size");
  }
  if (cleanDimensions && !seenKeys.has("dimensions") && cleanDimensions !== cleanSize) {
    items.push({ key: "Dimensions", val: cleanDimensions });
    seenKeys.add("dimensions");
  }
  if (!seenKeys.has("brand") && !seenKeys.has("brand & manufacturer")) {
    items.push({ key: "Brand & Manufacturer", val: "Crystal Jaipuria, Jaipur (est. 1989)" });
    seenKeys.add("brand");
  }
  if (!seenKeys.has("consecration & energization") && !seenKeys.has("pran pratishtha")) {
    items.push({
      key: "Consecration & Energization",
      val: "Purified with sacred Gangajal and energized prior to shockproof dispatch."
    });
    seenKeys.add("consecration & energization");
  }
  if (!seenKeys.has("natural stone note") && !seenKeys.has("stone authenticity")) {
    items.push({
      key: "Natural Stone Note",
      val: "100% Earth-mined gemstone with characteristic mineral fingerprints (0% synthetic glass/resin)."
    });
    seenKeys.add("natural stone note");
  }

  if (items.length === 0) {
    return inputHtmlOrText;
  }

  return `
<ul class="space-y-2.5 list-disc pl-5 text-gray-700 leading-relaxed font-normal">
${items
  .map((item) => {
    if (item.key) {
      return `  <li><strong class="font-bold text-gray-900">${item.key} :</strong> ${item.val}</li>`;
    }
    return `  <li>${item.val}</li>`;
  })
  .join("\n")}
</ul>
  `.trim();
};

export const STANDARDIZED_NAMES = {
  "australian-jade-chrysoprase-ganesha": "Natural Australian Jade Chrysoprase Ganesha Statue with Arch",
  "ruby-panchmukhi-ganesha-carving-833": "Natural Ruby Panchmukhi Ganesha Carving (833 Carats)",
  "milky-quartz-ganesh-statue-with-gold": "Natural Milky Quartz Ganesh Statue with 24K Gold Foil Painting",
  "natural-hand-carved-rose-quartz-ganesha": "Natural Hand Carved Rose Quartz Ganesha Gemstone Statue",
  "natural-handmade-emerald-ganesha-statue": "Natural Handmade Emerald Ganesha Gemstone Statue (1420 Carats)",
  "ruby-ganesha-2195-carat-hand-carved-ruby": "Natural Ruby Ganesha 2195 Carat Hand Carved Gemstone Statue",
  "ruby-ganesha-idol-25-handcrafted-statue": "Handcrafted Natural Ruby Ganesha Idol 2.5 Inch Gemstone Statue",
  "blue-sapphire-shiva-head-handmade": "Natural Blue Sapphire Shiva Head Handmade Gemstone Sculpture",
  "ruby-zoisite-ganesha-statue-hand-carved": "Hand Carved Ruby Zoisite Ganesha Gemstone Statue with Floral Arch",
  "natural-emerald-green-stone-shivling": "Natural Emerald Green Stone Shivling for Jalabhishek & Home Temple",
  "breathtaking-natural-hessonite-garnet-shivling": "Natural Hessonite Garnet (Gomed) Shivling for Rahu Shanti & Pooja",
  "emerald-ganesh-statue-3625-carat-ganesh": "Museum Grade Natural Emerald Ganesh Statue (3625 Carats)",
  "green-aventurine-diya": "Natural Green Aventurine Diya for Mandir Pooja",
  "green-jade-diya": "Natural Green Jade Diya for Mandir Pooja",
  "moonstone-diya": "Natural Moonstone Diya for Mandir Pooja",
  "yellow-aventurine-diya": "Natural Yellow Aventurine Diya for Mandir Pooja",
  "rose-quartz-diya": "Natural Rose Quartz Diya for Mandir Pooja",
  "lapis-lazuli-diya": "Natural Lapis Lazuli Diya for Mandir Pooja",
  "black-agate-diya": "Natural Black Agate Diya for Mandir Pooja",
  "emerald-ganesha-idol": "Natural Emerald (Panna) Ganesha Idol for Prosperity",
  "tiger-eye-ganesha-idol": "Natural Tiger Eye Ganesha Idol for Home Temple & Vastu",
  "sunstone-ganesha": "Natural Sunstone Ganesha Idol for Success & Vitality",
  "lapis-lazuli-elephant-idols-set-of-2": "Natural Lapis Lazuli Elephant Idols – Set of 2 for Vastu",
  "jasper-shree-yantra": "Natural Red Jasper Shree Yantra 3D Meru for Stability",
  "gomedh-shree-yantra": "Natural Hessonite Garnet (Gomedh) Shree Yantra 3D Meru",
  "cats-eye-shree-yantra": "Natural Cat's Eye (Lehsuniya) Shree Yantra 3D Meru",
  "rose-quartz-kurma-shree-yantra": "Natural Rose Quartz Kurma Shree Yantra 3D Meru on Tortoise",
  "lapis-lazuli-shree-yantra": "Natural Lapis Lazuli Shree Yantra 3D Meru for Wisdom",
  "labradorite-shree-yantra": "Natural Labradorite Shree Yantra 3D Meru with Blue Flash",
  "howlite-shree-yantra": "Natural White Howlite Shree Yantra 3D Meru for Peace",
  "fluorite-shree-yantra": "Natural Rainbow Fluorite Shree Yantra 3D Meru",
  "emerald-shree-yantra-on-lotus": "Natural Emerald (Panna) Shree Yantra on Lotus 3D Meru",
  "blue-sunstone-shree-yantra": "Natural Blue Sunstone Shree Yantra 3D Meru for Ambition",
  "blue-sodalite-shree-yantra": "Natural Blue Sodalite Shree Yantra 3D Meru for Harmony",
  "amethyst-shree-yantra": "Natural Amethyst Shree Yantra 3D Meru for Crown Chakra",
  "yellow-jade-shree-yantra": "Natural Yellow Jade Shree Yantra 3D Meru for Prosperity",
  "unakite-shree-yantra": "Natural Unakite Shree Yantra 3D Meru for Heart & Vision",
  "tiger-eye-shree-yantra": "Natural Tiger Eye Shree Yantra 3D Meru for Wealth & Protection",
  "sunstone-shree-yantra": "Natural Sunstone Shree Yantra 3D Meru for Solar Energy",
  "red-jade-shree-yantra": "Natural Red Jade Shree Yantra 3D Meru for Wealth & Vastu",
  "amethyst-gemston-angel": "Natural Amethyst Gemstone Guardian Angel for Reiki Healing",
  "crystal-clear-mahvaveer-ji-statue": "Crystal Clear Quartz Bhagwan Mahaveer Ji Statue (Jain Tirthankara)",
  "gemston-amethyst-diya": "Natural Amethyst Gemstone Diya for Mandir Pooja",
  "black-agate-gemstone-carving-of-ganesh": "Natural Black Agate (Hakik) Ganesha Idol Statue (2 kg, 8 in)",
  "crystal-sphtik-shree-yantra-on-kamal-flower": "Natural Sphatik Shree Yantra on Lotus Flower 3D Meru",
  "green-jade-carving-shiva-face-statue": "Natural Green Jade Carved Shiva Face Idol (5 Inch, 1 kg)",
  "lapis-lazuli-gemstone-shiva-linga-with-face-of-shiva": "Natural Lapis Lazuli Shiva Linga with Shiva Face (Mukhalingam)",
  "green-jade-elephant-staute": "Natural Green Jade Elephant Statue for Vastu & Strength",
  "natural-ruby-shivling": "Natural Ruby (Manik) Gemstone Shivling for Mandir Jalabhishek",
  "green-jade-panchmukhi-shivling": "Natural Green Jade Stone Panchmukhi Shivling (5 Faces)",
  "pyrite-gemston-shivling": "Natural Golden Pyrite Gemstone Shivling for Wealth & Jalabhishek",
  "green-jade-carved-shree-krishana-statue": "Natural Green Jade Carved Shree Krishna Statue (Murli Manohar)",
  "blue-sapphire-carving-shiva-statue": "Natural Blue Sapphire Carving Shiva Statue (400 g Certified)",
  "gemston-ruby-shree-yantra": "Natural Gemstone Ruby Shree Yantra 3D Meru for Mahalakshmi",
  "natural-rose-quartz-pair-of-swan": "Natural Rose Quartz Pair of Swans (Hamsa Love Birds) Vastu",
  "green-jade-shiva-statue-with-gold-panting": "Natural Green Jade Shiva Statue with 24K Gold Leaf Painting",
  "clear-crystal-quartz-shivling-with-shiva-face": "Natural Clear Quartz Shivling with Shiva Face (Sphatik Mukhalingam)",
  "natural-sphatik-shivling": "100% Certified Natural Sphatik Shivling for Home Temple",
  "natural-opal-stone-shivling": "Certified Natural Opal Stone Shivling (Upal Ratna Lingam)",
  "natural-lapis-lazuli-shiva-face-carving-idol": "Natural Lapis Lazuli Shiva Face Carving Idol for Home Temple",
  "natural-lapis-lazuli-lord-krishna-statue": "Natural Lapis Lazuli Lord Krishna Statue (Banke Bihari)",
  "natural-tiger-eye-gemstone-shivling": "Natural Tiger Eye Gemstone Shivling for Home Temple & Jalabhishek",
  "natural-howlite-gemstone-shivling": "Natural White Howlite Gemstone Shivling for Home Temple",
  "rose-quartz-shiva-statue-with-gold-painting": "Natural Rose Quartz Shiva Statue with 24K Gold Painting",
  "natural-labradorite-gemstone-shivling": "Natural Labradorite Gemstone Shivling with Peacock Blue Flash",
  "green-jade-radha-krishna-statue-carving": "Natural Green Jade Radha Krishna Statue Carving (5 kg, 15 in)",
  "smokey-quartz-crystal-shiva-face-idol": "Natural Smokey Quartz Crystal Shiva Face Idol (1.1 kg)",
  "green-jade-goddess-maa-saraswati-carving": "Natural Green Jade Goddess Maa Saraswati Carving (Veena & Hamsa)",
  "green-aventurine-parshvanath-ji-statue": "Natural Green Aventurine Lord Parshvanath Ji Statue (Jain Idol)",
  "green-jade-mahalakshmi-ji-idol": "Natural Green Jade Goddess Mahalakshmi Ji Idol for Mandir Pooja",
  "natural-amethyst-gemstone-shiva-face-idol": "Natural Amethyst Gemstone Shiva Face Idol for Home Temple",
  "rose-quartz-carved-shree-krishna-ji-idol": "Natural Rose Quartz Carved Shree Krishna Ji Idol",
  "tiger-eye-carving-shiva-statue": "Natural Tiger Eye Carving Shiva Statue for Home Temple & Vastu",
  "rose-quartz-bhagwan-mahaveer-statue": "Natural Rose Quartz Bhagwan Mahaveer Statue (Jain Tirthankara)",
  "natural-yellow-jade-ganesha-statue": "Natural Yellow Jade Ganesha Statue for Home Temple & Vastu",
  "labradorite-power-mini-shiva-face": "Natural Labradorite Mini Shiva Face Idol with Iridescent Blue Flash",
  "blue-sodalite-carving-shiva-face-idol": "Natural Blue Sodalite Carving Shiva Face Idol for Home Temple",
  "natural-red-jasper-gemstone-shivling": "Natural Red Jasper Gemstone Shivling for Home Temple & Jalabhishek",
  "natural-blue-sodalite-hanuman-ji-statue": "Natural Blue Sodalite Hanuman Ji Statue for Home Temple & Vastu",
  "blue-sodalite-carved-lord-shiva-statue": "Natural Blue Sodalite Carved Lord Shiva Statue (1.2 kg)",
  "rose-quartz-ganesha-with-gold-painted": "Natural Rose Quartz Ganesha with 24K Gold Painted Work",
  "blue-sodalite-carved-ganesha-statue": "Natural Blue Sodalite Carved Ganesha Statue for Mandir Pooja",
  "crystal-shivling": "Original 100% Certified Sphatik Shivling (Clear Quartz Lingam)",
  "crystal-ganesha": "Natural Clear Crystal Quartz (Sphatik) Ganesha Idol",
  "green-jade-shivling": "Natural Green Jade Shivling for Jalabhishek & Vastu",
  "green-jade-shree-yantra": "Natural Green Jade Shree Yantra 3D Meru for Wealth & Kuber",
  "rose-quartz-ganesha": "Natural Hand Carved Rose Quartz Ganesha Idol (370 g)",
  "green-jade-ganesha": "Natural Green Jade Ganesha Idol for Prosperity & Good Fortune",
  "crystal-shree-yantra": "Natural Sphatik (Clear Quartz) Shree Yantra 3D Meru",
  "natural-ruby-radha-krishna-idol-hand-carved": "Natural Ruby Radha Krishna Idol Hand Carved for Home Temple (616 g)",
  "hand-carved-ruby-ganesha": "Hand Carved Natural Ruby Ganesha Gemstone Statue",
  "australian-jade-ganesha-carving": "Australian Jade Ganesha Carving for Prosperity & Vastu (462 g)",
  "hand-carved-rose-quartz-ganesha-with-sterling-silver-testing": "Hand Carved Rose Quartz Ganesha with 925 Sterling Silver Work",
  "green-jade-carved-ganesha-statue-with-silver-gold-work": "Green Jade Carved Ganesha Statue with 925 Silver & 24K Gold Work",
  "rose-quartz-ganesh-with-silver-work-idol-for-luxury-decor": "Rose Quartz Ganesh with 925 Silver Work for Luxury Decor",
  "shiva-in-lepidolite": "Natural Lepidolite Lord Shiva Statue for Rahu Peace & Vastu",
  "nataraja-dancing-shiva-sunstone-idol": "Natural Sunstone Nataraja Dancing Shiva Idol (10.5 Inch)",
  "green-aventurine-shankh": "Natural Green Aventurine Shankh (Sacred Vastu Conch Shell)",
  "durga-devi-ruby-idol": "Natural Ruby Durga Devi Idol (Simhavahini Lion Carving)",
  "ruby-kyanite-buddha": "Natural Ruby in Kyanite Meditating Buddha Statue (12.6 kg)",
  "sodalite-buddha": "Natural Blue Sodalite Buddha Statue for Meditation (18.2 kg)",
  "tea-set-in-crystal-quartz": "Handcrafted Natural Crystal Quartz Tea Set (Teapot & 4 Cups)",
  "7-running-horses-in-lapis-lazuli": "7 Running Horses Sculpture in Natural Lapis Lazuli for Vastu",
  "carving-of-4-horse-bust-together-in-lapis-lazuli": "Exquisite Carving of 4 Horse Bust Together in Lapis Lazuli",
  "tirupati-balaji-in-tiger-eye": "Natural Tiger Eye Tirupati Balaji Murti (3.6 kg Handcrafted)",
  "goddess-tara-in-green-aventurine": "Goddess Green Tara Statue in Natural Green Aventurine (4.2 kg)",
  "green-aventurine-lord-shiva": "Natural Green Aventurine Lord Shiva Statue (6.4 kg, 10 in)",
  "ruby-ram-darbar-carving": "Natural Ruby Ram Darbar Carving (Ram Sita Lakshman Hanuman 4.85 kg)",
  "lord-krishna-in-ruby-zoisite": "Divine Lord Krishna Statue in Natural Ruby Zoisite (Anyolite)",
  "lord-parasnath-in-lapis-lazuli": "Natural Lapis Lazuli Lord Parasnath (Parshvanath) Ji Statue",
  "buddha-in-ruby-kyanite": "Natural Ruby in Kyanite Meditating Buddha Statue (8.5 kg)",
  "lord-ganesha-in-green-aventurine": "Natural Green Aventurine Lord Ganesha Idol for Prosperity",
  "laughing-buddha-in-labradorite": "Natural Labradorite Laughing Buddha Statue (4.5 kg)",
  "special-sphatik-crystal-lingam-for-temple": "Monumental 16.3 kg Natural Sphatik Crystal Lingam for Temple",
  "goddess-kali-in-black-obsidian": "Natural Black Obsidian Goddess Kali Statue for Protection",
  "intricately-carved-wooden-ganesha-shrine": "Intricately Carved Wooden Ganesha Shrine & Temple Sculpture (12 in)",
  "natural-lapis-lazuli-ganesha-idol": "Natural Lapis Lazuli Ganesha Idol (1.55 kg Hand-Carved)",
  "lapis-lazuli-ganesha-with-arch": "Hand-Carved Lapis Lazuli Ganesha with Arch (Prabhavali 3.2 kg)",
  "dark-green-aventurine-ganesha-idol": "Dark Green Aventurine Ganesha Idol (2.1 kg Handcrafted)",
  "green-jade-stone-ganesha-with-arch": "Green Jade Stone Ganesha with Arch (11 in, 2.85 kg)",
  "natural-jade-stone-ganesha-with-arch": "Natural Green Jade Stone Ganesha with Arch (5.8 kg Masterpiece)",
  "corundum-ruby-gemstone-ganesh-statue": "Natural Corundum Ruby Gemstone Ganesh Statue (12.5 kg)",
  "silver-natural-rose-quartz-stone-shrinath-ji": "Natural Rose Quartz Shrinath Ji Idol with 925 Silver Artistry (2.5 kg)"
};

export const MULTI_IMAGE_SLUGS = new Set([
  "australian-jade-chrysoprase-ganesha",
  "ruby-panchmukhi-ganesha-carving-833",
  "milky-quartz-ganesh-statue-with-gold",
  "natural-hand-carved-rose-quartz-ganesha",
  "natural-handmade-emerald-ganesha-statue",
  "ruby-ganesha-2195-carat-hand-carved-ruby",
  "ruby-ganesha-idol-25-handcrafted-statue",
  "blue-sapphire-shiva-head-handmade",
  "ruby-zoisite-ganesha-statue-hand-carved",
  "natural-emerald-green-stone-shivling",
  "breathtaking-natural-hessonite-garnet-shivling",
  "emerald-ganesh-statue-3625-carat-ganesh",
  "amethyst-gemston-angel",
  "blue-sapphire-carving-shiva-statue",
  "clear-crystal-quartz-shivling-with-shiva-face",
  "crystal-clear-mahvaveer-ji-statue",
  "crystal-sphtik-shree-yantra-on-kamal-flower",
  "gemston-amethyst-diya",
  "gemston-ruby-shree-yantra",
  "green-aventurine-parshvanath-ji-statue",
  "green-jade-carved-shree-krishana-statue",
  "green-jade-goddess-maa-saraswati-carving",
  "green-jade-mahalakshmi-ji-idol",
  "green-jade-radha-krishna-statue-carving",
  "green-jade-shiva-statue-with-gold-panting",
  "mahalakshmi-idol-in-natural-columbian-green-jade",
  "natural-amethyst-gemstone-shiva-face-idol",
  "natural-howlite-gemstone-shivling",
  "natural-labradorite-gemstone-shivling",
  "natural-lapis-lazuli-lord-krishna-statue",
  "natural-lapis-lazuli-shiva-face-carving-idol",
  "natural-opal-stone-shivling",
  "natural-rose-quartz-pair-of-swan",
  "natural-ruby-shivling",
  "natural-sphatik-shivling",
  "natural-tiger-eye-gemstone-shivling",
  "pyrite-gemston-shivling",
  "rose-quartz-carved-shree-krishan-ji-idol",
  "rose-quartz-carved-shree-krishna-ji-idol",
  "rose-quartz-shiva-statue-with-gold-painting",
  "smokey-quartz-crystal-shiva-face-idol",
  "durga-devi-ruby-idol",
  "durga-devi-ruby-idol-432-carats",
  "green-aventurine-shankh",
  "green-aventurine-shankh-648g",
  "nataraja-dancing-shiva-sunstone-idol",
  "nataraja-dancing-shiva-sunstone-idol-22kg",
  "shiva-in-lepidolite",
  "lord-shiva-in-natural-lepidolite-101kg",
  "lord-shiva-in-natural-lepidolite",
  "goddess-kali-in-black-obsidian",
  "special-sphatik-crystal-lingam-for-temple",
  "laughing-buddha-in-labradorite",
  "lord-ganesha-in-green-aventurine",
  "buddha-in-ruby-kyanite",
  "lord-parasnath-in-lapis-lazuli",
  "lord-krishna-in-ruby-zoisite"
]);

/**
 * Standardize any product object with clean single pricing, specs, and gallery images
 */
export const getStandardizedProduct = (product) => {
  if (!product) return product;

  const slug = (product.slug || "").toLowerCase().trim();
  const spec = STANDARDIZED_SPECS[slug];
  let cleanName = STANDARDIZED_NAMES[slug] || product.name || "";

  // Strip outdated single weight/dimension strings in trailing parentheses like (4.2 Inch, 462 g)
  cleanName = cleanName
    .replace(/\s*\([^\)]*?(?:g|kg|inch|cm|mm|[0-9])[^\)]*?\)/gi, "")
    .replace(/\s*-\s*testing\b/gi, "")
    .replace(/\btesting\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  let standardizedPrice = spec?.price !== undefined && spec?.price !== "" ? spec.price : product.price;
  let standardizedWeight = spec?.weight !== undefined && spec?.weight !== "" ? spec.weight : product.weight;
  let standardizedSize = spec?.size !== undefined && spec?.size !== "" ? spec.size : product.size;
  let standardizedPricePerUnit = spec?.pricePerUnit !== undefined && spec?.pricePerUnit !== ""
    ? spec.pricePerUnit
    : formatPricePerUnit(product.pricePerUnit, standardizedPrice, standardizedWeight);

  const dimensions = spec?.dimensions || product.dimensions || standardizedSize;
  const builtIn = generateBuiltInContent(
    cleanName,
    product.categoryId?.name || "",
    standardizedWeight,
    standardizedSize,
    dimensions
  );

  let formattedAdditionalInfo = formatAdditionalInfo(product.additionalInfo || builtIn.additionalInfo, {
    ...product,
    name: cleanName,
    slug,
    weight: standardizedWeight,
    size: standardizedSize,
    dimensions,
  });

  let productFaqs = product.faqs;
  if (typeof productFaqs === "string") {
    try {
      productFaqs = JSON.parse(productFaqs);
    } catch {
      productFaqs = [];
    }
  }
  if (!Array.isArray(productFaqs) || productFaqs.length === 0) {
    const faqMatch = String(product.additionalInfo || "").match(/<!-- FAQS_JSON:([\s\S]*?)-->/);
    if (faqMatch && faqMatch[1]) {
      try {
        productFaqs = JSON.parse(faqMatch[1]);
      } catch {}
    }
  }
  if (!Array.isArray(productFaqs) || productFaqs.length === 0) {
    productFaqs = builtIn.faqs;
  }

  if (!formattedAdditionalInfo.includes("<!-- FAQS_JSON:") && productFaqs && productFaqs.length > 0) {
    formattedAdditionalInfo += `\n<!-- FAQS_JSON:${JSON.stringify(productFaqs)} -->`;
  }
  if (!formattedAdditionalInfo.includes("<!-- SEO_META:")) {
    formattedAdditionalInfo += `\n<!-- SEO_META:${JSON.stringify({
      metaTitle: product.metaTitle || builtIn.metaTitle,
      metaDescription: product.metaDescription || builtIn.metaDescription,
      heading: cleanName
    })} -->`;
  }

  let cleanDescription = product.description;
  if (!cleanDescription || cleanDescription.trim().length < 60 || !cleanDescription.includes("<table")) {
    cleanDescription = builtIn.fullDescription;
  }
  if (slug === "natural-opal-stone-shivling" && cleanDescription) {
    cleanDescription = cleanDescription
      .replace(/Natural Sphatik \(100% Certified Clear Quartz\)/gi, "Certified Natural Opal Stone (Upal Gemstone)")
      .replace(/Natural Sphatik/gi, "Natural Opal Stone")
      .replace(/100% Certified Clear Quartz/gi, "100% Certified Natural Opal Stone")
      .replace(/Clear Quartz/gi, "Opal Gemstone")
      .replace(/Sphatik/gi, "Opal Stone");
  }

  if (cleanDescription) {
    if (standardizedWeight) {
      cleanDescription = cleanDescription
        .replace(/(Estimated\s*Weight\s*<\/td>\s*<td[^>]*>).*?(<\/td>)/gis, `$1${standardizedWeight}$2`)
        .replace(/(<strong>\s*Estimated\s*Weight\s*:\s*<\/strong>\s*)[^<\n]+/gi, `$1${standardizedWeight}`);
    }
    if (standardizedSize) {
      cleanDescription = cleanDescription
        .replace(/(Size\s*(&amp;|&)\s*Dimensions\s*<\/td>\s*<td[^>]*>).*?(<\/td>)/gis, `$1${standardizedSize}$3`)
        .replace(/(<strong>\s*Size\s*(&amp;|&)\s*Dimensions\s*:\s*<\/strong>\s*)[^<\n]+/gi, `$1${standardizedSize}`);
    }

    // 1. Fix Labradorite products showing Sphatik
    if (slug.includes("labradorite")) {
      cleanDescription = cleanDescription
        .replace(/Natural Sphatik \(100% Certified Clear Quartz\)/gi, "Natural Labradorite Gemstone")
        .replace(/Natural Sphatik/gi, "Natural Labradorite")
        .replace(/100% Certified Clear Quartz/gi, "100% Certified Natural Labradorite")
        .replace(/Clear Quartz/gi, "Labradorite Gemstone")
        .replace(/Sphatik/gi, "Labradorite")
        .replace(/Silicon Dioxide \(SiO2\)/gi, "Plagioclase Feldspar ((Na,Ca)(Al,Si)4O8)")
        .replace(/Trigonal \(Trapezohedral\)\s*•?\s*7\.0 Mohs/gi, "Triclinic • 6.0 – 6.5 Mohs")
        .replace(/RI:\s*1\.544\s*–?\s*1\.553\s*•?\s*SG:\s*2\.65/gi, "RI: 1.560 – 1.568 • SG: 2.70");
    }

    // 2. Fix Howlite Shivling showing Sphatik
    if (slug.includes("howlite")) {
      cleanDescription = cleanDescription
        .replace(/Natural Sphatik \(100% Certified Clear Quartz\)/gi, "Natural Howlite Gemstone")
        .replace(/Natural Sphatik/gi, "Natural Howlite")
        .replace(/100% Certified Clear Quartz/gi, "100% Certified Natural Howlite")
        .replace(/Clear Quartz/gi, "Howlite Gemstone")
        .replace(/Sphatik/gi, "Howlite")
        .replace(/Silicon Dioxide \(SiO2\)/gi, "Calcium Borosilicate Hydroxide")
        .replace(/Trigonal \(Trapezohedral\)\s*•?\s*7\.0 Mohs/gi, "Monoclinic • 3.5 Mohs")
        .replace(/RI:\s*1\.544\s*–?\s*1\.553\s*•?\s*SG:\s*2\.65/gi, "RI: 1.583 – 1.608 • SG: 2.55");
    }

    // 3. Fix Red Jasper Shivling showing Sphatik
    if (slug.includes("red-jasper")) {
      cleanDescription = cleanDescription
        .replace(/Natural Sphatik \(100% Certified Clear Quartz\)/gi, "Natural Red Jasper Gemstone")
        .replace(/Natural Sphatik/gi, "Natural Red Jasper")
        .replace(/100% Certified Clear Quartz/gi, "100% Certified Natural Red Jasper")
        .replace(/Clear Quartz/gi, "Red Jasper Gemstone")
        .replace(/Sphatik/gi, "Red Jasper")
        .replace(/Silicon Dioxide \(SiO2\)/gi, "Silicon Dioxide with Iron Oxide (SiO2:Fe2O3)")
        .replace(/Trigonal \(Trapezohedral\)\s*•?\s*7\.0 Mohs/gi, "Trigonal (Cryptocrystalline) • 6.5 – 7.0 Mohs")
        .replace(/RI:\s*1\.544\s*–?\s*1\.553\s*•?\s*SG:\s*2\.65/gi, "RI: 1.530 – 1.540 • SG: 2.65");
    }

    // 4. Fix Smokey Quartz showing Clear Quartz
    if (slug.includes("smokey-quartz")) {
      cleanDescription = cleanDescription
        .replace(/Clear Quartz/gi, "Natural Smokey Quartz")
        .replace(/Sphatik/gi, "Smokey Quartz");
    }

    // 5. Fix Green Aventurine showing Green Jade / Nephrite
    if (slug.includes("aventurine")) {
      cleanDescription = cleanDescription
        .replace(/Green Jade \(Nephrite \/ Columbian Jadeite\)/gi, "Green Aventurine Gemstone")
        .replace(/Natural Green Jade/gi, "Natural Green Aventurine")
        .replace(/Green Jade/gi, "Green Aventurine")
        .replace(/Calcium Magnesium Silicate \/ Sodium Aluminium Silicate/gi, "Quartzite with Fuchsite Mica (SiO2:Cr)")
        .replace(/Monoclinic \(Interlocking Fibrous Aggregate\)\s*•?\s*6\.5\s*–\s*7\.0 Mohs/gi, "Trigonal • 7.0 Mohs")
        .replace(/RI:\s*1\.600\s*–\s*1\.625\s*•?\s*SG:\s*2\.95\s*–\s*3\.05/gi, "RI: 1.544 – 1.553 • SG: 2.65");
    }

    // 6. Fix Deity Mismatch in Radha Krishna
    if (slug.includes("radha-krishna") || slug.includes("krishna")) {
      cleanDescription = cleanDescription
        .replace(/Lord Ganesha, Goddess Mahalakshmi &amp; Lord Kubera/gi, "Lord Krishna &amp; Radha Rani (Bhakti &amp; Divine Love)")
        .replace(/Lord Ganesha, Goddess Mahalakshmi & Lord Kubera/gi, "Lord Krishna & Radha Rani (Bhakti & Divine Love)");
    }

    // 7. Fix Deity Mismatch in Saraswati
    if (slug.includes("saraswati")) {
      cleanDescription = cleanDescription
        .replace(/Lord Ganesha, Goddess Mahalakshmi &amp; Lord Kubera/gi, "Maa Saraswati (Wisdom, Intellect &amp; Arts)")
        .replace(/Lord Ganesha, Goddess Mahalakshmi & Lord Kubera/gi, "Maa Saraswati (Wisdom, Intellect & Arts)");
    }

    // 8. Fix Deity Mismatch in Elephant
    if (slug.includes("elephant")) {
      cleanDescription = cleanDescription
        .replace(/Lord Ganesha, Goddess Mahalakshmi &amp; Lord Kubera/gi, "Sacred Gaja (Airavata - Royal Prosperity &amp; Stability)")
        .replace(/Lord Ganesha, Goddess Mahalakshmi & Lord Kubera/gi, "Sacred Gaja (Airavata - Royal Prosperity & Stability)");
    }

    // 9. Worldwide natural Natural stutter cleanup
    cleanDescription = cleanDescription
      .replace(/(\b100%\s*)?natural\s+natural\b/gi, "100% Natural")
      .replace(/\bnatural\s+natural\b/gi, "Natural")
      .replace(/\bauthentic\s+natural\s+natural\b/gi, "authentic Natural")
      .replace(/\bcertified\s+natural\s+natural\b/gi, "certified Natural");
  }

  // 10. For all non-ranking products, eliminate duplicate embedded boxes and boilerplate repetition
  if (!PROTECTED_RANKING_SLUGS.has(slug) && cleanDescription) {
    // A. Remove embedded duplicate green Vastu box (now prominently featured in dedicated Vedic Guide card)
    cleanDescription = cleanDescription.replace(
      /<div[^>]*style="[^"]*background:\s*#f0fdf4[^"]*"[^>]*>[\s\S]*?<\/div>/gi,
      ""
    );

    // B. Remove embedded duplicate gray guarantee box (already covered in Hero Trust badges)
    cleanDescription = cleanDescription.replace(
      /<div[^>]*style="[^"]*background:\s*#f8fafc[^"]*"[^>]*>[\s\S]*?<\/div>/gi,
      ""
    );

    // C. Remove redundant competitor keyword boilerplate
    cleanDescription = cleanDescription.replace(
      /<p>\s*Looking to\s*<strong>\s*buy authentic[\s\S]*?<\/p>/gi,
      ""
    );

    // D. Replace verbatim copy of product.detail with unique sacred iconography opening
    if (slug.includes("radha-krishna") || slug.includes("krishna")) {
      cleanDescription = cleanDescription.replace(
        /<p><strong>\s*Handcrafted from certified[\s\S]*?<\/strong><\/p>|<p>\s*Handcrafted from certified[\s\S]*?<\/p>/i,
        `<p>The sacred worship of <strong>Lord Krishna and Radha Rani</strong> represents the highest pinnacle of Bhakti Yoga—the supreme union of unconditional love, divine devotion, and auspicious domestic harmony. Hand-carved with generational mastery from certified natural gemstone, this sacred idol captures the serene Tribhanga posture and celestial beauty to anchor peaceful vibrations in your home temple, living sanctum, or sacred space.</p>`
      );
    } else if (slug.includes("saraswati")) {
      cleanDescription = cleanDescription.replace(
        /<p><strong>\s*Handcrafted from certified[\s\S]*?<\/strong><\/p>|<p>\s*Handcrafted from certified[\s\S]*?<\/p>/i,
        `<p>Embodying the pure divine current of wisdom, creative speech, and fine arts, this sacred <strong>Maa Saraswati</strong> idol with the sacred Veena and Vedic scripture inspires deep intellectual clarity, creative eloquence, and academic focus in your study or sacred altar.</p>`
      );
    } else if (slug.includes("hanuman")) {
      cleanDescription = cleanDescription.replace(
        /<p><strong>\s*Handcrafted from certified[\s\S]*?<\/strong><\/p>|<p>\s*Handcrafted from certified[\s\S]*?<\/p>/i,
        `<p>Embodying supreme devotion, moral fearlessness, and unshakeable strength, this sacred <strong>Lord Hanuman</strong> idol acts as an energetic shield against negative environmental influences, dispelling fear and anchoring vital spiritual fortitude in your space.</p>`
      );
    } else if (slug.includes("lakshmi")) {
      cleanDescription = cleanDescription.replace(
        /<p><strong>\s*Handcrafted from certified[\s\S]*?<\/strong><\/p>|<p>\s*Handcrafted from certified[\s\S]*?<\/p>/i,
        `<p>Channelling the auspicious benevolence of <strong>Goddess Mahalakshmi</strong> seated upon the sacred lotus, this divine murti radiates continuous wealth, commercial expansion, and peaceful domestic prosperity.</p>`
      );
    } else if (slug.includes("elephant")) {
      cleanDescription = cleanDescription.replace(
        /<p><strong>\s*Handcrafted from certified[\s\S]*?<\/strong><\/p>|<p>\s*Handcrafted from certified[\s\S]*?<\/p>/i,
        `<p>Revered in Vedic Vastu traditions as Airavata—the divine white elephant symbolizing royal majesty, unshakeable stability, and lasting abundance—this handcrafted gemstone sculpture invites steady financial strength and dignified presence.</p>`
      );
    } else if (slug.includes("labradorite")) {
      cleanDescription = cleanDescription.replace(
        /<p><strong>\s*Handcrafted from certified[\s\S]*?<\/strong><\/p>|<p>\s*Handcrafted from certified[\s\S]*?<\/p>/i,
        `<p>Handcrafted from certified natural <strong>Labradorite Gemstone</strong> exhibiting genuine optical labradorescence, this sacred Shivling is carved according to Vedic Shilpa Shastras for daily Jalabhishekam, spiritual awakening, and deep meditative tranquility.</p>`
      );
    } else if (slug.includes("howlite")) {
      cleanDescription = cleanDescription.replace(
        /<p><strong>\s*Handcrafted from certified[\s\S]*?<\/strong><\/p>|<p>\s*Handcrafted from certified[\s\S]*?<\/p>/i,
        `<p>Sculpted from genuine natural <strong>White Howlite Stone</strong> with organic grey-black veining, this sacred Shivling calms turbulent thoughts, relieves stress, and establishes pure contemplative silence during meditation and temple worship.</p>`
      );
    } else if (slug.includes("red-jasper")) {
      cleanDescription = cleanDescription.replace(
        /<p><strong>\s*Handcrafted from certified[\s\S]*?<\/strong><\/p>|<p>\s*Handcrafted from certified[\s\S]*?<\/p>/i,
        `<p>Sculpted from authentic <strong>Red Jasper Stone</strong> renowned for grounding vitality and Root Chakra alignment, this sacred Shivling provides deep energetic stamina, courage, and protection against negative environmental stress.</p>`
      );
    } else if (slug.includes("smokey-quartz")) {
      cleanDescription = cleanDescription.replace(
        /<p><strong>\s*Handcrafted from certified[\s\S]*?<\/strong><\/p>|<p>\s*Handcrafted from certified[\s\S]*?<\/p>/i,
        `<p>Hand-carved from genuine natural <strong>Smokey Quartz Crystal</strong>, this sacred idol acts as a premier grounding and psychic shielding stone, transmuting heavy electromagnetic frequencies into clear spiritual light.</p>`
      );
    }
  }

  if (slug === "green-jade-panchmukhi-shivling") {
    cleanDescription = `
<p class="mb-4">Experience the divine presence of Lord Shiva with the <strong>Natural Green Jade Stone Panchmukhi Shivling</strong> (${standardizedWeight ? `Available in ${standardizedWeight}` : ""}${standardizedSize ? `, ${standardizedSize}` : ""}) hand-carved by master artisans at Crystal Jaipuria, Jaipur. This sacred idol represents the revered <strong>Pashupatinath Mahadev Swaroop</strong> featuring five distinct faces (Panchmukh) symbolizing the five cosmic elements (Panchamahabhuta) and eternal aspects of Lord Shiva.</p>

<h3 class="text-lg font-bold text-slate-900 mt-6 mb-3">Significance of the 5 Sacred Divine Faces (Panchamukha)</h3>
<ul class="list-disc pl-5 space-y-2 mb-6">
  <li><strong>Sadyojata (West Face) :</strong> Represents Earth (Prithvi Tattva) and the divine power of Creation (Srishti). Bestows new beginnings, physical strength, and grounding energy.</li>
  <li><strong>Vamadeva (North Face) :</strong> Represents Water (Jala Tattva) and Preservation (Sthiti). Radiates maternal compassion, emotional healing, and prosperity.</li>
  <li><strong>Aghora (South Face) :</strong> Represents Fire (Agni Tattva) and Rejuvenation (Samhara). Dispels negativity, fear, evil eye, and planetary afflictions.</li>
  <li><strong>Tatpurusha (East Face) :</strong> Represents Air (Vayu Tattva) and Spiritual Wisdom (Tirobhava). Enhances mental clarity, meditation, and inner peace.</li>
  <li><strong>Ishana (Zenith / Upward Face) :</strong> Represents Ether/Space (Akasha Tattva) and Supreme Liberation (Anugraha / Moksha). Radiates ultimate cosmic consciousness.</li>
</ul>

<h3 class="text-lg font-bold text-slate-900 mt-6 mb-3">Product Specifications &amp; Dimension Details</h3>
<div class="overflow-x-auto my-4">
  <table class="w-full text-sm border border-slate-200 rounded-lg">
    <tbody>
      <tr class="border-b border-slate-100 bg-slate-50"><td class="p-2.5 font-bold text-slate-900">Gemstone Material</td><td class="p-2.5 text-slate-700">100% Certified Natural Green Jade (Earth-Mined)</td></tr>
      <tr class="border-b border-slate-100"><td class="p-2.5 font-bold text-slate-900">Size / Height Range</td><td class="p-2.5 text-slate-700">${standardizedSize || "1 inch to 6 inch"}</td></tr>
      <tr class="border-b border-slate-100 bg-slate-50"><td class="p-2.5 font-bold text-slate-900">Weight Range</td><td class="p-2.5 text-slate-700">${standardizedWeight || "1 kg to 10 kg"}</td></tr>
      <tr class="border-b border-slate-100"><td class="p-2.5 font-bold text-slate-900">Spiritual Swaroop</td><td class="p-2.5 text-slate-700">Pashupatinath Mahadev 5-Faced Shiva Lingam</td></tr>
      <tr class="border-b border-slate-100 bg-slate-50"><td class="p-2.5 font-bold text-slate-900">Color &amp; Finish</td><td class="p-2.5 text-slate-700">Natural Deep Forest Green &bull; Smooth Mirror Polish</td></tr>
      <tr class="bg-slate-50"><td class="p-2.5 font-bold text-slate-900">Origin &amp; Certification</td><td class="p-2.5 text-slate-700">Jaipur Heritage Workshop &bull; Lab Certificate Included</td></tr>
    </tbody>
  </table>
</div>

<h3 class="text-lg font-bold text-slate-900 mt-6 mb-3">Vastu Placement &amp; Jalabhishek Pooja Vidhi</h3>
<p class="mb-4">Place this Green Jade Panchmukhi Shivling in your home temple, pooja room, or meditation altar with the Yoni base facing North or East. Natural Green Jade is an authentic non-porous stone, making it completely safe for daily sacred Jalabhishek, raw milk snan, honey, and sacred chandan offerings while chanting <em>"Om Namah Shivaya"</em>.</p>
`.trim();
  }
  if (cleanDescription) {
    cleanDescription = cleanDescription
      .replace(/Gold Panting/gi, "Gold Painting")
      .replace(/Elephant Staute/gi, "Elephant Statue")
      .replace(/Gemston /gi, "Gemstone ")
      .replace(/Mahvaveer/gi, "Mahaveer");
  }

  let cleanDetail = product.detail;
  if (!cleanDetail || cleanDetail.trim().length < 25) {
    cleanDetail = builtIn.citationHook;
  } else if (slug === "green-jade-panchmukhi-shivling") {
    cleanDetail = `Buy 100% Certified Natural Green Jade Stone Panchmukhi Shivling (${standardizedWeight || "1 kg to 10 kg"}, ${standardizedSize || "1 inch to 6 inch"}) handcrafted in Jaipur, India. Sacred Pashupatinath Mahadev Swaroop with 5 divine faces for home temple pooja, Jalabhishek, and Vastu prosperity at factory direct price.`;
  } else if (cleanDetail) {
    if (slug.includes("labradorite")) {
      cleanDetail = cleanDetail.replace(/Natural\s+Sphatik\s*\([^)]*\)/gi, "Natural Labradorite Gemstone").replace(/Sphatik/gi, "Labradorite");
    } else if (slug.includes("howlite")) {
      cleanDetail = cleanDetail.replace(/Natural\s+Sphatik\s*\([^)]*\)/gi, "Natural Howlite Stone").replace(/Sphatik/gi, "Howlite");
    } else if (slug.includes("red-jasper")) {
      cleanDetail = cleanDetail.replace(/Natural\s+Sphatik\s*\([^)]*\)/gi, "Natural Red Jasper Stone").replace(/Sphatik/gi, "Red Jasper");
    } else if (slug.includes("smokey-quartz")) {
      cleanDetail = cleanDetail.replace(/Natural\s+Sphatik\s*\([^)]*\)/gi, "Natural Smokey Quartz Gemstone");
    }
    cleanDetail = cleanDetail
      .replace(/Gold Panting/gi, "Gold Painting")
      .replace(/Elephant Staute/gi, "Elephant Statue")
      .replace(/Gemston /gi, "Gemstone ")
      .replace(/Mahvaveer/gi, "Mahaveer")
      .replace(/(\b100%\s*)?natural\s+natural\b/gi, "100% Natural")
      .replace(/\bnatural\s+natural\b/gi, "Natural");
  }

  // Bulletproof Multi-Image Delivery for Catalog, Fallback & Dynamic Admin Products
  let standardizedImages = [];

  // 1. Preserve live remote/Cloudinary URLs from MongoDB so admin image edits go live immediately
  if (Array.isArray(product.images) && product.images.length > 0) {
    standardizedImages = product.images.map((img, idx) => {
      const raw = typeof img === "string" ? img : (img?.url || img?.secure_url || "");
      return {
        ...(typeof img === "object" ? img : {}),
        url: raw,
        public_id: img?.public_id || `products/${slug || "item"}-${idx + 1}`,
      };
    }).filter((img) => Boolean(img.url));
  }

  // Explicit studio images for Gemstone Ruby Shree Yantra
  if (slug === "gemston-ruby-shree-yantra") {
    standardizedImages = [
      { url: "/images/gemston-ruby-shree-yantra.webp", public_id: "products/gemston-ruby-shree-yantra" },
      { url: "/images/gemston-ruby-shree-yantra-2.webp", public_id: "products/gemston-ruby-shree-yantra-2" },
    ];
  }

  // 2. If product.images had only 1 image or was empty, check if catalog known multi-images exist:
  if (standardizedImages.length <= 1 && slug) {
    if (slug === "australian-jade-chrysoprase-ganesha") {
      standardizedImages = [
        { url: "/images/australian-jade-chrysoprase-ganesha-statue.webp", public_id: "products/australian-jade-chrysoprase-ganesha-statue" },
        { url: "/images/australian-jade-chrysoprase-ganesha-statue-features.webp", public_id: "products/australian-jade-chrysoprase-ganesha-statue-features" },
        { url: "/images/australian-jade-chrysoprase-ganesha-statue-side.webp", public_id: "products/australian-jade-chrysoprase-ganesha-statue-side" },
        { url: "/images/australian-jade-chrysoprase-ganesha-statue-angle.webp", public_id: "products/australian-jade-chrysoprase-ganesha-statue-angle" },
      ];
    } else if (slug === "ruby-panchmukhi-ganesha-carving-833") {
      standardizedImages = [
        { url: "/images/natural-ruby-panchmukhi-ganesha-carving-833-carat.webp", public_id: "products/natural-ruby-panchmukhi-ganesha-carving-833-carat" },
        { url: "/images/natural-ruby-panchmukhi-ganesha-carving-833-carat-features.webp", public_id: "products/natural-ruby-panchmukhi-ganesha-carving-833-carat-features" },
        { url: "/images/natural-ruby-panchmukhi-ganesha-carving-833-carat-side.webp", public_id: "products/natural-ruby-panchmukhi-ganesha-carving-833-carat-side" },
        { url: "/images/natural-ruby-panchmukhi-ganesha-carving-833-carat-angle.webp", public_id: "products/natural-ruby-panchmukhi-ganesha-carving-833-carat-angle" },
      ];
    } else if (slug === "milky-quartz-ganesh-statue-with-gold") {
      standardizedImages = [
        { url: "/images/milky-quartz-ganesh-statue-gold-foil-painting.webp", public_id: "products/milky-quartz-ganesh-statue-gold-foil-painting" },
        { url: "/images/milky-quartz-ganesh-statue-gold-foil-painting-features.webp", public_id: "products/milky-quartz-ganesh-statue-gold-foil-painting-features" },
        { url: "/images/milky-quartz-ganesh-statue-gold-foil-painting-side.webp", public_id: "products/milky-quartz-ganesh-statue-gold-foil-painting-side" },
        { url: "/images/milky-quartz-ganesh-statue-gold-foil-painting-angle.webp", public_id: "products/milky-quartz-ganesh-statue-gold-foil-painting-angle" },
      ];
    } else if (slug === "natural-hand-carved-rose-quartz-ganesha") {
      standardizedImages = [
        { url: "/images/natural-hand-carved-rose-quartz-ganesha-statue.webp", public_id: "products/natural-hand-carved-rose-quartz-ganesha-statue" },
        { url: "/images/natural-hand-carved-rose-quartz-ganesha-statue-features.webp", public_id: "products/natural-hand-carved-rose-quartz-ganesha-statue-features" },
        { url: "/images/natural-hand-carved-rose-quartz-ganesha-statue-side.webp", public_id: "products/natural-hand-carved-rose-quartz-ganesha-statue-side" },
        { url: "/images/natural-hand-carved-rose-quartz-ganesha-statue-angle.webp", public_id: "products/natural-hand-carved-rose-quartz-ganesha-statue-angle" },
      ];
    } else if (slug === "natural-handmade-emerald-ganesha-statue") {
      standardizedImages = [
        { url: "/images/natural-handmade-emerald-ganesha-statue.webp", public_id: "products/natural-handmade-emerald-ganesha-statue" },
        { url: "/images/natural-handmade-emerald-ganesha-statue-features.webp", public_id: "products/natural-handmade-emerald-ganesha-statue-features" },
        { url: "/images/natural-handmade-emerald-ganesha-statue-side.webp", public_id: "products/natural-handmade-emerald-ganesha-statue-side" },
        { url: "/images/natural-handmade-emerald-ganesha-statue-angle.webp", public_id: "products/natural-handmade-emerald-ganesha-statue-angle" },
      ];
    } else if (slug === "ruby-ganesha-2195-carat-hand-carved-ruby") {
      standardizedImages = [
        { url: "/images/ruby-ganesha-2195-carat-hand-carved-gemstone-statue.webp", public_id: "products/ruby-ganesha-2195-carat-hand-carved-gemstone-statue" },
        { url: "/images/ruby-ganesha-2195-carat-hand-carved-gemstone-statue-features.webp", public_id: "products/ruby-ganesha-2195-carat-hand-carved-gemstone-statue-features" },
        { url: "/images/ruby-ganesha-2195-carat-hand-carved-gemstone-statue-side.webp", public_id: "products/ruby-ganesha-2195-carat-hand-carved-gemstone-statue-side" },
        { url: "/images/ruby-ganesha-2195-carat-hand-carved-gemstone-statue-angle.webp", public_id: "products/ruby-ganesha-2195-carat-hand-carved-gemstone-statue-angle" },
      ];
    } else if (slug === "ruby-ganesha-idol-25-handcrafted-statue") {
      standardizedImages = [
        { url: "/images/ruby-ganesha-idol-2-5-inch-handcrafted-statue.webp", public_id: "products/ruby-ganesha-idol-2-5-inch-handcrafted-statue" },
        { url: "/images/ruby-ganesha-idol-2-5-inch-handcrafted-statue-features.webp", public_id: "products/ruby-ganesha-idol-2-5-inch-handcrafted-statue-features" },
        { url: "/images/ruby-ganesha-idol-2-5-inch-handcrafted-statue-side.webp", public_id: "products/ruby-ganesha-idol-2-5-inch-handcrafted-statue-side" },
        { url: "/images/ruby-ganesha-idol-2-5-inch-handcrafted-statue-angle.webp", public_id: "products/ruby-ganesha-idol-2-5-inch-handcrafted-statue-angle" },
      ];
    } else if (slug === "blue-sapphire-shiva-head-handmade") {
      standardizedImages = [
        { url: "/images/natural-blue-sapphire-shiva-head-handmade-sculpture.webp", public_id: "products/natural-blue-sapphire-shiva-head-handmade-sculpture" },
        { url: "/images/natural-blue-sapphire-shiva-head-handmade-sculpture-features.webp", public_id: "products/natural-blue-sapphire-shiva-head-handmade-sculpture-features" },
        { url: "/images/natural-blue-sapphire-shiva-head-handmade-sculpture-side.webp", public_id: "products/natural-blue-sapphire-shiva-head-handmade-sculpture-side" },
        { url: "/images/natural-blue-sapphire-shiva-head-handmade-sculpture-angle.webp", public_id: "products/natural-blue-sapphire-shiva-head-handmade-sculpture-angle" },
      ];
    } else if (slug === "ruby-zoisite-ganesha-statue-hand-carved") {
      standardizedImages = [
        { url: "/images/ruby-zoisite-ganesha-statue-hand-carved-gemstone.webp", public_id: "products/ruby-zoisite-ganesha-statue-hand-carved-gemstone" },
        { url: "/images/ruby-zoisite-ganesha-statue-hand-carved-gemstone-features.webp", public_id: "products/ruby-zoisite-ganesha-statue-hand-carved-gemstone-features" },
        { url: "/images/ruby-zoisite-ganesha-statue-hand-carved-gemstone-side.webp", public_id: "products/ruby-zoisite-ganesha-statue-hand-carved-gemstone-side" },
        { url: "/images/ruby-zoisite-ganesha-statue-hand-carved-gemstone-angle.webp", public_id: "products/ruby-zoisite-ganesha-statue-hand-carved-gemstone-angle" },
      ];
    } else if (slug === "natural-emerald-green-stone-shivling") {
      standardizedImages = [
        { url: "/images/natural-emerald-green-stone-shivling.webp", public_id: "products/natural-emerald-green-stone-shivling" },
        { url: "/images/natural-emerald-green-stone-shivling-features.webp", public_id: "products/natural-emerald-green-stone-shivling-features" },
        { url: "/images/natural-emerald-green-stone-shivling-side.webp", public_id: "products/natural-emerald-green-stone-shivling-side" },
      ];
    } else if (slug === "breathtaking-natural-hessonite-garnet-shivling") {
      standardizedImages = [
        { url: "/images/natural-hessonite-garnet-gomed-shivling.webp", public_id: "products/natural-hessonite-garnet-gomed-shivling" },
        { url: "/images/natural-hessonite-garnet-gomed-shivling-features.webp", public_id: "products/natural-hessonite-garnet-gomed-shivling-features" },
        { url: "/images/natural-hessonite-garnet-gomed-shivling-side.webp", public_id: "products/natural-hessonite-garnet-gomed-shivling-side" },
        { url: "/images/natural-hessonite-garnet-gomed-shivling-angle.webp", public_id: "products/natural-hessonite-garnet-gomed-shivling-angle" },
      ];
    } else if (slug === "emerald-ganesh-statue-3625-carat-ganesh") {
      standardizedImages = [
        { url: "/images/emerald-ganesh-statue-3625-carat-gemstone.webp", public_id: "products/emerald-ganesh-statue-3625-carat-gemstone" },
        { url: "/images/emerald-ganesh-statue-3625-carat-gemstone-features.webp", public_id: "products/emerald-ganesh-statue-3625-carat-gemstone-features" },
        { url: "/images/emerald-ganesh-statue-3625-carat-gemstone-side.webp", public_id: "products/emerald-ganesh-statue-3625-carat-gemstone-side" },
        { url: "/images/emerald-ganesh-statue-3625-carat-gemstone-angle.webp", public_id: "products/emerald-ganesh-statue-3625-carat-gemstone-angle" },
      ];
    } else if (slug === "natural-sphatik-shivling") {
      standardizedImages = [
        { url: `/images/${slug}.webp`, public_id: `products/${slug}` },
        { url: `/images/${slug}-2.webp`, public_id: `products/${slug}-2` },
        { url: `/images/${slug}-3.webp`, public_id: `products/${slug}-3` },
      ];

    } else if (slug === "ruby-ram-darbar-carving" || slug === "elegant-ruby-ram-darbar-carving") {
      standardizedImages = [
        { url: "/images/ruby-ram-darbar-carving-front.webp", public_id: "products/ruby-ram-darbar-carving-front" },
        { url: "/images/ruby-ram-darbar-carving-left.webp", public_id: "products/ruby-ram-darbar-carving-left" },
        { url: "/images/ruby-ram-darbar-carving-right.webp", public_id: "products/ruby-ram-darbar-carving-right" },
        { url: "/images/ruby-ram-darbar-carving-infographic.webp", public_id: "products/ruby-ram-darbar-carving-infographic" },
      ];
    } else if (slug === "green-aventurine-lord-shiva") {
      standardizedImages = [
        { url: "/images/green-aventurine-lord-shiva-front.webp", public_id: "products/green-aventurine-lord-shiva-front" },
        { url: "/images/green-aventurine-lord-shiva-left.webp", public_id: "products/green-aventurine-lord-shiva-left" },
        { url: "/images/green-aventurine-lord-shiva-right.webp", public_id: "products/green-aventurine-lord-shiva-right" },
        { url: "/images/green-aventurine-lord-shiva-infographic.webp", public_id: "products/green-aventurine-lord-shiva-infographic" },
      ];
    } else if (slug === "goddess-tara-in-green-aventurine" || slug === "green-aventurine-goddess-tara") {
      standardizedImages = [
        { url: "/images/goddess-tara-in-green-aventurine-front.webp", public_id: "products/goddess-tara-in-green-aventurine-front" },
        { url: "/images/goddess-tara-in-green-aventurine-left.webp", public_id: "products/goddess-tara-in-green-aventurine-left" },
        { url: "/images/goddess-tara-in-green-aventurine-right.webp", public_id: "products/goddess-tara-in-green-aventurine-right" },
        { url: "/images/goddess-tara-in-green-aventurine-infographic.webp", public_id: "products/goddess-tara-in-green-aventurine-infographic" },
      ];
    } else if (slug === "tirupati-balaji-in-tiger-eye" || slug === "tiger-eye-tirupati-balaji") {
      standardizedImages = [
        { url: "/images/tirupati-balaji-in-tiger-eye-front.webp", public_id: "products/tirupati-balaji-in-tiger-eye-front" },
        { url: "/images/tirupati-balaji-in-tiger-eye-left.webp", public_id: "products/tirupati-balaji-in-tiger-eye-left" },
        { url: "/images/tirupati-balaji-in-tiger-eye-right.webp", public_id: "products/tirupati-balaji-in-tiger-eye-right" },
        { url: "/images/tirupati-balaji-in-tiger-eye-infographic.webp", public_id: "products/tirupati-balaji-in-tiger-eye-infographic" },
      ];
    } else if (slug === "carving-of-4-horse-bust-together-in-lapis-lazuli" || slug === "lapis-lazuli-four-horse-carving" || slug === "4-horse-bust-together-in-lapis-lazuli") {
      standardizedImages = [
        { url: "/images/carving-of-4-horse-bust-together-in-lapis-lazuli-front.webp", public_id: "products/carving-of-4-horse-bust-together-in-lapis-lazuli-front" },
        { url: "/images/carving-of-4-horse-bust-together-in-lapis-lazuli-infographic.webp", public_id: "products/carving-of-4-horse-bust-together-in-lapis-lazuli-infographic" },
      ];
    } else if (slug === "7-running-horses-in-lapis-lazuli" || slug === "lapis-lazuli-7-running-horses" || slug === "seven-running-horses-in-lapis-lazuli") {
      standardizedImages = [
        { url: "/images/7-running-horses-in-lapis-lazuli-front.webp", public_id: "products/7-running-horses-in-lapis-lazuli-front" },
        { url: "/images/7-running-horses-in-lapis-lazuli-infographic.webp", public_id: "products/7-running-horses-in-lapis-lazuli-infographic" },
      ];
    } else if (slug === "tea-set-in-crystal-quartz" || slug === "crystal-quartz-tea-set") {
      standardizedImages = [
        { url: "/images/tea-set-in-crystal-quartz-front.webp", public_id: "products/tea-set-in-crystal-quartz-front" },
        { url: "/images/tea-set-in-crystal-quartz-infographic.webp", public_id: "products/tea-set-in-crystal-quartz-infographic" },
      ];
    } else if (slug === "sodalite-buddha") {
      standardizedImages = [
        { url: "/images/sodalite-buddha-front.webp", public_id: "products/sodalite-buddha-front" },
        { url: "/images/sodalite-buddha-left.webp", public_id: "products/sodalite-buddha-left" },
        { url: "/images/sodalite-buddha-right.webp", public_id: "products/sodalite-buddha-right" },
        { url: "/images/sodalite-buddha-infographic.webp", public_id: "products/sodalite-buddha-infographic" },
      ];
    } else if (slug === "ruby-kyanite-buddha") {
      standardizedImages = [
        { url: "/images/ruby-kyanite-buddha-front.webp", public_id: "products/ruby-kyanite-buddha-front" },
        { url: "/images/ruby-kyanite-buddha-left.webp", public_id: "products/ruby-kyanite-buddha-left" },
        { url: "/images/ruby-kyanite-buddha-right.webp", public_id: "products/ruby-kyanite-buddha-right" },
        { url: "/images/ruby-kyanite-buddha-infographic.webp", public_id: "products/ruby-kyanite-buddha-infographic" },
      ];
    } else if (slug === "goddess-kali-in-black-obsidian" || slug === "black-obsidian-goddess-kali") {
      standardizedImages = [
        { url: "/images/goddess-kali-in-black-obsidian.webp", public_id: "products/goddess-kali-in-black-obsidian" },
        { url: "/images/goddess-kali-in-black-obsidian-2.webp", public_id: "products/goddess-kali-in-black-obsidian-2" },
        { url: "/images/goddess-kali-in-black-obsidian-3.webp", public_id: "products/goddess-kali-in-black-obsidian-3" },
        { url: "/images/goddess-kali-in-black-obsidian-4.webp", public_id: "products/goddess-kali-in-black-obsidian-4" },
      ];
    } else if (slug === "special-sphatik-crystal-lingam-for-temple" || slug === "sphatik-crystal-lingam-for-temple") {
      standardizedImages = [
        { url: "/images/special-sphatik-crystal-lingam-for-temple.webp", public_id: "products/special-sphatik-crystal-lingam-for-temple" },
        { url: "/images/special-sphatik-crystal-lingam-for-temple-2.webp", public_id: "products/special-sphatik-crystal-lingam-for-temple-2" },
      ];
    } else if (slug === "laughing-buddha-in-labradorite" || slug === "labradorite-laughing-buddha") {
      standardizedImages = [
        { url: "/images/laughing-buddha-in-labradorite-front.webp", public_id: "products/laughing-buddha-in-labradorite-front" },
        { url: "/images/laughing-buddha-in-labradorite-left.webp", public_id: "products/laughing-buddha-in-labradorite-left" },
        { url: "/images/laughing-buddha-in-labradorite-infographic.webp", public_id: "products/laughing-buddha-in-labradorite-infographic" },
      ];
    } else if (slug === "lord-ganesha-in-green-aventurine" || slug === "green-aventurine-lord-ganesha") {
      standardizedImages = [
        { url: "/images/lord-ganesha-in-green-aventurine-front.webp", public_id: "products/lord-ganesha-in-green-aventurine-front" },
        { url: "/images/lord-ganesha-in-green-aventurine-left.webp", public_id: "products/lord-ganesha-in-green-aventurine-left" },
        { url: "/images/lord-ganesha-in-green-aventurine-right.webp", public_id: "products/lord-ganesha-in-green-aventurine-right" },
        { url: "/images/lord-ganesha-in-green-aventurine-infographic.webp", public_id: "products/lord-ganesha-in-green-aventurine-infographic" },
      ];
    } else if (slug === "buddha-in-ruby-kyanite" || slug === "vibrant-ruby-kyanite-buddha") {
      standardizedImages = [
        { url: "/images/buddha-in-ruby-kyanite-front.webp", public_id: "products/buddha-in-ruby-kyanite-front" },
        { url: "/images/buddha-in-ruby-kyanite-left.webp", public_id: "products/buddha-in-ruby-kyanite-left" },
        { url: "/images/buddha-in-ruby-kyanite-right.webp", public_id: "products/buddha-in-ruby-kyanite-right" },
        { url: "/images/buddha-in-ruby-kyanite-infographic.webp", public_id: "products/buddha-in-ruby-kyanite-infographic" },
      ];
    } else if (slug === "lord-parasnath-in-lapis-lazuli" || slug === "lord-parshvanath-in-lapis-lazuli") {
      standardizedImages = [
        { url: "/images/lord-parasnath-in-lapis-lazuli-front.webp", public_id: "products/lord-parasnath-in-lapis-lazuli-front" },
        { url: "/images/lord-parasnath-in-lapis-lazuli-left.webp", public_id: "products/lord-parasnath-in-lapis-lazuli-left" },
        { url: "/images/lord-parasnath-in-lapis-lazuli-right.webp", public_id: "products/lord-parasnath-in-lapis-lazuli-right" },
        { url: "/images/lord-parasnath-in-lapis-lazuli-infographic.webp", public_id: "products/lord-parasnath-in-lapis-lazuli-infographic" },
      ];
    } else if (slug === "lord-krishna-in-ruby-zoisite" || slug === "ruby-zoisite-lord-krishna") {
      standardizedImages = [
        { url: "/images/lord-krishna-in-ruby-zoisite-front.webp", public_id: "products/lord-krishna-in-ruby-zoisite-front" },
        { url: "/images/lord-krishna-in-ruby-zoisite-left.webp", public_id: "products/lord-krishna-in-ruby-zoisite-left" },
        { url: "/images/lord-krishna-in-ruby-zoisite-right.webp", public_id: "products/lord-krishna-in-ruby-zoisite-right" },
        { url: "/images/lord-krishna-in-ruby-zoisite-infographic.webp", public_id: "products/lord-krishna-in-ruby-zoisite-infographic" },
      ];
    } else if (slug === "durga-devi-ruby-idol" || slug === "durga-devi-ruby-idol-432-carats") {
      standardizedImages = [
        { url: `/images/durga-devi-ruby-idol.webp`, public_id: `products/durga-devi-ruby-idol` },
        { url: `/images/durga-devi-ruby-idol-2.webp`, public_id: `products/durga-devi-ruby-idol-2` },
        { url: `/images/durga-devi-ruby-idol-3.webp`, public_id: `products/durga-devi-ruby-idol-3` },
        { url: `/images/durga-devi-ruby-idol-4.webp`, public_id: `products/durga-devi-ruby-idol-4` },
      ];
    } else if (slug === "green-aventurine-shankh" || slug === "green-aventurine-shankh-648g") {
      standardizedImages = [
        { url: `/images/green-aventurine-shankh.webp`, public_id: `products/green-aventurine-shankh` },
        { url: `/images/green-aventurine-shankh-2.webp`, public_id: `products/green-aventurine-shankh-2` },
        { url: `/images/green-aventurine-shankh-3.webp`, public_id: `products/green-aventurine-shankh-3` },
      ];
    } else if (slug === "nataraja-dancing-shiva-sunstone-idol" || slug === "nataraja-dancing-shiva-sunstone-idol-22kg") {
      standardizedImages = [
        { url: `/images/nataraja-dancing-shiva-sunstone-idol.webp`, public_id: `products/nataraja-dancing-shiva-sunstone-idol` },
        { url: `/images/nataraja-dancing-shiva-sunstone-idol-2.webp`, public_id: `products/nataraja-dancing-shiva-sunstone-idol-2` },
        { url: `/images/nataraja-dancing-shiva-sunstone-idol-3.webp`, public_id: `products/nataraja-dancing-shiva-sunstone-idol-3` },
        { url: `/images/nataraja-dancing-shiva-sunstone-idol-4.webp`, public_id: `products/nataraja-dancing-shiva-sunstone-idol-4` },
      ];
    } else if (slug === "shiva-in-lepidolite" || slug === "lord-shiva-in-natural-lepidolite-101kg" || slug === "lord-shiva-in-natural-lepidolite") {
      standardizedImages = [
        { url: `/images/shiva-in-lepidolite.webp`, public_id: `products/shiva-in-lepidolite` },
        { url: `/images/shiva-in-lepidolite-2.webp`, public_id: `products/shiva-in-lepidolite-2` },
      ];
    } else if (slug === "lapis-lazuli-gemstone-shiva-linga-with-face-of-shiva") {
      standardizedImages = [
        { url: `/images/lapis-lazuli-gemstone-shiva-linga-with-face-of-shiva.webp`, public_id: `products/lapis-lazuli-gemstone-shiva-linga-with-face-of-shiva` },
        { url: `/images/lapis-lazuli-gemstone-shiva-linga-with-face-of-shiva-2.webp`, public_id: `products/lapis-lazuli-gemstone-shiva-linga-with-face-of-shiva-2` },
        { url: `/images/lapis-lazuli-gemstone-shiva-linga-with-face-of-shiva-3.webp`, public_id: `products/lapis-lazuli-gemstone-shiva-linga-with-face-of-shiva-3` },
      ];
    } else if (slug === "red-jade-shree-yantra") {
      standardizedImages = [
        { url: "/images/red-jade-shree-yantra.webp", public_id: "products/red-jade-shree-yantra" },
        { url: "/images/red-jade-shree-yantra-2.webp", public_id: "products/red-jade-shree-yantra-2" },
      ];
    } else if (slug === "sunstone-shree-yantra") {
      standardizedImages = [
        { url: "/images/sunstone-shree-yantra.webp", public_id: "products/sunstone-shree-yantra" },
        { url: "/images/sunstone-shree-yantra-2.webp", public_id: "products/sunstone-shree-yantra-2" },
      ];
    } else if (slug === "tiger-eye-shree-yantra") {
      standardizedImages = [
        { url: "/images/tiger-eye-shree-yantra.webp", public_id: "products/tiger-eye-shree-yantra" },
        { url: "/images/tiger-eye-shree-yantra-2.webp", public_id: "products/tiger-eye-shree-yantra-2" },
      ];
    } else if (slug === "unakite-shree-yantra") {
      standardizedImages = [
        { url: "/images/unakite-shree-yantra.webp", public_id: "products/unakite-shree-yantra" },
        { url: "/images/unakite-shree-yantra-2.webp", public_id: "products/unakite-shree-yantra-2" },
      ];
    } else if (slug === "yellow-jade-shree-yantra") {
      standardizedImages = [
        { url: "/images/yellow-jade-shree-yantra.webp", public_id: "products/yellow-jade-shree-yantra" },
        { url: "/images/yellow-jade-shree-yantra-2.webp", public_id: "products/yellow-jade-shree-yantra-2" },
      ];
    } else if (slug === "amethyst-shree-yantra") {
      standardizedImages = [
        { url: "/images/amethyst-shree-yantra.webp", public_id: "products/amethyst-shree-yantra" },
        { url: "/images/amethyst-shree-yantra-2.webp", public_id: "products/amethyst-shree-yantra-2" },
        { url: "/images/amethyst-shree-yantra-3.webp", public_id: "products/amethyst-shree-yantra-3" },
      ];
    } else if (slug === "blue-sodalite-shree-yantra") {
      standardizedImages = [
        { url: "/images/blue-sodalite-shree-yantra.webp", public_id: "products/blue-sodalite-shree-yantra" },
        { url: "/images/blue-sodalite-shree-yantra-2.webp", public_id: "products/blue-sodalite-shree-yantra-2" },
      ];
    } else if (slug === "blue-sunstone-shree-yantra") {
      standardizedImages = [
        { url: "/images/blue-sunstone-shree-yantra.webp", public_id: "products/blue-sunstone-shree-yantra" },
        { url: "/images/blue-sunstone-shree-yantra-2.webp", public_id: "products/blue-sunstone-shree-yantra-2" },
      ];
    } else if (slug === "emerald-shree-yantra-on-lotus") {
      standardizedImages = [
        { url: "/images/emerald-shree-yantra-on-lotus.webp", public_id: "products/emerald-shree-yantra-on-lotus" },
        { url: "/images/emerald-shree-yantra-on-lotus-2.webp", public_id: "products/emerald-shree-yantra-on-lotus-2" },
        { url: "/images/emerald-shree-yantra-on-lotus-3.webp", public_id: "products/emerald-shree-yantra-on-lotus-3" },
      ];
    } else if (slug === "fluorite-shree-yantra") {
      standardizedImages = [
        { url: "/images/fluorite-shree-yantra.webp", public_id: "products/fluorite-shree-yantra" },
        { url: "/images/fluorite-shree-yantra-2.webp", public_id: "products/fluorite-shree-yantra-2" },
        { url: "/images/fluorite-shree-yantra-3.webp", public_id: "products/fluorite-shree-yantra-3" },
      ];
    } else if (slug === "howlite-shree-yantra") {
      standardizedImages = [
        { url: "/images/howlite-shree-yantra.webp", public_id: "products/howlite-shree-yantra" },
        { url: "/images/howlite-shree-yantra-2.webp", public_id: "products/howlite-shree-yantra-2" },
        { url: "/images/howlite-shree-yantra-3.webp", public_id: "products/howlite-shree-yantra-3" },
      ];
    } else if (slug === "labradorite-shree-yantra") {
      standardizedImages = [
        { url: "/images/labradorite-shree-yantra.webp", public_id: "products/labradorite-shree-yantra" },
        { url: "/images/labradorite-shree-yantra-2.webp", public_id: "products/labradorite-shree-yantra-2" },
        { url: "/images/labradorite-shree-yantra-3.webp", public_id: "products/labradorite-shree-yantra-3" },
      ];
    } else if (slug === "lapis-lazuli-shree-yantra") {
      standardizedImages = [
        { url: "/images/lapis-lazuli-shree-yantra.webp", public_id: "products/lapis-lazuli-shree-yantra" },
        { url: "/images/lapis-lazuli-shree-yantra-2.webp", public_id: "products/lapis-lazuli-shree-yantra-2" },
        { url: "/images/lapis-lazuli-shree-yantra-3.webp", public_id: "products/lapis-lazuli-shree-yantra-3" },
      ];
    } else if (slug === "rose-quartz-kurma-shree-yantra") {
      standardizedImages = [
        { url: "/images/rose-quartz-kurma-shree-yantra.webp", public_id: "products/rose-quartz-kurma-shree-yantra" },
        { url: "/images/rose-quartz-kurma-shree-yantra-2.webp", public_id: "products/rose-quartz-kurma-shree-yantra-2" },
        { url: "/images/rose-quartz-kurma-shree-yantra-3.webp", public_id: "products/rose-quartz-kurma-shree-yantra-3" },
      ];
    } else if (slug === "cats-eye-shree-yantra") {
      standardizedImages = [
        { url: "/images/cats-eye-shree-yantra.webp", public_id: "products/cats-eye-shree-yantra" },
        { url: "/images/cats-eye-shree-yantra-2.webp", public_id: "products/cats-eye-shree-yantra-2" },
        { url: "/images/cats-eye-shree-yantra-3.webp", public_id: "products/cats-eye-shree-yantra-3" },
      ];
    } else if (slug === "gomedh-shree-yantra") {
      standardizedImages = [
        { url: "/images/gomedh-shree-yantra.webp", public_id: "products/gomedh-shree-yantra" },
        { url: "/images/gomedh-shree-yantra-2.webp", public_id: "products/gomedh-shree-yantra-2" },
        { url: "/images/gomedh-shree-yantra-3.webp", public_id: "products/gomedh-shree-yantra-3" },
      ];
    } else if (slug === "jasper-shree-yantra") {
      standardizedImages = [
        { url: "/images/jasper-shree-yantra.webp", public_id: "products/jasper-shree-yantra" },
        { url: "/images/jasper-shree-yantra-2.webp", public_id: "products/jasper-shree-yantra-2" },
      ];
    } else if (slug === "lapis-lazuli-elephant-idols-set-of-2") {
      standardizedImages = [
        { url: "/images/lapis-lazuli-elephant-idols-set-of-2.webp", public_id: "products/lapis-lazuli-elephant-idols-set-of-2" },
        { url: "/images/lapis-lazuli-elephant-idols-set-of-2-2.webp", public_id: "products/lapis-lazuli-elephant-idols-set-of-2-2" },
        { url: "/images/lapis-lazuli-elephant-idols-set-of-2-3.webp", public_id: "products/lapis-lazuli-elephant-idols-set-of-2-3" },
      ];
    } else if (slug === "sunstone-ganesha") {
      standardizedImages = [
        { url: "/images/sunstone-ganesha.webp", public_id: "products/sunstone-ganesha" },
        { url: "/images/sunstone-ganesha-2.webp", public_id: "products/sunstone-ganesha-2" },
        { url: "/images/sunstone-ganesha-3.webp", public_id: "products/sunstone-ganesha-3" },
        { url: "/images/sunstone-ganesha-4.webp", public_id: "products/sunstone-ganesha-4" },
      ];
    } else if (slug === "tiger-eye-ganesha-idol") {
      standardizedImages = [
        { url: "/images/tiger-eye-ganesha-idol.webp", public_id: "products/tiger-eye-ganesha-idol" },
        { url: "/images/tiger-eye-ganesha-idol-2.webp", public_id: "products/tiger-eye-ganesha-idol-2" },
        { url: "/images/tiger-eye-ganesha-idol-3.webp", public_id: "products/tiger-eye-ganesha-idol-3" },
        { url: "/images/tiger-eye-ganesha-idol-4.webp", public_id: "products/tiger-eye-ganesha-idol-4" },
      ];
    } else if (slug === "emerald-ganesha-idol") {
      standardizedImages = [
        { url: "/images/emerald-ganesha-idol.webp", public_id: "products/emerald-ganesha-idol" },
        { url: "/images/emerald-ganesha-idol-2.webp", public_id: "products/emerald-ganesha-idol-2" },
        { url: "/images/emerald-ganesha-idol-3.webp", public_id: "products/emerald-ganesha-idol-3" },
        { url: "/images/emerald-ganesha-idol-4.webp", public_id: "products/emerald-ganesha-idol-4" },
      ];
    } else if (slug === "corundum-ruby-gemstone-ganesh-statue") {
      standardizedImages = [
        { url: "/images/corundum-ruby-gemstone-ganesh-statue.webp", public_id: "products/corundum-ruby-gemstone-ganesh-statue" },
        { url: "/images/corundum-ruby-gemstone-ganesh-statue-2.webp", public_id: "products/corundum-ruby-gemstone-ganesh-statue-2" },
      ];
    } else if (slug === "natural-jade-stone-ganesha-with-arch") {
      standardizedImages = [
        { url: "/images/natural-jade-stone-ganesha-with-arch.webp", public_id: "products/natural-jade-stone-ganesha-with-arch" },
        { url: "/images/natural-jade-stone-ganesha-with-arch-2.webp", public_id: "products/natural-jade-stone-ganesha-with-arch-2" },
        { url: "/images/natural-jade-stone-ganesha-with-arch-3.webp", public_id: "products/natural-jade-stone-ganesha-with-arch-3" },
        { url: "/images/natural-jade-stone-ganesha-with-arch-4.webp", public_id: "products/natural-jade-stone-ganesha-with-arch-4" },
      ];
    } else if (slug === "green-jade-stone-ganesha-with-arch") {
      standardizedImages = [
        { url: "/images/green-jade-stone-ganesha-with-arch.webp", public_id: "products/green-jade-stone-ganesha-with-arch" },
        { url: "/images/green-jade-stone-ganesha-with-arch-2.webp", public_id: "products/green-jade-stone-ganesha-with-arch-2" },
        { url: "/images/green-jade-stone-ganesha-with-arch-3.webp", public_id: "products/green-jade-stone-ganesha-with-arch-3" },
      ];
    } else if (slug === "dark-green-aventurine-ganesha-idol") {
      standardizedImages = [
        { url: "/images/dark-green-aventurine-ganesha-idol.webp", public_id: "products/dark-green-aventurine-ganesha-idol" },
        { url: "/images/dark-green-aventurine-ganesha-idol-2.webp", public_id: "products/dark-green-aventurine-ganesha-idol-2" },
        { url: "/images/dark-green-aventurine-ganesha-idol-3.webp", public_id: "products/dark-green-aventurine-ganesha-idol-3" },
      ];
    } else if (slug === "lapis-lazuli-ganesha-with-arch") {
      standardizedImages = [
        { url: "/images/lapis-lazuli-ganesha-with-arch.webp", public_id: "products/lapis-lazuli-ganesha-with-arch" },
        { url: "/images/lapis-lazuli-ganesha-with-arch-2.webp", public_id: "products/lapis-lazuli-ganesha-with-arch-2" },
        { url: "/images/lapis-lazuli-ganesha-with-arch-3.webp", public_id: "products/lapis-lazuli-ganesha-with-arch-3" },
      ];
    } else if (slug === "natural-lapis-lazuli-ganesha-idol") {
      standardizedImages = [
        { url: "/images/natural-lapis-lazuli-ganesha-idol.webp", public_id: "products/natural-lapis-lazuli-ganesha-idol" },
        { url: "/images/natural-lapis-lazuli-ganesha-idol-2.webp", public_id: "products/natural-lapis-lazuli-ganesha-idol-2" },
        { url: "/images/natural-lapis-lazuli-ganesha-idol-3.webp", public_id: "products/natural-lapis-lazuli-ganesha-idol-3" },
      ];
    } else if (slug === "intricately-carved-wooden-ganesha-shrine") {
      standardizedImages = [
        { url: "/images/intricately-carved-wooden-ganesha-shrine.webp", public_id: "products/intricately-carved-wooden-ganesha-shrine" },
        { url: "/images/intricately-carved-wooden-ganesha-shrine-2.webp", public_id: "products/intricately-carved-wooden-ganesha-shrine-2" },
        { url: "/images/intricately-carved-wooden-ganesha-shrine-3.webp", public_id: "products/intricately-carved-wooden-ganesha-shrine-3" },
      ];
    } else if (MULTI_IMAGE_SLUGS.has(slug)) {
      standardizedImages = [
        { url: `/images/${slug}.webp`, public_id: `products/${slug}` },
        { url: `/images/${slug}-2.webp`, public_id: `products/${slug}-2` },
      ];
    } else if (standardizedImages.length === 0) {
      standardizedImages = [
        { url: `/images/${slug}.webp`, public_id: `products/${slug}` },
      ];
    }
  }

  if (standardizedImages.length === 0) {
    standardizedImages = [{ url: "/Gemstone.webp", public_id: "placeholder" }];
  }

  return {
    ...product,
    name: cleanName,
    price: standardizedPrice,
    weight: standardizedWeight,
    size: standardizedSize,
    pricePerUnit: standardizedPricePerUnit,
    dimensions,
    detail: cleanDetail,
    description: cleanDescription,
    additionalInfo: formattedAdditionalInfo,
    faqs: productFaqs,
    images: standardizedImages,
    stock: (product.stock === 0 || product.stock === "0") ? 0 : (product.stock || 10),
  };
};

export const normalizeProductBaseName = (s = "") =>
  String(s)
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export const isSameCatalogProduct = (a, b) => {
  if (!a || !b) return false;
  if (a._id && b._id && String(a._id) === String(b._id)) return true;
  if (a.slug && b.slug && String(a.slug).toLowerCase() === String(b.slug).toLowerCase()) return true;
  const na = normalizeProductBaseName(a.name);
  const nb = normalizeProductBaseName(b.name);
  return Boolean(na && nb && na === nb);
};
