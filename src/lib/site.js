/*
 * Everything the owner can change from Admin → Settings lives in one
 * Firestore doc: settings/site. It is PUBLIC-READ, so never put private
 * data in it. When the doc is missing (or a field is missing) the values
 * below are used, so the site behaves like it did before settings existed.
 * Reading settings never writes to Firestore.
 */
export const SETTINGS_DOC = ["settings", "site"];

/*
 * Text the customer sees can be a plain string (same in every language) or
 * a { en, te, hi } object. localize() picks the visitor's language and falls
 * back to English.
 */
export const DEFAULT_SETTINGS = {
  store: {
    name: "BabyHugs",
    tagline: {
      en: "From peaceful naps to playful giggles — comfort lives here.",
      te: "ప్రశాంతమైన నిద్రల నుండి ఆనందకరమైన నవ్వుల వరకు — కంఫర్ట్ ఇక్కడే ఉంది.",
      hi: "शांत नींद से लेकर हँसी-खुशी तक — आराम यहाँ बसता है।",
    },
    location: { en: "Aswaraopeta", te: "అశ్వారావుపేట", hi: "अश्वारावपेटा" },
    mapLat: 17.244765307693726,
    mapLng: 81.13347332883612,
    whatsapp: "917286031435",
    // Public web address, used in card links sent to customers. Empty = the address the admin is open on.
    siteUrl: "",
    orderMessage:
      "Hi BabyHugs! I'd like to order:\n{name}\nProduct ID: {id}\nPrice: ₹{price}",
    howToOrder: {
      en: "Tap “Order on WhatsApp” on any product, or send us the product ID on WhatsApp. We'll confirm size, availability and delivery.",
      te: "ఏ ప్రోడక్ట్‌పైనైనా “WhatsAppలో ఆర్డర్ చేయండి” నొక్కండి, లేదా ప్రోడక్ట్ IDని మాకు WhatsAppలో పంపండి. సైజు, లభ్యత, డెలివరీ వివరాలు మేము ధృవీకరిస్తాము.",
      hi: "किसी भी प्रोडक्ट पर “WhatsApp पर ऑर्डर करें” दबाएँ, या प्रोडक्ट ID हमें WhatsApp पर भेजें। साइज़, उपलब्धता और डिलीवरी हम कन्फ़र्म करेंगे।",
    },
  },
  announcement: {
    enabled: true,
    text: {
      en: "Order in one tap on WhatsApp · Collect stamps and save on your next buy",
      te: "WhatsAppలో ఒక్క ట్యాప్‌తో ఆర్డర్ · స్టాంపులు సేకరించి తదుపరి కొనుగోలుపై ఆదా చేయండి",
      hi: "WhatsApp पर एक टैप में ऑर्डर · स्टैम्प जमा करें और अगली ख़रीद पर बचत करें",
    },
  },
  hero: {
    eyebrow: {
      en: "Kids clothing & baby essentials · Aswaraopeta",
      te: "పిల్లల దుస్తులు & బేబీ అవసరాలు · అశ్వారావుపేట",
      hi: "बच्चों के कपड़े और बेबी ज़रूरतें · अश्वारावपेटा",
    },
    // Wrap a word in *stars* to highlight it.
    title: {
      en: "Every little thing, wrapped in a *hug*",
      te: "ప్రతి చిన్న వస్తువు, *ప్రేమ*తో చుట్టి",
      hi: "हर छोटी चीज़, *प्यार* में लिपटी",
    },
    subtitle: {
      en: "Clothes, care essentials and gifts for newborns to 10-year-olds — chosen with the same love we'd give our own children. Browse, tap, and order on WhatsApp.",
      te: "నవజాత శిశువుల నుండి 10 ఏళ్ల పిల్లల వరకు దుస్తులు, అవసరమైన వస్తువులు, బహుమతులు — మా సొంత పిల్లలకు ఇచ్చే ప్రేమతోనే ఎంచుకున్నవి. చూడండి, ఎంచుకోండి, WhatsAppలో ఆర్డర్ చేయండి.",
      hi: "नवजात से 10 साल तक के बच्चों के लिए कपड़े, ज़रूरी सामान और तोहफ़े — उसी प्यार से चुने गए जो हम अपने बच्चों को देते हैं। देखें, चुनें और WhatsApp पर ऑर्डर करें।",
    },
    highlights: {
      en: ["Newborn to 10 years", "Order on WhatsApp", "Rewards on every visit", "Visit us in Aswaraopeta"],
      te: ["నవజాత నుండి 10 ఏళ్ల వరకు", "WhatsAppలో ఆర్డర్", "ప్రతి సందర్శనకు బహుమతులు", "అశ్వారావుపేటలో మా షాప్"],
      hi: ["नवजात से 10 साल तक", "WhatsApp पर ऑर्डर", "हर विज़िट पर इनाम", "अश्वारावपेटा में हमारी दुकान"],
    },
    imageUrl: "", // optional photo; when empty the illustration is shown
  },
  promise: {
    enabled: true,
    title: {
      en: "We care for your little ones as our own",
      te: "మీ పిల్లలను మా సొంత పిల్లల్లా ప్రేమగా చూసుకుంటాము",
      hi: "हम आपके बच्चों की देखभाल अपने बच्चों की तरह करते हैं",
    },
  },
  welcome: {
    // First visit: ask which language to show.
    enabled: true,
    messages: {
      en: "Welcome to BabyHugs. We care for your children as our own.",
      te: "బేబీహగ్స్‌కు స్వాగతం. మీ పిల్లలను మా పిల్లల్లా ప్రేమగా చూసుకుంటాము.",
      hi: "बेबीहग्स में आपका स्वागत है। हम आपके बच्चों की देखभाल अपने बच्चों की तरह करते हैं।",
    },
  },
  loyalty: {
    enabled: true,
    showOnStorefront: true,
    programName: { en: "Little Wardrobe Rewards", te: "లిటిల్ వార్డ్‌రోబ్ రివార్డ్స్", hi: "लिटिल वॉर्डरोब रिवॉर्ड्स" },
    minBill: 1000,
    stampsRequired: 3,
    rewardPercent: 50,
    rewardCap: 0, // 0 = no cap
    redeemBillEarnsStamp: false,
    terms: "", // extra conditions, shown under the auto-generated rules
  },
  birthday: {
    // Birthday wishes the owner sends on WhatsApp from Admin → Birthdays.
    enabled: true,
    // {child}, {parent}, {age} (the age they turn) and {store} are filled in.
    message: {
      en: "Happy birthday, {child}! 🎂🎈\nWishing you a year full of smiles and hugs.\n\nWith love from all of us at {store}. Visit us this week for a little birthday surprise! 🎁",
      te: "పుట్టినరోజు శుభాకాంక్షలు, {child}! 🎂🎈\nఈ సంవత్సరం నవ్వులు, ప్రేమతో నిండాలని కోరుకుంటున్నాము.\n\n{store} కుటుంబం నుండి ప్రేమతో. ఈ వారం షాప్‌కి రండి, చిన్న పుట్టినరోజు సర్‌ప్రైజ్ ఉంది! 🎁",
      hi: "जन्मदिन मुबारक हो, {child}! 🎂🎈\nआपका साल मुस्कान और प्यार से भरा रहे।\n\n{store} परिवार की ओर से ढेर सारा प्यार। इस हफ़्ते दुकान आइए, एक छोटा सा जन्मदिन सरप्राइज़ है! 🎁",
    },
  },
};

