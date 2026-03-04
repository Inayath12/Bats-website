// import { useEffect, useState } from "react";
// import { useParams, Link } from "react-router-dom";
// import { Product, SizePrice } from "../types";
// import { useCurrency } from "../context/CurrencyContext";
// import { getWhatsAppLink } from "../lib/utils";
// import { ChevronLeft, MessageSquare, ShoppingBag, CheckCircle2, Loader2 } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";
// import { siteConfig, getAdvanceAmountFromConfig } from "../site.config";

// // const { customization, advancePayment } = siteConfig;

// // ─── Razorpay loader ──────────────────────────────────────────────────────────
// function loadRazorpay(): Promise<boolean> {
//   return new Promise((resolve) => {
//     if ((window as any).Razorpay) return resolve(true);
//     const script = document.createElement("script");
//     script.src = "https://checkout.razorpay.com/v1/checkout.js";
//     script.onload = () => resolve(true);
//     script.onerror = () => resolve(false);
//     document.body.appendChild(script);
//   });
// }

// // ─── Component ────────────────────────────────────────────────────────────────
// const ProductDetail = () => {
//   const { id } = useParams();
//   const { formatPrice, currency } = useCurrency();

//   const [product, setProduct]             = useState<Product | null>(null);
//   const [selectedImage, setSelectedImage] = useState<string>("");

//   // Size + weight
//   const [selectedSize, setSelectedSize]     = useState("");
//   const [selectedWeight, setSelectedWeight] = useState("");

//   // Dynamic selectors from config (handle_shape, profile, etc.)
//   // State: { [key]: selectedOption }
//   const [selectorValues, setSelectorValues] = useState<Record<string, string>>(() =>
//     Object.fromEntries(siteConfig.customization.selectors.map((s) => [s.key, s.options[0] ?? ""]))
//   );

//   // Dynamic add-ons from config
//   // State: { [key]: string (for text) | boolean (for toggle) }
//   const [addonValues, setAddonValues] = useState<Record<string, string | boolean>>(() =>
//     Object.fromEntries(
//       siteConfig.customization.addons.map((a) => [a.key, a.type === "text" ? "" : false])
//     )
//   );

//   // Extra order fields from config
//   const [extraFieldValues, setExtraFieldValues] = useState<Record<string, string>>(() =>
//     Object.fromEntries((siteConfig.customization.extraOrderFields ?? []).map((f) => [f.key, ""]))
//   );

//   // Order form
//   const [showOrderForm, setShowOrderForm]     = useState(false);
//   const [customerName, setCustomerName]       = useState("");
//   const [customerPhone, setCustomerPhone]     = useState("");
//   const [customerEmail, setCustomerEmail]     = useState("");
//   const [deliveryAddress, setDeliveryAddress] = useState("");
//   const [pinCode, setPinCode]                 = useState("");
//   const [paymentType, setPaymentType]         = useState<"full" | "advance">("full");
//   const [isProcessing, setIsProcessing]       = useState(false);
//   const [orderSuccess, setOrderSuccess]       = useState(false);

//   useEffect(() => {
//     fetch(`/api/products/${id}`)
//       .then((r) => r.json())
//       .then((data) => {
//         if (typeof data.size_prices === "string") {
//           try { data.size_prices = JSON.parse(data.size_prices); } catch { data.size_prices = []; }
//         }
//         setProduct(data);
//         if (data.images?.length > 0) setSelectedImage(data.images[0]);
//       });
//   }, [id]);

//   if (!product) return (
//     <div className="pt-40 flex items-center justify-center min-h-screen">
//       <Loader2 className="animate-spin text-gold" size={40} />
//     </div>
//   );

//   // ── Price helpers ────────────────────────────────────────────────────────
//   const getSizePriceObj = (): SizePrice | null =>
//     selectedSize && product.size_prices?.length
//       ? product.size_prices.find((sp) => sp.size === selectedSize) || null
//       : null;

//   const getBasePriceINR = (): number => getSizePriceObj()?.price_inr ?? product.price_inr;

//   const getBasePrice = (): number => {
//     const sp = getSizePriceObj();
//     if (sp) return currency === "INR" ? sp.price_inr : currency === "USD" ? sp.price_usd : sp.price_eur;
//     return currency === "INR" ? product.price_inr : currency === "USD" ? product.price_usd : product.price_eur;
//   };

//   const getAddonTotal = (): number =>
//     siteConfig.customization.addons.reduce((sum, addon) => {
//       const val = addonValues[addon.key];
//       const active = addon.type === "text" ? String(val).trim() !== "" : val === true;
//       return sum + (active ? addon.priceINR : 0);
//     }, 0);

//   const getTotalINR    = (): number => getBasePriceINR() + getAddonTotal();
//   const advanceAmount  = getAdvanceAmountFromConfig(getTotalINR());
//   const pendingAmount  = getTotalINR() - advanceAmount;

//   const originalPrice = getSizePriceObj()
//     ? null
//     : currency === "INR" ? product.original_price_inr
//     : currency === "USD" ? product.original_price_usd
//     : product.original_price_eur;
//   const hasDiscount   = originalPrice && getBasePrice() && originalPrice > getBasePrice();
//   const discountPct   = hasDiscount ? Math.round(((originalPrice! - getBasePrice()) / originalPrice!) * 100) : 0;

//   // ── Weight options ───────────────────────────────────────────────────────
//   const getWeightOptions = (): string[] => {
//     const opts = siteConfig.customization.weightOptions;
//     if (selectedSize && opts[selectedSize]) return opts[selectedSize];
//     if (product.willow_type && opts[product.willow_type]) return opts[product.willow_type];
//     return opts["default"] ?? [];
//   };
//   const weightOptions = getWeightOptions();

//   // ── Build customization object for DB/WhatsApp ───────────────────────────
//   const buildCustomizationObj = () => ({
//     size:   selectedSize,
//     weight: selectedWeight,
//     ...selectorValues,
//     ...Object.fromEntries(
//       siteConfig.customization.addons.map((a) => [a.key, addonValues[a.key]])
//     ),
//   });

//   // ── WhatsApp message ─────────────────────────────────────────────────────
//   const buildWhatsAppMessage = () => {
//     const lines: string[] = [
//       `Hi ${siteConfig.brand.name} Team,`,
//       ``,
//       `I would like to order:`,
//       ``,
//       `🏏 Product: ${product.name}`,
//     ];
//     if (selectedSize)   lines.push(`📐 Size: ${selectedSize}`);
//     if (selectedWeight) lines.push(`⚖️ Weight: ${selectedWeight}`);

