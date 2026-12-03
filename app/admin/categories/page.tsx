'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { SingleImageUpload } from '@/components/admin/ImageUploadField';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  order: number;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');

  const load = async () => {
    const res = await fetch('/api/admin/categories', { credentials: 'include' });
    if (res.ok) {
      const json = await res.json();
      setCategories(json.data?.categories ?? []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, image: image || undefined }),
    });
    if (res.ok) {
      toast.success('Category added');
      setName('');
      setDescription('');
      setImage('');
      load();
    } else {
      const json = await res.json();
      toast.error(json.message || 'Error');
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Category deleted');
      load();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Product Categories</h1>

      <Card>
        <CardHeader>
          <CardTitle>Add Category</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="flex flex-wrap gap-3">
              <Input
                required
                placeholder="Category Name (e.g. Moringa Tea)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="max-w-xs"
              />
              <Input
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="flex-1 min-w-[200px]"
              />
            </div>
            <SingleImageUpload
              label="Category Image (Auto WebP)"
              value={image}
              onChange={setImage}
              folder="moringa-categories"
            />
            <Button type="submit">Add Category</Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Card key={c._id}>
            <CardContent className="flex items-start justify-between p-4">
              <div>
                <p className="font-semibold">{c.name}</p>
                <p className="text-xs text-muted-foreground">/{c.slug}</p>
                {c.description && <p className="mt-1 text-xs">{c.description}</p>}
              </div>
              <button
                onClick={() => handleDelete(c._id)}
                className="text-muted-foreground hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