const isPlainObject = (v) => v && typeof v === "object" && !Array.isArray(v);

const isLocalized = (v) => isPlainObject(v) && "en" in v;

/** Pick the visitor's language from a string or { en, te, hi } value. */
export function localize(value, lang) {
  if (isPlainObject(value)) {
    const v = value[lang];
    const empty = v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
    return empty ? value.en : v;
  }
  return value;
}

export function mapsDirectionsLink(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function mapsEmbedUrl(lat, lng) {
  return `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
}

export function mergeSettings(base, override) {
  if (!isPlainObject(override)) return base;
  const out = { ...base };
  for (const key of Object.keys(base)) {
    const o = override[key];
    if (o === undefined || o === null) continue;
    if (isLocalized(base[key])) {
      // localized text: accept a plain string/array or a { en, te, hi } object
      if (typeof o === "string" || Array.isArray(o)) out[key] = o;
      else if (isPlainObject(o)) out[key] = { ...base[key], ...o };
    } else if (isPlainObject(base[key])) out[key] = mergeSettings(base[key], o);
    else if (typeof base[key] === typeof o && Array.isArray(base[key]) === Array.isArray(o))
      out[key] = o;
  }
  return out;
}

/** Replace {placeholders} in a template string. */
export function fillTemplate(template, values) {
  return String(template || "").replace(/\{(\w+)\}/g, (m, k) =>
    values[k] !== undefined && values[k] !== null ? String(values[k]) : ""
  );
}

export function whatsappLink(number, text) {
  const digits = String(number || "").replace(/\D/g, "");
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${q}`;
}

export function formatINR(value) {
  const n = Number(String(value ?? "").replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || String(value ?? "").trim() === "") return "";
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function orderLink(store, product) {
  const text = fillTemplate(store.orderMessage, {
    name: product.name,
    id: product.productId || "-",
    price: product.priceNum ?? product.price ?? "",
  });
  return whatsappLink(store.whatsapp, text);
}

export function restockLink(store, product) {
  const id = product.productId ? ` (ID: ${product.productId})` : "";
  return whatsappLink(store.whatsapp, `Hi ${store.name}! Will "${product.name}"${id} be back in stock?`);
}

/** Plain-language rules, always generated from the current numbers. t = useLang().t */
export function loyaltySummary(loyalty, t) {
  const n = Math.max(1, Number(loyalty.stampsRequired) || 1);
  const cap = Number(loyalty.rewardCap) > 0 ? t("rw.cap", { amount: formatINR(loyalty.rewardCap) }) : "";
  return t("rw.summary", { amount: formatINR(loyalty.minBill), n, pct: loyalty.rewardPercent, cap });
}