//     siteConfig.customization.selectors.forEach((sel) => {
//       if (selectorValues[sel.key]) lines.push(`• ${sel.label}: ${selectorValues[sel.key]}`);
//     });

//     const addonLines: string[] = [];
//     siteConfig.customization.addons.forEach((addon) => {
//       const val = addonValues[addon.key];
//       if (addon.type === "text" && String(val).trim()) addonLines.push(`${addon.label}: "${val}" (+₹${addon.priceINR})`);
//       if (addon.type === "toggle" && val === true)     addonLines.push(`${addon.label} (+₹${addon.priceINR})`);
//     });
//     if (addonLines.length) lines.push(`✨ Add-ons:`, ...addonLines.map((l) => `  • ${l}`));

//     lines.push(``, `💰 Base: ₹${getBasePriceINR().toLocaleString()}`);
//     if (getAddonTotal() > 0) lines.push(`➕ Add-ons: ₹${getAddonTotal()}`);
//     lines.push(`💳 Total: ₹${getTotalINR().toLocaleString()}`, ``, `Please confirm availability. Thank you.`);
//     return lines.join("\n");
//   };

//   // ── Razorpay payment ─────────────────────────────────────────────────────
//   const handleRazorpayPayment = async () => {
//     if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim() || !pinCode.trim()) {
//       alert("Please fill in all required fields including PIN code.");
//       return;
//     }
//     // Validate required extra fields
//     for (const field of (siteConfig.customization.extraOrderFields ?? [])) {
//       if (field.required && !extraFieldValues[field.key]?.trim()) {
//         alert(`Please fill in: ${field.label}`);
//         return;
//       }
//     }

//     setIsProcessing(true);
//     const loaded = await loadRazorpay();
//     if (!loaded) { alert("Failed to load Razorpay."); setIsProcessing(false); return; }

//     try {
//       const res = await fetch("/api/orders/create", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           product_id:      product.id,
//           product_name:    product.name,
//           customer_name:   customerName,
//           customer_phone:  customerPhone,
//           customer_email:  customerEmail,
//           delivery_address: deliveryAddress,
//           pin_code:        pinCode,
//           extra_fields:    extraFieldValues,
//           customization:   buildCustomizationObj(),
//           base_price_inr:  getBasePriceINR(),
//           addon_price_inr: getAddonTotal(),
//           total_price_inr: getTotalINR(),
//           payment_type:    paymentType,
//         }),
//       });

//       const order = await res.json();
//       if (!order.razorpay_order_id) {
//         alert("Failed to create order. Please try again.");
//         setIsProcessing(false);
//         return;
//       }

//       const chargeAmount = paymentType === "advance" ? advanceAmount : getTotalINR();

//       const rzp = new (window as any).Razorpay({
//         key:         import.meta.env.VITE_RAZORPAY_KEY_ID,
//         amount:      Math.round(chargeAmount * 100),
//         currency:    "INR",
//         name:        siteConfig.brand.name,
//         description: `${product.name}${paymentType === "advance" ? " (Advance)" : ""}`,
//         order_id:    order.razorpay_order_id,
//         prefill:     { name: customerName, contact: customerPhone, email: customerEmail },
//         theme:       { color: siteConfig.colors.primary },
//         handler: async (response: any) => {
//           await fetch("/api/orders/verify", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({
//               order_id:             order.id,
//               razorpay_order_id:    response.razorpay_order_id,
//               razorpay_payment_id:  response.razorpay_payment_id,
//               razorpay_signature:   response.razorpay_signature,
//             }),
//           });
//           setIsProcessing(false);
//           setOrderSuccess(true);
//           setShowOrderForm(false);
//         },
//         modal: { ondismiss: () => setIsProcessing(false) },
//       });
//       rzp.open();
//     } catch (err) {
//       console.error(err);
//       alert("Something went wrong. Please try again.");
//       setIsProcessing(false);
//     }
//   };

//   // ─── Render ───────────────────────────────────────────────────────────────
//   return (
//     <section className="pt-32 pb-24 bg-white min-h-screen">
//       <div className="max-w-6xl mx-auto px-4">

//         <Link to="/catalog" className="inline-flex items-center text-zinc-500 hover:text-gold mb-8 transition-colors">
//           <ChevronLeft size={20} />
//           <span className="text-sm font-bold uppercase tracking-widest">Back to Collection</span>
//         </Link>

//         <div className="grid md:grid-cols-2 gap-12">

//           {/* ── Images ── */}
//           <div>
//             {product.video && <video src={product.video} controls className="w-full rounded-2xl mb-6" />}
//             <div className="rounded-2xl overflow-hidden mb-4 bg-zinc-100">
//               <img src={selectedImage} className="w-full h-[450px] object-cover" alt={product.name} />
//             </div>
//             <div className="flex gap-3 overflow-x-auto pb-1">
//               {product.images?.map((img, i) => (
//                 <img key={i} src={img} onClick={() => setSelectedImage(img)}
//                   className={`w-20 h-20 flex-shrink-0 object-cover rounded-lg cursor-pointer border-2 transition-all ${
//                     selectedImage === img ? "border-gold scale-105" : "border-transparent opacity-60"
//                   }`} />
//               ))}
//             </div>
//           </div>

//           {/* ── Details ── */}
//           <div className="space-y-6">
//             {product.featured && (
//               <span className="inline-block bg-gold text-black text-xs px-3 py-1 rounded-full font-bold">Featured</span>
//             )}

//             <div>
//               <p className="text-xs font-bold uppercase tracking-widest text-gold mb-1">
//                 {product.willow_type} • {product.grade}
//               </p>
//               <h1 className="text-3xl font-black text-zinc-900 mb-4">{product.name}</h1>
//               <div className="flex items-center gap-3 flex-wrap mb-2">
//                 <span className="text-3xl font-bold text-cricket-green">
//                   {selectedSize && getSizePriceObj()
//                     ? `₹${getSizePriceObj()!.price_inr.toLocaleString()}`
//                     : formatPrice(product)}
//                 </span>
//                 {hasDiscount && !selectedSize && (
//                   <>
//                     <span className="text-zinc-400 line-through text-lg">
//                       {new Intl.NumberFormat(undefined, { style: "currency", currency }).format(originalPrice!)}
//                     </span>
//                     <span className="bg-red-500 text-white text-xs px-2 py-1 rounded font-bold">{discountPct}% OFF</span>
//                   </>
//                 )}
//               </div>
//               {getAddonTotal() > 0 && (
//                 <p className="text-sm text-zinc-500">
//                   + ₹{getAddonTotal()} add-ons =
//                   <span className="font-bold text-zinc-900"> ₹{getTotalINR().toLocaleString()} total</span>
//                 </p>
//               )}
//             </div>

