import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firestore";
import { normalizeProduct } from "../lib/products";
import SiteHeader from "../components/site/SiteHeader";
import SiteFooter from "../components/site/SiteFooter";
import Hero, { PromiseBand } from "../components/site/Hero";
import ShopSection from "../components/site/ShopSection";
import RewardsSection from "../components/site/RewardsSection";
import QuickView from "../components/site/QuickView";
import HowToOrderDialog from "../components/site/HowToOrderDialog";
import LanguagePicker from "../components/site/LanguagePicker";
import LocationSection from "../components/site/LocationSection";
import WhatsAppFab from "../components/site/WhatsAppFab";
import InstallPrompt from "../components/site/InstallPrompt";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [howOpen, setHowOpen] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "products"),
      (snap) => {
        setProducts(snap.docs.map((d) => normalizeProduct({ id: d.id, ...d.data() })));
        setError(null);
        setLoading(false);
      },
      (err) => {
        console.error("Error fetching products:", err);
        setError(err);
        setLoading(false);
      }
    );
    return unsub;
  }, []);

  // Keep an open quick view in sync with live edits from the admin panel.
  const selectedLive = useMemo(
    () => (selected ? products.find((p) => p.id === selected.id) || selected : null),
    [selected, products]
  );

  return (
    <div className="storefront min-h-dvh">
      <SiteHeader onHowToOrder={() => setHowOpen(true)} />
      <main>
        <Hero />
        <PromiseBand />
        <ShopSection products={products} loading={loading} error={error} onOpen={setSelected} />
        <RewardsSection />
        <LocationSection />
      </main>
      <SiteFooter />
      <WhatsAppFab />
      <QuickView product={selectedLive} onClose={() => setSelected(null)} />
      <HowToOrderDialog open={howOpen} onClose={() => setHowOpen(false)} />
      <LanguagePicker />
      <InstallPrompt />
    </div>
  );
}
