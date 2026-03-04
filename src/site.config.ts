// ============================================================
//  SITE CONFIG — Edit this ONE file to deploy a new client.
//  Every field on every page, every dropdown option, every
//  add-on price — all controlled from here. No other files
//  need to change for a new client.
// ============================================================

export const siteConfig = {

  // ─── Brand ────────────────────────────────────────────────
  brand: {
    name: "Your Brand Name",
    tagline: "Crafted for Professionals",
    description: "Premium handcrafted cricket bats for the elite players.",
    logo: null,               // "/logo.png" or null (shows text)
    favicon: "/favicon.ico",
    yearsOfExcellence: 10,
  },

  // ─── Colors ───────────────────────────────────────────────
  colors: {
    primary: "#004d00",
    primaryDark: "#003300",
    accent: "#d4af37",
    background: "#fdfaf5",
  },

  // ─── Contact ──────────────────────────────────────────────
  contact: {
    whatsapp: "+919705646297",
    email: "youremail@gmail.com",
    address: "Hyderabad, Telangana",
    instagram: "#",
    facebook: "",
    twitter: "",
  },

  // ─── Currency ─────────────────────────────────────────────
  currencies: ["INR", "USD", "EUR"] as const,
  defaultCurrency: "INR" as const,

  // ─── Admin (credentials live in server.ts) ─────────────────
  admin: {
    note: "Change username/password in server.ts → /api/admin/login",
  },

  // ─── Razorpay ─────────────────────────────────────────────
  razorpay: {
    note: "Set VITE_RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET in Render env vars",
  },

  // ─── Advance Payment ──────────────────────────────────────
  // ⚠️ If you change tiers here, update getAdvanceAmount() in server.ts too
  advancePayment: {
    enabled: true,
    tiers: [
      { upTo: 10000,    advance: 500  },
      { upTo: 15000,    advance: 1000 },
      { upTo: Infinity, advance: 1500 },
    ],
  },

  // ─── Product Customization ────────────────────────────────
  // This drives EVERYTHING on the product detail page:
  // sizes, weights, selectors, add-ons — all from here.
  customization: {

    // ── Sizes ──────────────────────────────────────────────
    // Set to [] to hide the size selector entirely
    sizes: ["Size 3", "Size 4", "Size 5", "Size 6", "Harrow", "Full Size"],

    // ── Weight options ─────────────────────────────────────
    // Keys can be:
    //   - An exact size name from sizes[] above → used when that size is selected
    //   - A willow_type value from your DB → used as fallback when no size selected
    //   - "default" → used if nothing else matches
    // Set weightOptions: {} to hide the weight selector entirely
    weightOptions: {
      "Size 3":         ["800g–850g", "850g–900g"],
      "Size 4":         ["800g–850g", "850g–900g"],
      "Size 5":         ["850g–900g", "900g–950g", "950g–1000g"],
      "Size 6":         ["950g–1000g", "1000g–1050g", "1050g–1100g"],
      "Harrow":         ["1100g–1150g", "1150g–1200g"],
      "Full Size":      ["1150g–1200g", "1200g–1250g", "1250g–1300g"],
      "Kashmir Willow": ["1150g–1200g", "1200g–1250g", "1250g–1300g"],
      "English Willow": ["1120g–1150g", "1150g–1180g", "1200g–1250g"],
      "default":        ["1150g–1200g", "1200g–1250g", "1250g–1300g"],
    } as Record<string, string[]>,

    // ── Selectors ─────────────────────────────────────────
    // Each selector is a dropdown/button group on the product page.
    // Set selectors: [] to hide all selectors.
    // Fields:
    //   key        → saved in DB (no spaces, snake_case)
    //   label      → shown to customer
    //   options    → list of choices
    //   required   → shows * and validates before payment
    selectors: [
      {
        key: "handle_shape",
        label: "Handle Shape",
        options: ["Round Handle", "Semi Oval Handle"],
        required: false,
      },
      {
        key: "profile",
        label: "Profile",
        options: ["Duckbill Profile", "Mid to Low", "SRT"],
        required: false,
      },
      // ── Add more selectors for other clients, e.g.: ──
      // {
      //   key: "color",
      //   label: "Color",
      //   options: ["Black", "White", "Red"],
      //   required: true,
      // },
      // {
      //   key: "material",
      //   label: "Material",
      //   options: ["Leather", "Synthetic"],
      //   required: false,
      // },
    ],

    // ── Add-ons ────────────────────────────────────────────
    // type: "text"   → shows a text input (e.g. engraving text)
    // type: "toggle" → shows a yes/no clickable card
    // Set addons: [] to hide add-ons section entirely
    addons: [
      {
        key: "laser_engraving",
        label: "Laser Engraving",
        description: "Custom text engraved on the bat",
        priceINR: 100,
        type: "text" as const,
        placeholder: "Enter text to engrave (leave blank to skip)",
        maxLength: 30,
      },
      {
        key: "threading",
        label: "Threading",
        description: "Professional bat threading",
        priceINR: 100,
        type: "toggle" as const,
      },
      {
        key: "extra_grip",
        label: "Extra Grip",
        description: "Premium quality extra grip",
        priceINR: 50,
        type: "toggle" as const,
      },
      // ── Add more for other clients, e.g.: ──
      // {
      //   key: "monogram",
      //   label: "Monogram",
      //   description: "Gold monogram on the shoe",
      //   priceINR: 200,
      //   type: "toggle" as const,
      // },
    ],

    // ── Order form fields ──────────────────────────────────
    // Controls what fields appear in the checkout form.
    // Built-in fields always shown: name, phone, address, pin code.
    // Add extra fields here if needed.
    // type: "text" | "email" | "tel" | "textarea" | "select"
    extraOrderFields: [
      // Example: uncomment to add a field
      // {
      //   key: "shoe_size",
      //   label: "Your Shoe Size",
      //   type: "text" as const,
      //   placeholder: "e.g. UK 9",
      //   required: true,
      // },
    ],
  },

  // ─── Homepage ─────────────────────────────────────────────
  homepage: {
    heroTagline: "Crafted for Victory",
    heroTitle: "PREMIUM",
    heroTitleAccent: "WILLOW",
    heroTitleEnd: "MASTERPIECES",
    heroSubtitle: "Experience the elite craftsmanship of English and Kashmir Willow bats. Hand-selected for performance, trusted by professionals.",
    heroImage: "https://t3.ftcdn.net/jpg/03/63/44/38/360_F_363443852_32aPQw2o5ogHyUnO5svdf4MpQfxTNXcH.jpg",
    heroCtaPrimary: "Explore Collection",
    heroCtaSecondary: "Contact Dealer",
    heroWhatsappMessage: "Hi, I'd like to inquire about your bats.",

    showLimitedTimeOffer: true,
    limitedOfferDays: 2,
    showTrustedByProfessionals: true,
    showProductRunway: true,

    trustCards: [
      { icon: "ShieldCheck", title: "Hand Selected Willow",  description: "Every cleft is personally inspected for grain quality, density, and performance potential.", color: "primary" },
      { icon: "Hammer",      title: "Direct from Craftsmen", description: "No middlemen. We work directly with master bat makers to ensure authentic quality.",          color: "accent"  },
      { icon: "Users",       title: "Trusted by Players",    description: "Used by professional and club cricketers across the globe for match-winning performances.",   color: "primary" },
    ],

    ctaTitle:    "READY TO FIND YOUR PERFECT MATCH?",
    ctaSubtitle: "Our experts are here to help you choose the right bat for your playing style.",
    ctaButton:   "Add Your Details",
  },

  // ─── Catalog ──────────────────────────────────────────────
  catalog: {
    title: "OUR COLLECTION",
    searchPlaceholder: "Search bats...",
    filterField: "willow_type" as const,
    filterLabel: "Willow Type",
    emptyMessage: "No bats found matching your criteria.",
  },

  // ─── About ────────────────────────────────────────────────
  about: {
    heroImage: "https://wallpapercave.com/wp/wp2644646.jpg",
    heroTitle: "OUR STORY",
    heroSubtitle: "A passion for cricket, a commitment to craftsmanship, and the pursuit of the perfect willow.",
    storyTitle: "CRAFTING VICTORY",
    storyParagraph1: "'Your Brand Here' was born from a simple observation: the soul of a great innings lies in the quality of the wood. Our journey started in the heart of Kashmir and the lush forests of England, where we source only the finest willow clefts.",
    storyParagraph2: "We believe that every batsman deserves a tool that feels like an extension of their own arm. That's why we work directly with master craftsmen who have spent decades perfecting the art of bat making.",
    storyImage: "https://5.imimg.com/data5/SELLER/Default/2022/12/UY/ND/GI/164169714/61xi8sto7cl-sx569--1000x1000.jpg",
    values: [
      { icon: "Shield", title: "Quality",     description: "Uncompromising standards in willow selection and manufacturing." },
      { icon: "Target", title: "Performance", description: "Engineered for maximum power, balance, and pick-up."             },
      { icon: "Heart",  title: "Trust",       description: "Building lasting relationships with players at every level."      },
    ],
  },

  // ─── Refund Policy ────────────────────────────────────────
  refundPolicy: {
    returnWindowDays: 7,
    customSections: [
      {
        title: "Final Sale Policy",
        content: "Due to the premium nature of professional sports equipment and the specific craftsmanship involved in each 'your brand' bat, all sales are considered final.",
      },
      {
        title: "Replacements",
        content: "Defective or damaged items are eligible for replacement within 7 days of delivery.",
        hasList: true,
        listItems: ["Proof of purchase", "Clear photographs or videos of the defect/damage", "The item must be in its original, unused condition"],
      },
      {
        title: "Process",
        content: "If you encounter any issues with your order, please contact us immediately via WhatsApp.",
      },
    ],
    footerNote: "'your brand' reserves the right to refuse a replacement if the product shows signs of misuse, improper knocking-in, or damage caused by the user.",
  },

  // ─── SEO ──────────────────────────────────────────────────
  seo: {
    title: "'your brand name' — Premium Cricket Bats",
    description: "Handcrafted cricket bats from Kashmir and English willow. Built for power hitters.",
    keywords: "cricket bat, english willow, kashmir willow, premium cricket equipment",
  },

  // ─── Professional Videos ──────────────────────────────────
  professionalVideos: [
    { id: 1, name: "Hard Pressing",           video: "/videos/hard-pressing.MP4"             },
    { id: 2, name: "Expert's Trust",          video: "/videos/trusted-by-professional.MP4"   },
    { id: 3, name: "Sixer",                   video: "/videos/Six.MP4"                       },
    { id: 4, name: "Rocket Ping",             video: "/videos/rocket-ping.MP4"               },
    { id: 5, name: "Trusted by professional", video: "/videos/trusted-by-professional-2.MP4" },
  ],

};

export type SiteConfig = typeof siteConfig;

// ─── Helper: compute advance amount from config tiers ────────────────────────
// Use this in ProductDetail.tsx so logic stays in sync with server.ts
export function getAdvanceAmountFromConfig(total: number): number {
  for (const tier of siteConfig.advancePayment.tiers) {
    if (total < tier.upTo) return tier.advance;
  }
  return siteConfig.advancePayment.tiers[siteConfig.advancePayment.tiers.length - 1].advance;
}