//             <p className="text-zinc-600">{product.description}</p>

//             <div className="text-sm text-zinc-600 space-y-1">
//               <div><strong>Willow:</strong> {product.willow_type}</div>
//               <div><strong>Grade:</strong> {product.grade}</div>
//             </div>

//             {/* ── Customization Panel ── */}
//             {(siteConfig.customization.sizes.length > 0 || weightOptions.length > 0 || siteConfig.customization.selectors.length > 0 || siteConfig.customization.addons.length > 0) && (
//               <div className="bg-zinc-50 rounded-2xl p-6 space-y-5 border border-zinc-100">
//                 <h3 className="font-black text-zinc-900 text-lg">Customize Your Order</h3>

//                 {/* ── Sizes ── */}
//                 {siteConfig.customization.sizes.length > 0 && (
//                   <div>
//                     <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
//                       Size {product.size_prices?.length ? <span className="text-gold">(price varies by size)</span> : ""}
//                     </label>
//                     <div className="flex flex-wrap gap-2">
//                       {siteConfig.customization.sizes.map((size) => {
//                         const sp = product.size_prices?.find((s) => s.size === size);
//                         return (
//                           <button key={size}
//                             onClick={() => { setSelectedSize(size); setSelectedWeight(""); }}
//                             className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
//                               selectedSize === size
//                                 ? "border-cricket-green bg-cricket-green text-white"
//                                 : "border-zinc-200 bg-white text-zinc-700 hover:border-gold"
//                             }`}>
//                             {size}
//                             {sp && <span className="block text-xs font-normal">₹{sp.price_inr.toLocaleString()}</span>}
//                           </button>
//                         );
//                       })}
//                     </div>
//                   </div>
//                 )}

//                 {/* ── Weight ── */}
//                 {weightOptions.length > 0 && (
//                   <div>
//                     <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Weight</label>
//                     <div className="flex flex-wrap gap-2">
//                       {weightOptions.map((w) => (
//                         <button key={w} onClick={() => setSelectedWeight(w)}
//                           className={`px-3 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
//                             selectedWeight === w
//                               ? "border-cricket-green bg-cricket-green text-white"
//                               : "border-zinc-200 bg-white text-zinc-700 hover:border-gold"
//                           }`}>
//                           {w}
//                         </button>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {/* ── Dynamic Selectors (handle, profile, etc.) ── */}
//                 {siteConfig.customization.selectors.map((selector) => (
//                   <div key={selector.key}>
//                     <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
//                       {selector.label}{selector.required && <span className="text-red-400 ml-1">*</span>}
//                     </label>
//                     <div className="flex flex-wrap gap-2">
//                       {selector.options.map((option) => (
//                         <button key={option}
//                           onClick={() => setSelectorValues((prev) => ({ ...prev, [selector.key]: option }))}
//                           className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
//                             selectorValues[selector.key] === option
//                               ? "border-cricket-green bg-cricket-green text-white"
//                               : "border-zinc-200 bg-white text-zinc-700 hover:border-gold"
//                           }`}>
//                           {option}
//                         </button>
//                       ))}
//                     </div>
//                   </div>
//                 ))}

//                 {/* ── Dynamic Add-ons ── */}
//                 {siteConfig.customization.addons.length > 0 && (
//                   <div>
//                     <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3">Add-ons</label>
//                     <div className="space-y-3">
//                       {siteConfig.customization.addons.map((addon) => {
//                         const val = addonValues[addon.key];

//                         if (addon.type === "text") {
//                           return (
//                             <div key={addon.key} className="bg-white rounded-xl p-4 border border-zinc-200">
//                               <div className="flex justify-between mb-2">
//                                 <div>
//                                   <span className="text-sm font-bold">{addon.label}</span>
//                                   {addon.description && <p className="text-xs text-zinc-400">{addon.description}</p>}
//                                 </div>
//                                 <span className="text-xs text-gold font-bold">+₹{addon.priceINR}</span>
//                               </div>
//                               <input
//                                 type="text"
//                                 placeholder={(addon as any).placeholder || `Enter ${addon.label.toLowerCase()}`}
//                                 value={String(val)}
//                                 onChange={(e) => setAddonValues((prev) => ({ ...prev, [addon.key]: e.target.value }))}
//                                 maxLength={(addon as any).maxLength || 50}
//                                 className="w-full px-3 py-2 bg-zinc-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold/20"
//                               />
//                             </div>
//                           );
//                         }

//                         // toggle
//                         return (
//                           <div key={addon.key}
//                             onClick={() => setAddonValues((prev) => ({ ...prev, [addon.key]: !prev[addon.key] }))}
//                             className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
//                               val === true ? "border-cricket-green bg-cricket-green/5" : "border-zinc-200 bg-white"
//                             }`}>
//                             <div>
//                               <p className="text-sm font-bold">{addon.label}</p>
//                               {addon.description && <p className="text-xs text-zinc-400">{addon.description}</p>}
//                             </div>
//                             <div className="flex items-center gap-3">
//                               <span className="text-xs text-gold font-bold">+₹{addon.priceINR}</span>
//                               <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
//                                 val === true ? "bg-cricket-green border-cricket-green" : "border-zinc-300"
//                               }`}>
//                                 {val === true && <div className="w-2 h-2 bg-white rounded-full" />}
//                               </div>
//                             </div>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}

