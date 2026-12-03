'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Copy, Plus, Star, Trash2, Upload } from 'lucide-react';
import {
  MultiImageUpload,
  type UploadedImageItem,
} from '@/components/admin/ImageUploadField';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { formatCurrency } from '@/lib/utils';
import type { ProductDTO } from '@/types';

interface CategoryOption {
  _id: string;
  name: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showCsv, setShowCsv] = useState(false);
  const [csvText, setCsvText] = useState(
    'name,categorySlug,sku,variantName,weightGrams,mrp,price,stock,bv,pv\nOrganic Moringa Leaf Powder,moringa-powder,MRG-PWD-500,500g Pouch,500,699,549,80,300,30'
  );
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    shortDescription: '',
    description: '<p>100% pure organic moringa product.</p>',
    benefits: '<p>Supports natural immunity and sustained energy.</p>',
    usage: '<p>Take 1 teaspoon daily with warm water or smoothies.</p>',
    ingredients: '100% Organic Moringa Oleifera',
    category: '',
    tags: 'moringa,organic',
    images: [{ url: '/images/placeholder-product.svg', order: 0 }] as UploadedImageItem[],
    variantName: '250g Pack',
    sku: '',
    weightGrams: 250,
    mrp: 499,
    price: 399,
    stock: 100,
    lowStockThreshold: 10,
    bv: 200,
    pv: 20,
    status: 'published' as 'draft' | 'published',
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    mlmEligible: true,
    gstRate: 5,
  });

  const load = async () => {
    const [pRes, cRes] = await Promise.all([
      fetch('/api/admin/products?limit=50', { credentials: 'include' }),
      fetch('/api/admin/categories', { credentials: 'include' }),
    ]);
    if (pRes.ok) {
      const pJson = await pRes.json();
      setProducts(pJson.data?.items ?? []);
    }
    if (cRes.ok) {
      const cJson = await cRes.json();
      const cats = (cJson.data?.categories ?? []) as CategoryOption[];
      setCategories(cats);
      if (cats[0] && !form.category) {
        setForm((prev) => ({ ...prev, category: cats[0]._id }));
      }
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      shortDescription: form.shortDescription,
      description: form.description,
      benefits: form.benefits,
      usage: form.usage,
      ingredients: form.ingredients,
      category: form.category,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      images:
        form.images.length > 0
          ? form.images
          : [{ url: '/images/placeholder-product.svg', order: 0 }],
      variants: [
        {
          name: form.variantName,
          sku: form.sku || `MRG-${Date.now().toString().slice(-5)}`,
          weightGrams: Number(form.weightGrams),
          mrp: Number(form.mrp),
          price: Number(form.price),
          stock: Number(form.stock),
          lowStockThreshold: Number(form.lowStockThreshold),
          bv: Number(form.bv),
          pv: Number(form.pv),
          isActive: true,
        },
      ],
      status: form.status,
      isFeatured: form.isFeatured,
      isBestSeller: form.isBestSeller,
      isNewArrival: form.isNewArrival,
      mlmEligible: form.mlmEligible,
      gstRate: Number(form.gstRate),
    };

    const res = await fetch(
      editingId ? `/api/admin/products/${editingId}` : '/api/admin/products',
      {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );
    const json = await res.json();
    if (res.ok) {
      toast.success(editingId ? 'Product updated' : 'Product created');
      setShowForm(false);
      setEditingId(null);
      load();
    } else {
      toast.error(json.message || 'Save failed');
    }
  };

  const handleDuplicate = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: 'POST' });
    if (res.ok) {
      toast.success('Product duplicated');
      load();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Product deleted');
      load();
    }
  };

  const handleToggleFeatured = async (id: string, currentFeatured: boolean) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isFeatured: !currentFeatured }),
    });
    if (res.ok) {
      toast.success(!currentFeatured ? 'Added to Homepage Featured Slider' : 'Removed from Featured');
      load();
    } else {
      toast.error('Could not update featured status');
    }
  };

  const handleCsvUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/products/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ csv: csvText }),
    });
    const json = await res.json();
    if (res.ok) {
      toast.success(json.message);
      setShowCsv(false);
      load();
    } else {
      toast.error(json.message || 'CSV import failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Products & Inventory</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowCsv(!showCsv)} className="gap-1.5">
            <Upload className="h-4 w-4" />
            CSV Bulk Upload
          </Button>
          <Button
            onClick={() => {
              setEditingId(null);
              setShowForm(!showForm);
            }}
            className="gap-1.5"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

      {showCsv && (
        <Card>
          <CardHeader>
            <CardTitle>Bulk CSV Import</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCsvUpload} className="space-y-3">
              <Textarea
                rows={6}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="font-mono text-xs"
              />
              <Button type="submit">Import Products</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? 'Edit Product' : 'Create Product'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
              <Input
                required
                placeholder="Product Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <Select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <Input
                required
                placeholder="Short Description"
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                className="sm:col-span-2"
              />
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">Description</label>
                <RichTextEditor
                  value={form.description}
                  onChange={(val) => setForm({ ...form, description: val })}
                />
              </div>

              <Input
                placeholder="Variant Name (e.g. 250g)"
                value={form.variantName}
                onChange={(e) => setForm({ ...form, variantName: e.target.value })}
              />
              <Input
                required
                placeholder="SKU (e.g. MRG-PWD-250)"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
              />
              <Input
                type="number"
                placeholder="Price (INR)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              />
              <Input
                type="number"
                placeholder="MRP (INR)"
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })}
              />
              <Input
                type="number"
                placeholder="Stock"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
              />
              <Input
                type="number"
                placeholder="Business Volume (BV)"
                value={form.bv}
                onChange={(e) => setForm({ ...form, bv: Number(e.target.value) })}
              />
              <div className="sm:col-span-2">
                <MultiImageUpload
                  images={form.images}
                  onChange={(imgs) => setForm({ ...form, images: imgs })}
                  folder="moringa-products"
                />
              </div>
              <Select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as 'draft' | 'published' })
                }
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>

              <div className="sm:col-span-2 flex flex-wrap gap-4 text-xs">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.mlmEligible}
                    onChange={(e) => setForm({ ...form, mlmEligible: e.target.checked })}
                  />
                  MLM Commission Eligible
                </label>
              </div>

              <div className="sm:col-span-2 flex gap-2">
                <Button type="submit">Save Product</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Variants / Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">MLM BV</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const v = p.variants[0];
              return (
                <tr key={p._id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-xs">
                    {typeof p.category === 'object' ? p.category.name : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {v ? `${v.name} — ${formatCurrency(v.price)}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        (v?.stock ?? 0) <= (v?.lowStockThreshold ?? 10)
                          ? 'warning'
                          : 'success'
                      }
                    >
                      {v?.stock ?? 0}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {p.mlmEligible ? `${v?.bv ?? 0} BV` : 'Disabled'}
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      size="sm"
                      variant={p.isFeatured ? 'default' : 'outline'}
                      onClick={() => handleToggleFeatured(p._id, p.isFeatured)}
                      className="gap-1"
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${p.isFeatured ? 'fill-amber-300 text-amber-300' : ''}`}
                      />
                      {p.isFeatured ? 'Featured' : 'Set Featured'}
                    </Button>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={p.status === 'published' ? 'default' : 'secondary'}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 flex gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(p._id);
                        setForm((prev) => ({
                          ...prev,
                          name: p.name,
                          shortDescription: p.shortDescription,
                          description: p.description,
                          category:
                            typeof p.category === 'object' ? p.category._id : p.category,
                          images: p.images?.length
                            ? p.images
                            : [{ url: '/images/placeholder-product.svg', order: 0 }],
                          variantName: v?.name || '250g Pack',
                          sku: v?.sku || '',
                          price: v?.price ?? 399,
                          mrp: v?.mrp ?? 499,
                          stock: v?.stock ?? 50,
                          bv: v?.bv ?? 200,
                          status: p.status,
                          isFeatured: p.isFeatured,
                          mlmEligible: p.mlmEligible,
                        }));
                        setShowForm(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDuplicate(p._id)}
                      title="Duplicate"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(p._id)}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
