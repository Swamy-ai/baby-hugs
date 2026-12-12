import { useEffect, useMemo, useRef, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp, updateDoc } from "firebase/firestore";
import { ArrowLeft, ArrowRight, ImagePlus, Package, Pencil, Plus, Search, Star, Trash2, X } from "lucide-react";
import { toast } from "react-toastify";
import { db } from "../../firestore";
import { normalizeProduct, uniqueCategories } from "../../lib/products";
import { formatINR } from "../../lib/site";
import { uploadImage } from "../../lib/cloudinary";
import Dialog from "../../components/ui/Dialog";
import { Button, ConfirmDialog, EmptyState, Input } from "../../components/admin/ui";

const EMPTY = { name: "", price: "", quantity: "", category: "", productId: "", images: [] };

function ProductForm({ open, initial, categories, allProducts, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [errors, setErrors] = useState({});
  const fileRef = useRef(null);
  const editing = Boolean(initial?.id);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      initial
        ? {
            name: initial.name === "Untitled" ? "" : initial.name || "",
            price: initial.price ?? "",
            quantity: initial.quantity ?? "",
            category: initial.category || "",
            productId: initial.productId || "",
            images: [...(initial.images || [])],
          }
        : EMPTY
    );
  }, [open, initial]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const addFiles = async (files) => {
    const list = Array.from(files || []);
    if (!list.length) return;
    setUploading((n) => n + list.length);
    await Promise.all(
      list.map(async (file) => {
        try {
          const url = await uploadImage(file);
          setForm((f) => ({ ...f, images: [...f.images, url] }));
        } catch (err) {
          toast.error(err.message);
        } finally {
          setUploading((n) => n - 1);
        }
      })
    );
    if (fileRef.current) fileRef.current.value = "";
  };

  const move = (i, d) =>
    setForm((f) => {
      const imgs = [...f.images];
      const j = i + d;
      if (j < 0 || j >= imgs.length) return f;
      [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
      return { ...f, images: imgs };
    });
  const makeCover = (i) => setForm((f) => ({ ...f, images: [f.images[i], ...f.images.filter((_, k) => k !== i)] }));
  const removeImg = (i) => setForm((f) => ({ ...f, images: f.images.filter((_, k) => k !== i) }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Enter a product name";
    const price = String(form.price).trim();
    if (!price) e.price = "Enter a price";
    else if (!/^\d+(\.\d{1,2})?$/.test(price)) e.price = "Numbers only, e.g. 399";
    const qty = String(form.quantity).trim();
    if (qty && !/^\d+$/.test(qty)) e.quantity = "Whole number, e.g. 5";
    const pid = form.productId.trim().toLowerCase();
    if (pid && allProducts.some((p) => p.id !== initial?.id && p.productId.toLowerCase() === pid)) e.productId = "Another product already uses this ID";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) return;
    if (uploading) return toast.info("Wait for the photos to finish uploading");
    setSaving(true);
    // Stored as strings, like the existing products.
    const data = {
      name: form.name.trim(),
      price: String(form.price).trim(),
      quantity: String(form.quantity).trim(),
      category: form.category.trim(),
      productId: form.productId.trim(),
      images: form.images,
      updatedAt: serverTimestamp(),
    };
    try {
      if (editing) await updateDoc(doc(db, "products", initial.id), data);
      else await addDoc(collection(db, "products"), { ...data, createdAt: serverTimestamp() });
      toast.success(editing ? "Product updated" : "Product added");
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Couldn't save: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editing ? "Edit product" : "Add product"}
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="soft" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving} disabled={uploading > 0}>
            {uploading ? `Uploading ${uploading}…` : editing ? "Save changes" : "Add product"}
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* photos */}
        <div>
          <p className="mb-2 text-sm font-bold">Photos</p>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {form.images.map((src, i) => (
              <div key={src + i} className="group relative aspect-square overflow-hidden rounded-2xl bg-[#fff4f8]">
                <img src={src} alt="" className="size-full object-contain mix-blend-multiply" />
                {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold text-white">Cover</span>}
                <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between gap-1">
                  <div className="flex gap-1">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="grid size-7 place-items-center rounded-full bg-white/95 shadow disabled:opacity-30" aria-label="Move left">
                      <ArrowLeft className="size-3.5" />
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === form.images.length - 1} className="grid size-7 place-items-center rounded-full bg-white/95 shadow disabled:opacity-30" aria-label="Move right">
                      <ArrowRight className="size-3.5" />
                    </button>
                  </div>
                  <div className="flex gap-1">
                    {i > 0 && (
                      <button type="button" onClick={() => makeCover(i)} className="grid size-7 place-items-center rounded-full bg-white/95 shadow" aria-label="Make cover photo" title="Make cover">
                        <Star className="size-3.5" />
                      </button>
                    )}
                    <button type="button" onClick={() => removeImg(i)} className="grid size-7 place-items-center rounded-full bg-white/95 text-rose-deep shadow" aria-label="Remove photo">
                      <X className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {Array.from({ length: uploading }, (_, i) => (
              <div key={`u${i}`} className="skeleton aspect-square rounded-2xl" />
            ))}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="grid aspect-square place-items-center rounded-2xl border-2 border-dashed border-line bg-white text-muted transition hover:border-rose/40 hover:text-rose-deep"
            >
              <span className="flex flex-col items-center gap-1 text-xs font-bold">
                <ImagePlus className="size-6" aria-hidden /> Add photos
              </span>
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addFiles(e.target.files)} aria-label="Upload photos" />
          <p className="mt-2 text-xs text-muted">The first photo is the cover. You can pick several photos at once.</p>
        </div>

        <Input label="Product name" value={form.name} onChange={set("name")} error={errors.name} placeholder="e.g. Cotton romper" autoFocus={!editing} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Price (₹)" inputMode="decimal" value={form.price} onChange={set("price")} error={errors.price} placeholder="399" />
          <Input label="Quantity in stock" inputMode="numeric" value={form.quantity} onChange={set("quantity")} error={errors.quantity} hint="0 shows “Sold out”. Leave empty to hide." placeholder="5" />
          <Input label="Product ID" value={form.productId} onChange={set("productId")} error={errors.productId} hint="Customers send this on WhatsApp" placeholder="12G060" />
        </div>
        <div>
          <Input label="Category" value={form.category} onChange={set("category")} list="bh-categories" placeholder="e.g. Baby products" hint="Pick an existing one or type a new one." />
          <datalist id="bh-categories">
            {categories.map((c) => (
              <option key={c.key} value={c.label} />
            ))}
          </datalist>
          {categories.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {categories.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, category: c.label }))}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${form.category.trim().toLowerCase() === c.key ? "bg-ink text-white" : "bg-white text-muted hover:text-ink"}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
}