//             {/* Specifications */}
//             {product.specifications && Object.keys(product.specifications).length > 0 && (
//               <div>
//                 <h3 className="font-bold mb-3 text-zinc-900">Technical Specifications</h3>
//                 <div className="border border-zinc-100 rounded-2xl overflow-hidden">
//                   {Object.entries(product.specifications).map(([k, v], idx) => (
//                     <div key={k} className={`flex justify-between p-3 text-sm ${idx % 2 === 0 ? "bg-zinc-50" : "bg-white"}`}>
//                       <span className="text-zinc-500">{k}</span>
//                       <span className="font-bold text-zinc-900">{v}</span>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Action Buttons */}
//             <div className="space-y-3 pt-2">
//               <button onClick={() => setShowOrderForm(true)}
//                 className="w-full bg-cricket-green hover:bg-cricket-green-dark text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-cricket-green/20">
//                 <ShoppingBag size={20} />
//                 <span>Buy Now — ₹{getTotalINR().toLocaleString()}</span>
//               </button>
//               <a href={getWhatsAppLink(buildWhatsAppMessage())} target="_blank" rel="noopener noreferrer"
//                 className="w-full border-2 border-cricket-green text-cricket-green hover:bg-cricket-green hover:text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-3">
//                 <MessageSquare size={20} />
//                 <span>Order via WhatsApp</span>
//               </a>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* ── Order Form Modal ── */}
//       <AnimatePresence>
//         {showOrderForm && (
//           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
//             className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
//             onClick={() => setShowOrderForm(false)}>
//             <motion.div initial={{ scale: 0.9, y: 40 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 40 }}
//               onClick={(e) => e.stopPropagation()}
//               className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl my-8">

//               <h2 className="text-2xl font-black mb-1">Complete Your Order</h2>
//               <p className="text-zinc-400 text-sm mb-6">Fill in your details to proceed to payment</p>

//               {/* Order Summary */}
//               <div className="bg-zinc-50 rounded-xl p-4 mb-6 text-sm space-y-1">
//                 <div className="flex justify-between font-bold text-zinc-900">
//                   <span>{product.name}</span>
//                   <span>₹{getBasePriceINR().toLocaleString()}</span>
//                 </div>
//                 {selectedSize   && <div className="text-zinc-500">Size: {selectedSize}</div>}
//                 {selectedWeight && <div className="text-zinc-500">Weight: {selectedWeight}</div>}
//                 {siteConfig.customization.selectors.map((sel) =>
//                   selectorValues[sel.key]
//                     ? <div key={sel.key} className="text-zinc-500">{sel.label}: {selectorValues[sel.key]}</div>
//                     : null
//                 )}
//                 {siteConfig.customization.addons.map((addon) => {
//                   const val = addonValues[addon.key];
//                   const active = addon.type === "text" ? String(val).trim() !== "" : val === true;
//                   if (!active) return null;
//                   return (
//                     <div key={addon.key} className="flex justify-between text-zinc-500">
//                       <span>{addon.label}{addon.type === "text" ? `: "${val}"` : ""}</span>
//                       <span>+₹{addon.priceINR}</span>
//                     </div>
//                   );
//                 })}
//                 <div className="flex justify-between font-black text-cricket-green pt-2 border-t border-zinc-200 text-base">
//                   <span>Total</span>
//                   <span>₹{getTotalINR().toLocaleString()}</span>
//                 </div>
//               </div>

//               {/* Standard fields */}
//               <div className="space-y-3 mb-4">
//                 <input required type="text" placeholder="Full Name *" value={customerName}
//                   onChange={(e) => setCustomerName(e.target.value)}
//                   className="w-full px-4 py-3 bg-zinc-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold/20" />
//                 <input required type="tel" placeholder="Phone Number *" value={customerPhone}
//                   onChange={(e) => setCustomerPhone(e.target.value)}
//                   className="w-full px-4 py-3 bg-zinc-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold/20" />
//                 <input type="email" placeholder="Email (for order confirmation)" value={customerEmail}
//                   onChange={(e) => setCustomerEmail(e.target.value)}
//                   className="w-full px-4 py-3 bg-zinc-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold/20" />
//                 <textarea required rows={3} placeholder="Full Delivery Address *" value={deliveryAddress}
//                   onChange={(e) => setDeliveryAddress(e.target.value)}
//                   className="w-full px-4 py-3 bg-zinc-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold/20 resize-none" />
//                 <input required type="text" placeholder="PIN Code *" maxLength={6}
//                   value={pinCode} onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
//                   className="w-full px-4 py-3 bg-zinc-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold/20" />

//                 {/* Extra fields from config */}
//                 {(siteConfig.customization.extraOrderFields ?? []).map((field) => {
//                   const commonClass = "w-full px-4 py-3 bg-zinc-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold/20";
//                   if (field.type === "textarea") return (
//                     <textarea key={field.key} placeholder={`${field.label}${field.required ? " *" : ""}`} rows={3}
//                       value={extraFieldValues[field.key] || ""}
//                       onChange={(e) => setExtraFieldValues((p) => ({ ...p, [field.key]: e.target.value }))}
//                       className={commonClass + " resize-none"} />
//                   );
//                   if (field.type === "select") return (
//                     <select key={field.key} value={extraFieldValues[field.key] || ""}
//                       onChange={(e) => setExtraFieldValues((p) => ({ ...p, [field.key]: e.target.value }))}
//                       className={commonClass}>
//                       <option value="">{field.label}{field.required ? " *" : ""}</option>
//                       {(field as any).options?.map((o: string) => <option key={o} value={o}>{o}</option>)}
//                     </select>
//                   );
//                   return (
//                     <input key={field.key} type={field.type} placeholder={`${field.label}${field.required ? " *" : ""}`}
//                       value={extraFieldValues[field.key] || ""}
//                       onChange={(e) => setExtraFieldValues((p) => ({ ...p, [field.key]: e.target.value }))}
//                       className={commonClass} />
//                   );
//                 })}
//               </div>

//               {/* Payment type — only show advance option if enabled in config */}
//               <div className="space-y-2 mb-5">
//                 <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Payment Option</p>
//                 <div onClick={() => setPaymentType("full")}
//                   className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
//                     paymentType === "full" ? "border-cricket-green bg-cricket-green/5" : "border-zinc-200 bg-white"
//                   }`}>
//                   <div>
//                     <p className="font-bold text-sm">Pay Full Amount</p>
//                     <p className="text-xs text-zinc-400">Complete payment now</p>
//                   </div>
//                   <p className="font-black text-cricket-green">₹{getTotalINR().toLocaleString()}</p>
//                 </div>

//                 {siteConfig.advancePayment.enabled && (
//                   <div onClick={() => setPaymentType("advance")}
//                     className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
//                       paymentType === "advance" ? "border-gold bg-gold/5" : "border-zinc-200 bg-white"
//                     }`}>
//                     <div>
//                       <p className="font-bold text-sm">Pay Advance</p>
//                       <p className="text-xs text-zinc-400">₹{pendingAmount.toLocaleString()} remaining on delivery</p>
//                     </div>
//                     <p className="font-black text-gold">₹{advanceAmount.toLocaleString()}</p>
//                   </div>
//                 )}
//               </div>

//               <button onClick={handleRazorpayPayment} disabled={isProcessing}
//                 className="w-full bg-cricket-green text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-60 transition-all">
//                 {isProcessing ? <Loader2 size={20} className="animate-spin" /> : <ShoppingBag size={20} />}
//                 {isProcessing ? "Processing..."
//                   : paymentType === "advance"
//                     ? `Pay Advance ₹${advanceAmount.toLocaleString()}`
//                     : `Pay ₹${getTotalINR().toLocaleString()}`}
//               </button>
//               <p className="text-center text-xs text-zinc-400 mt-3">Secured by Razorpay • UPI, Cards, Net Banking accepted</p>
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* ── Success Modal ── */}
//       <AnimatePresence>
//         {orderSuccess && (
//           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
//             className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//             <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
//               className="bg-white w-full max-w-sm rounded-3xl p-10 text-center shadow-2xl">
//               <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
//                 <CheckCircle2 size={40} />
//               </div>
//               <h2 className="text-2xl font-black mb-2">Order Placed!</h2>
//               <p className="text-zinc-500 mb-2">
//                 Thank you <strong>{customerName}</strong>! Your order for <strong>{product.name}</strong> has been confirmed.
//               </p>
//               {paymentType === "advance" && (
//                 <p className="text-sm text-yellow-600 font-semibold mb-4">
//                   ₹{pendingAmount.toLocaleString()} remaining will be collected on delivery.
//                 </p>
//               )}
//               <p className="text-zinc-400 text-sm mb-6">
//                 We'll contact you on <strong>{customerPhone}</strong> for delivery details.
//               </p>
//               <button onClick={() => setOrderSuccess(false)}
//                 className="w-full bg-cricket-green text-white font-bold py-3 rounded-2xl">
//                 Continue Shopping
//               </button>
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </section>
//   );
// };

// export default ProductDetail;