export default function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [editing, setEditing] = useState(null); // null | {} (new) | product
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(
    () =>
      onSnapshot(
        collection(db, "products"),
        (snap) => {
          setProducts(snap.docs.map((d) => normalizeProduct({ id: d.id, ...d.data() })));
          setLoading(false);
        },
        (err) => {
          console.error(err);
          toast.error("Couldn't load products");
          setLoading(false);
        }
      ),
    []
  );

  const categories = useMemo(() => uniqueCategories(products), [products]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => !category || p.categoryKey === category)
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.productId.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products, query, category]);

  const soldOut = products.filter((p) => p.soldOut).length;

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteDoc(doc(db, "products", toDelete.id));
      toast.success(`Deleted “${toDelete.name}”`);
      setToDelete(null);
    } catch (err) {
      toast.error("Couldn't delete: " + err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Products</h1>
          <p className="mt-1 text-sm text-muted">
            {products.length} products{soldOut > 0 && ` · ${soldOut} sold out`}
          </p>
        </div>
        <Button onClick={() => setEditing({})}>
          <Plus className="size-4" aria-hidden /> Add product
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or product ID"
            className="h-12 w-full rounded-full border-2 border-line bg-white pl-11 pr-4 text-base focus:border-rose/50 focus:outline-none"
          />
        </label>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {[{ key: "", label: "All" }, ...categories].map((c) => (
            <button
              key={c.key || "all"}
              onClick={() => setCategory(c.key)}
              className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-bold transition ${category === c.key ? "bg-ink text-white" : "bg-white text-muted hover:text-ink"}`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="skeleton h-20 rounded-3xl" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <EmptyState icon={Package} title="No products yet" body="Add your first product with photos, price and an ID customers can send on WhatsApp." action={<Button onClick={() => setEditing({})}>Add product</Button>} />
        ) : visible.length === 0 ? (
          <EmptyState icon={Search} title="Nothing matches" body="Try another search or category." />
        ) : (
          <ul className="space-y-2.5">
            {visible.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-3xl bg-white p-2.5 pr-3 shadow-soft sm:gap-4">
                <button onClick={() => setEditing(p)} className="size-16 shrink-0 overflow-hidden rounded-2xl bg-[#fff4f8] sm:size-20" aria-label={`Edit ${p.name}`}>
                  {p.images[0] ? <img src={p.images[0]} alt="" className="size-full object-contain mix-blend-multiply" /> : <Package className="m-auto size-6 text-muted" />}
                </button>
                <button onClick={() => setEditing(p)} className="min-w-0 flex-1 text-left">
                  <p className="truncate font-bold first-letter:uppercase">{p.name}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                    {p.productId && <span>#{p.productId}</span>}
                    {p.category && <span>· {p.category}</span>}
                    <span>· {p.images.length} photo{p.images.length === 1 ? "" : "s"}</span>
                  </p>
                </button>
                <div className="hidden text-right sm:block">
                  <p className="font-display text-lg font-semibold text-rose-deep">{formatINR(p.price) || "—"}</p>
                  <p className={`text-xs font-bold ${p.soldOut ? "text-rose-deep" : "text-muted"}`}>
                    {p.soldOut ? "Sold out" : p.quantityNum !== null ? `${p.quantityNum} in stock` : "Stock not set"}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button onClick={() => setEditing(p)} className="grid size-10 place-items-center rounded-full text-muted hover:bg-cream hover:text-ink" aria-label={`Edit ${p.name}`}>
                    <Pencil className="size-4" />
                  </button>
                  <button onClick={() => setToDelete(p)} className="grid size-10 place-items-center rounded-full text-muted hover:bg-blush hover:text-rose-deep" aria-label={`Delete ${p.name}`}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ProductForm open={editing !== null} initial={editing && editing.id ? editing : null} categories={categories} allProducts={products} onClose={() => setEditing(null)} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this product?"
        body={toDelete ? `“${toDelete.name}” will be removed from the shop. This can't be undone.` : ""}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
        loading={deleting}
      />
    </div>
  );
}