import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Product, SizePrice } from "../types";
import { useCurrency } from "../context/CurrencyContext";
import { getWhatsAppLink } from "../lib/utils";
import { ChevronLeft, MessageSquare, ShoppingBag, CheckCircle2, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { siteConfig, getAdvanceAmountFromConfig } from "../site.config";

// ─── Razorpay loader ──────────────────────────────────────────────────────────
function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

// ─── Component ────────────────────────────────────────────────────────────────
const ProductDetail = () => {
  const { id } = useParams();
  const { formatPrice, currency } = useCurrency();

  const [product, setProduct]             = useState<Product | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>("");

  // Size + weight
  const [selectedSize, setSelectedSize]     = useState("");
  const [selectedWeight, setSelectedWeight] = useState("");

  // Dynamic selectors from config (handle_shape, profile, etc.)
  // State: { [key]: selectedOption }
  const [selectorValues, setSelectorValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(siteConfig.customization.selectors.map((s) => [s.key, s.options[0] ?? ""]))
  );

  // Dynamic add-ons from config
  // State: { [key]: string (for text) | boolean (for toggle) }
  const [addonValues, setAddonValues] = useState<Record<string, string | boolean>>(() =>
    Object.fromEntries(
      siteConfig.customization.addons.map((a) => [a.key, a.type === "text" ? "" : false])
    )
  );

  // Extra order fields from config
  const [extraFieldValues, setExtraFieldValues] = useState<Record<string, string>>(() =>
    Object.fromEntries((siteConfig.customization.extraOrderFields ?? []).map((f) => [f.key, ""]))
  );

  // Order form
  const [showOrderForm, setShowOrderForm]     = useState(false);
  const [customerName, setCustomerName]       = useState("");
  const [customerPhone, setCustomerPhone]     = useState("");
  const [customerEmail, setCustomerEmail]     = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [pinCode, setPinCode]                 = useState("");
  const [paymentType, setPaymentType]         = useState<"full" | "advance">("full");
  const [isProcessing, setIsProcessing]       = useState(false);
  const [orderSuccess, setOrderSuccess]       = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (typeof data.size_prices === "string") {
          try { data.size_prices = JSON.parse(data.size_prices); } catch { data.size_prices = []; }
        }
        setProduct(data);
        if (data.images?.length > 0) setSelectedImage(data.images[0]);
      });
  }, [id]);

  if (!product) return (
    <div className="pt-40 flex items-center justify-center min-h-screen">
      <Loader2 className="animate-spin text-gold" size={40} />
    </div>
  );

  // ── Price helpers ────────────────────────────────────────────────────────
  const getSizePriceObj = (): SizePrice | null =>
    selectedSize && product.size_prices?.length
      ? product.size_prices.find((sp) => sp.size === selectedSize) || null
      : null;

  const getBasePriceINR = (): number => getSizePriceObj()?.price_inr ?? product.price_inr;

  const getBasePrice = (): number => {
    const sp = getSizePriceObj();
    if (sp) return currency === "INR" ? sp.price_inr : currency === "USD" ? sp.price_usd : sp.price_eur;
    return currency === "INR" ? product.price_inr : currency === "USD" ? product.price_usd : product.price_eur;
  };

  const getAddonTotal = (): number =>
    siteConfig.customization.addons.reduce((sum, addon) => {
      const val = addonValues[addon.key];
      const active = addon.type === "text" ? String(val).trim() !== "" : val === true;
      return sum + (active ? addon.priceINR : 0);
    }, 0);

  const getTotalINR    = (): number => getBasePriceINR() + getAddonTotal();
  const advanceAmount  = getAdvanceAmountFromConfig(getTotalINR());
  const pendingAmount  = getTotalINR() - advanceAmount;

  const originalPrice = getSizePriceObj()
    ? null
    : currency === "INR" ? product.original_price_inr
    : currency === "USD" ? product.original_price_usd
    : product.original_price_eur;
  const hasDiscount   = originalPrice && getBasePrice() && originalPrice > getBasePrice();
  const discountPct   = hasDiscount ? Math.round(((originalPrice! - getBasePrice()) / originalPrice!) * 100) : 0;

  // ── Weight options ───────────────────────────────────────────────────────
  const getWeightOptions = (): string[] => {
    const opts = siteConfig.customization.weightOptions;
    if (selectedSize && opts[selectedSize]) return opts[selectedSize];
    if (product.willow_type && opts[product.willow_type]) return opts[product.willow_type];
    return opts["default"] ?? [];
  };
  const weightOptions = getWeightOptions();

  // ── Build customization object for DB/WhatsApp ───────────────────────────
  const buildCustomizationObj = () => ({
    size:   selectedSize,
    weight: selectedWeight,
    ...selectorValues,
    ...Object.fromEntries(
      siteConfig.customization.addons.map((a) => [a.key, addonValues[a.key]])
    ),
  });

  // ── WhatsApp message ─────────────────────────────────────────────────────
  const buildWhatsAppMessage = () => {
    const lines: string[] = [
      `Hi ${siteConfig.brand.name} Team,`,
      ``,
      `I would like to order:`,
      ``,
      `🏏 Product: ${product.name}`,
    ];
    if (selectedSize)   lines.push(`📐 Size: ${selectedSize}`);
    if (selectedWeight) lines.push(`⚖️ Weight: ${selectedWeight}`);

    siteConfig.customization.selectors.forEach((sel) => {
      if (selectorValues[sel.key]) lines.push(`• ${sel.label}: ${selectorValues[sel.key]}`);
    });

    const addonLines: string[] = [];
    siteConfig.customization.addons.forEach((addon) => {
      const val = addonValues[addon.key];
      if (addon.type === "text" && String(val).trim()) addonLines.push(`${addon.label}: "${val}" (+₹${addon.priceINR})`);
      if (addon.type === "toggle" && val === true)     addonLines.push(`${addon.label} (+₹${addon.priceINR})`);
    });
    if (addonLines.length) lines.push(`✨ Add-ons:`, ...addonLines.map((l) => `  • ${l}`));

    lines.push(``, `💰 Base: ₹${getBasePriceINR().toLocaleString()}`);
    if (getAddonTotal() > 0) lines.push(`➕ Add-ons: ₹${getAddonTotal()}`);
    lines.push(`💳 Total: ₹${getTotalINR().toLocaleString()}`, ``, `Please confirm availability. Thank you.`);
    return lines.join("\n");
  };

  // ── Razorpay payment ─────────────────────────────────────────────────────
  const handleRazorpayPayment = async () => {
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim() || !pinCode.trim()) {
      alert("Please fill in all required fields including PIN code.");
      return;
    }
    // Validate required extra fields
    for (const field of (siteConfig.customization.extraOrderFields ?? [])) {
      if (field.required && !extraFieldValues[field.key]?.trim()) {
        alert(`Please fill in: ${field.label}`);
        return;
      }
    }

    setIsProcessing(true);
    const loaded = await loadRazorpay();
    if (!loaded) { alert("Failed to load Razorpay."); setIsProcessing(false); return; }

    try {
      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id:      product.id,
          product_name:    product.name,
          customer_name:   customerName,
          customer_phone:  customerPhone,
          customer_email:  customerEmail,
          delivery_address: deliveryAddress,
          pin_code:        pinCode,
          extra_fields:    extraFieldValues,
          customization:   buildCustomizationObj(),
          base_price_inr:  getBasePriceINR(),
          addon_price_inr: getAddonTotal(),
          total_price_inr: getTotalINR(),
          payment_type:    paymentType,
        }),
      });

      const order = await res.json();
      if (!order.razorpay_order_id) {
        alert("Failed to create order. Please try again.");
        setIsProcessing(false);
        return;
      }

      const chargeAmount = paymentType === "advance" ? advanceAmount : getTotalINR();

      const rzp = new (window as any).Razorpay({
        key:         import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount:      Math.round(chargeAmount * 100),
        currency:    "INR",
        name:        siteConfig.brand.name,
        description: `${product.name}${paymentType === "advance" ? " (Advance)" : ""}`,
        order_id:    order.razorpay_order_id,
        prefill:     { name: customerName, contact: customerPhone, email: customerEmail },
        theme:       { color: siteConfig.colors.primary },
        handler: async (response: any) => {
          await fetch("/api/orders/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              order_id:             order.id,
              razorpay_order_id:    response.razorpay_order_id,
              razorpay_payment_id:  response.razorpay_payment_id,
              razorpay_signature:   response.razorpay_signature,
            }),
          });
          setIsProcessing(false);
          setOrderSuccess(true);
          setShowOrderForm(false);
        },
        modal: { ondismiss: () => setIsProcessing(false) },
      });
      rzp.open();
    } catch (err) {
      console.error(err);
      alert("Something went wrong. Please try again.");
      setIsProcessing(false);
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <section className="pt-32 pb-24 bg-white min-h-screen">
      <div className="max-w-6xl mx-auto px-4">

        <Link to="/catalog" className="inline-flex items-center text-zinc-500 hover:text-gold mb-8 transition-colors">
          <ChevronLeft size={20} />
          <span className="text-sm font-bold uppercase tracking-widest">Back to Collection</span>
        </Link>

        <div className="grid md:grid-cols-2 gap-12">

          {/* ── Images ── */}
          <div>
            {product.video && <video src={product.video} controls className="w-full rounded-2xl mb-6" />}
            <div className="rounded-2xl overflow-hidden mb-4 bg-zinc-100">
              <img src={selectedImage} className="w-full h-[450px] object-cover" alt={product.name} />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images?.map((img, i) => (
                <img key={i} src={img} onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 flex-shrink-0 object-cover rounded-lg cursor-pointer border-2 transition-all ${
                    selectedImage === img ? "border-gold scale-105" : "border-transparent opacity-60"
                  }`} />
              ))}
            </div>
          </div>

          {/* ── Details ── */}
          <div className="space-y-6">
            {product.featured && (
              <span className="inline-block bg-gold text-black text-xs px-3 py-1 rounded-full font-bold">Featured</span>
            )}

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gold mb-1">
                {product.willow_type} • {product.grade}
              </p>
              <h1 className="text-3xl font-black text-zinc-900 mb-4">{product.name}</h1>
              <div className="flex items-center gap-3 flex-wrap mb-2">
                <span className="text-3xl font-bold text-cricket-green">
                  {selectedSize && getSizePriceObj()
                    ? `₹${getSizePriceObj()!.price_inr.toLocaleString()}`
                    : formatPrice(product)}
                </span>
                {hasDiscount && !selectedSize && (
                  <>
                    <span className="text-zinc-400 line-through text-lg">
                      {new Intl.NumberFormat(undefined, { style: "currency", currency }).format(originalPrice!)}
                    </span>
                    <span className="bg-red-500 text-white text-xs px-2 py-1 rounded font-bold">{discountPct}% OFF</span>
                  </>
                )}
              </div>
              {getAddonTotal() > 0 && (
                <p className="text-sm text-zinc-500">
                  + ₹{getAddonTotal()} add-ons =
                  <span className="font-bold text-zinc-900"> ₹{getTotalINR().toLocaleString()} total</span>
                </p>
              )}
            </div>

            <p className="text-zinc-600">{product.description}</p>

            <div className="text-sm text-zinc-600 space-y-1">
              <div><strong>Willow:</strong> {product.willow_type}</div>
              <div><strong>Grade:</strong> {product.grade}</div>
            </div>

            {/* ── Customization Panel ── */}
            {(siteConfig.customization.sizes.length > 0 || weightOptions.length > 0 || siteConfig.customization.selectors.length > 0 || siteConfig.customization.addons.length > 0) && (
              <div className="bg-zinc-50 rounded-2xl p-6 space-y-5 border border-zinc-100">
                <h3 className="font-black text-zinc-900 text-lg">Customize Your Order</h3>

                {/* ── Sizes ── */}
                {siteConfig.customization.sizes.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
                      Size {product.size_prices?.length ? <span className="text-gold">(price varies by size)</span> : ""}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {siteConfig.customization.sizes.map((size) => {
                        const sp = product.size_prices?.find((s) => s.size === size);
                        return (
                          <button key={size}
                            onClick={() => { setSelectedSize(size); setSelectedWeight(""); }}
                            className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
                              selectedSize === size
                                ? "border-cricket-green bg-cricket-green text-white"
                                : "border-zinc-200 bg-white text-zinc-700 hover:border-gold"
                            }`}>
                            {size}
                            {sp && <span className="block text-xs font-normal">₹{sp.price_inr.toLocaleString()}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ── Weight ── */}
                {weightOptions.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Weight</label>
                    <div className="flex flex-wrap gap-2">
                      {weightOptions.map((w) => (
                        <button key={w} onClick={() => setSelectedWeight(w)}
                          className={`px-3 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
                            selectedWeight === w
                              ? "border-cricket-green bg-cricket-green text-white"
                              : "border-zinc-200 bg-white text-zinc-700 hover:border-gold"
                          }`}>
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Dynamic Selectors (handle, profile, etc.) ── */}
                {siteConfig.customization.selectors.map((selector) => (
                  <div key={selector.key}>
                    <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
                      {selector.label}{selector.required && <span className="text-red-400 ml-1">*</span>}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {selector.options.map((option) => (
                        <button key={option}
                          onClick={() => setSelectorValues((prev) => ({ ...prev, [selector.key]: option }))}
                          className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
                            selectorValues[selector.key] === option
                              ? "border-cricket-green bg-cricket-green text-white"
                              : "border-zinc-200 bg-white text-zinc-700 hover:border-gold"
                          }`}>
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {/* ── Dynamic Add-ons ── */}
                {siteConfig.customization.addons.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3">Add-ons</label>
                    <div className="space-y-3">
                      {siteConfig.customization.addons.map((addon) => {
                        const val = addonValues[addon.key];

                        if (addon.type === "text") {
                          return (
                            <div key={addon.key} className="bg-white rounded-xl p-4 border border-zinc-200">
                              <div className="flex justify-between mb-2">
                                <div>
                                  <span className="text-sm font-bold">{addon.label}</span>
                                  {addon.description && <p className="text-xs text-zinc-400">{addon.description}</p>}
                                </div>
                                <span className="text-xs text-gold font-bold">+₹{addon.priceINR}</span>
                              </div>
                              <input
                                type="text"
                                placeholder={(addon as any).placeholder || `Enter ${addon.label.toLowerCase()}`}
                                value={String(val)}
                                onChange={(e) => setAddonValues((prev) => ({ ...prev, [addon.key]: e.target.value }))}
                                maxLength={(addon as any).maxLength || 50}
                                className="w-full px-3 py-2 bg-zinc-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold/20"
                              />
                            </div>
                          );
                        }

                        // toggle
                        return (
                          <div key={addon.key}
                            onClick={() => setAddonValues((prev) => ({ ...prev, [addon.key]: !prev[addon.key] }))}
                            className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                              val === true ? "border-cricket-green bg-cricket-green/5" : "border-zinc-200 bg-white"
                            }`}>
                            <div>
                              <p className="text-sm font-bold">{addon.label}</p>
                              {addon.description && <p className="text-xs text-zinc-400">{addon.description}</p>}
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-gold font-bold">+₹{addon.priceINR}</span>
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                                val === true ? "bg-cricket-green border-cricket-green" : "border-zinc-300"
                              }`}>
                                {val === true && <div className="w-2 h-2 bg-white rounded-full" />}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Specifications */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div>
                <h3 className="font-bold mb-3 text-zinc-900">Technical Specifications</h3>
                <div className="border border-zinc-100 rounded-2xl overflow-hidden">
                  {Object.entries(product.specifications).map(([k, v], idx) => (
                    <div key={k} className={`flex justify-between p-3 text-sm ${idx % 2 === 0 ? "bg-zinc-50" : "bg-white"}`}>
                      <span className="text-zinc-500">{k}</span>
                      <span className="font-bold text-zinc-900">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <button onClick={() => setShowOrderForm(true)}
                className="w-full bg-cricket-green hover:bg-cricket-green-dark text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-cricket-green/20">
                <ShoppingBag size={20} />
                <span>Buy Now — ₹{getTotalINR().toLocaleString()}</span>
              </button>
              <a href={getWhatsAppLink(buildWhatsAppMessage())} target="_blank" rel="noopener noreferrer"
                className="w-full border-2 border-cricket-green text-cricket-green hover:bg-cricket-green hover:text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-3">
                <MessageSquare size={20} />
                <span>Order via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── Order Form Modal ── */}
      <AnimatePresence>
        {showOrderForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setShowOrderForm(false)}>
            <motion.div initial={{ scale: 0.9, y: 40 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 40 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl my-8">

              <h2 className="text-2xl font-black mb-1">Complete Your Order</h2>
              <p className="text-zinc-400 text-sm mb-6">Fill in your details to proceed to payment</p>

              {/* Order Summary */}
              <div className="bg-zinc-50 rounded-xl p-4 mb-6 text-sm space-y-1">
                <div className="flex justify-between font-bold text-zinc-900">
                  <span>{product.name}</span>
                  <span>₹{getBasePriceINR().toLocaleString()}</span>
                </div>
                {selectedSize   && <div className="text-zinc-500">Size: {selectedSize}</div>}
                {selectedWeight && <div className="text-zinc-500">Weight: {selectedWeight}</div>}
                {siteConfig.customization.selectors.map((sel) =>
                  selectorValues[sel.key]
                    ? <div key={sel.key} className="text-zinc-500">{sel.label}: {selectorValues[sel.key]}</div>
                    : null
                )}
                {siteConfig.customization.addons.map((addon) => {
                  const val = addonValues[addon.key];
                  const active = addon.type === "text" ? String(val).trim() !== "" : val === true;
                  if (!active) return null;
                  return (
                    <div key={addon.key} className="flex justify-between text-zinc-500">
                      <span>{addon.label}{addon.type === "text" ? `: "${val}"` : ""}</span>
                      <span>+₹{addon.priceINR}</span>
                    </div>
                  );
                })}
                <div className="flex justify-between font-black text-cricket-green pt-2 border-t border-zinc-200 text-base">
                  <span>Total</span>
                  <span>₹{getTotalINR().toLocaleString()}</span>
                </div>
              </div>

              {/* Standard fields */}
              <div className="space-y-3 mb-4">
                <input required type="text" placeholder="Full Name *" value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold/20" />
                <input required type="tel" placeholder="Phone Number *" value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold/20" />
                <input type="email" placeholder="Email (for order confirmation)" value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold/20" />
                <textarea required rows={3} placeholder="Full Delivery Address *" value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold/20 resize-none" />
                <input required type="text" placeholder="PIN Code *" maxLength={6}
                  value={pinCode} onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                  className="w-full px-4 py-3 bg-zinc-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold/20" />

                {/* Extra fields from config */}
                {(siteConfig.customization.extraOrderFields ?? []).map((field) => {
                  const commonClass = "w-full px-4 py-3 bg-zinc-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold/20";
                  if (field.type === "textarea") return (
                    <textarea key={field.key} placeholder={`${field.label}${field.required ? " *" : ""}`} rows={3}
                      value={extraFieldValues[field.key] || ""}
                      onChange={(e) => setExtraFieldValues((p) => ({ ...p, [field.key]: e.target.value }))}
                      className={commonClass + " resize-none"} />
                  );
                  if (field.type === "select") return (
                    <select key={field.key} value={extraFieldValues[field.key] || ""}
                      onChange={(e) => setExtraFieldValues((p) => ({ ...p, [field.key]: e.target.value }))}
                      className={commonClass}>
                      <option value="">{field.label}{field.required ? " *" : ""}</option>
                      {(field as any).options?.map((o: string) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  );
                  return (
                    <input key={field.key} type={field.type} placeholder={`${field.label}${field.required ? " *" : ""}`}
                      value={extraFieldValues[field.key] || ""}
                      onChange={(e) => setExtraFieldValues((p) => ({ ...p, [field.key]: e.target.value }))}
                      className={commonClass} />
                  );
                })}
              </div>

              {/* Payment type — only show advance option if enabled in config */}
              <div className="space-y-2 mb-5">
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Payment Option</p>
                <div onClick={() => setPaymentType("full")}
                  className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    paymentType === "full" ? "border-cricket-green bg-cricket-green/5" : "border-zinc-200 bg-white"
                  }`}>
                  <div>
                    <p className="font-bold text-sm">Pay Full Amount</p>
                    <p className="text-xs text-zinc-400">Complete payment now</p>
                  </div>
                  <p className="font-black text-cricket-green">₹{getTotalINR().toLocaleString()}</p>
                </div>

                {siteConfig.advancePayment.enabled && (
                  <div onClick={() => setPaymentType("advance")}
                    className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      paymentType === "advance" ? "border-gold bg-gold/5" : "border-zinc-200 bg-white"
                    }`}>
                    <div>
                      <p className="font-bold text-sm">Pay Advance</p>
                      <p className="text-xs text-zinc-400">₹{pendingAmount.toLocaleString()} remaining on delivery</p>
                    </div>
                    <p className="font-black text-gold">₹{advanceAmount.toLocaleString()}</p>
                  </div>
                )}
              </div>

              <button onClick={handleRazorpayPayment} disabled={isProcessing}
                className="w-full bg-cricket-green text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-60 transition-all">
                {isProcessing ? <Loader2 size={20} className="animate-spin" /> : <ShoppingBag size={20} />}
                {isProcessing ? "Processing..."
                  : paymentType === "advance"
                    ? `Pay Advance ₹${advanceAmount.toLocaleString()}`
                    : `Pay ₹${getTotalINR().toLocaleString()}`}
              </button>
              <p className="text-center text-xs text-zinc-400 mt-3">Secured by Razorpay • UPI, Cards, Net Banking accepted</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Success Modal ── */}
      <AnimatePresence>
        {orderSuccess && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
              className="bg-white w-full max-w-sm rounded-3xl p-10 text-center shadow-2xl">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} />
              </div>
              <h2 className="text-2xl font-black mb-2">Order Placed!</h2>
              <p className="text-zinc-500 mb-2">
                Thank you <strong>{customerName}</strong>! Your order for <strong>{product.name}</strong> has been confirmed.
              </p>
              {paymentType === "advance" && (
                <p className="text-sm text-yellow-600 font-semibold mb-4">
                  ₹{pendingAmount.toLocaleString()} remaining will be collected on delivery.
                </p>
              )}
              <p className="text-zinc-400 text-sm mb-6">
                We'll contact you on <strong>{customerPhone}</strong> for delivery details.
              </p>
              <button onClick={() => setOrderSuccess(false)}
                className="w-full bg-cricket-green text-white font-bold py-3 rounded-2xl">
                Continue Shopping
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default ProductDetail;