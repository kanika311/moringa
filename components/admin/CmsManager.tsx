'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { SingleImageUpload } from '@/components/admin/ImageUploadField';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';

type CmsTab = 'banners' | 'pages' | 'blog' | 'faq' | 'testimonials' | 'homepage';

export function CmsManager({ initialTab = 'banners' }: { initialTab?: CmsTab }) {
  const [tab, setTab] = useState<CmsTab>(initialTab);
  const [data, setData] = useState<{
    banners: Array<{ _id: string; title: string; subtitle?: string; imageUrl: string; position: string }>;
    pages: Array<{ _id: string; title: string; slug: string; content: string }>;
    blogs: Array<{ _id: string; title: string; slug: string; category: string; excerpt: string }>;
    faqs: Array<{ _id: string; question: string; answer: string; category: string }>;
    testimonials: Array<{ _id: string; name: string; roleOrCity: string; rating: number; quote: string }>;
  }>({ banners: [], pages: [], blogs: [], faqs: [], testimonials: [] });

  const [bannerForm, setBannerForm] = useState({
    title: '',
    subtitle: '',
    ctaText: 'Shop Moringa',
    ctaLink: '/shop',
    imageUrl: '/images/hero-moringa.svg',
    position: 'hero',
  });
  const [pageForm, setPageForm] = useState({ title: '', slug: '', content: '<p>Page content...</p>' });
  const [blogForm, setBlogForm] = useState({
    title: '',
    excerpt: '',
    content: '<p>Write moringa wellness article...</p>',
    coverImage: '/images/placeholder-product.svg',
    category: 'Wellness',
  });
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', category: 'General' });
  const [testForm, setTestForm] = useState({
    name: '',
    roleOrCity: 'Verified Customer',
    rating: 5,
    quote: '',
    avatar: '',
  });

  const [sections, setSections] = useState([
    { key: 'hero', title: 'Hero Slider', enabled: true, order: 1 },
    { key: 'categories', title: 'Categories Grid', enabled: true, order: 2 },
    { key: 'featured', title: 'Featured Moringa Products', enabled: true, order: 3 },
    { key: 'benefits', title: 'Moringa Benefits', enabled: true, order: 4 },
    { key: 'testimonials', title: 'Customer Testimonials', enabled: true, order: 5 },
    { key: 'blog', title: 'Blog Preview', enabled: true, order: 6 },
    { key: 'newsletter', title: 'Newsletter Signup', enabled: true, order: 7 },
  ]);

  const load = async () => {
    const [cmsRes, setRes] = await Promise.all([
      fetch('/api/admin/cms', { credentials: 'include' }),
      fetch('/api/admin/settings', { credentials: 'include' }),
    ]);
    if (cmsRes.ok) {
      const json = await cmsRes.json();
      setData(json.data);
    }
    if (setRes.ok) {
      const sJson = await setRes.json();
      if (sJson.data?.settings?.homepageSections?.length) {
        setSections(sJson.data.settings.homepageSections);
      }
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveEntity = async (
    entity: 'banner' | 'page' | 'blog' | 'faq' | 'testimonial',
    payload: Record<string, unknown>
  ) => {
    const res = await fetch('/api/admin/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity, data: payload }),
    });
    const json = await res.json();
    if (res.ok) {
      toast.success('Saved!');
      load();
    } else {
      toast.error(json.message || 'Save failed');
    }
  };

  const deleteEntity = async (entity: string, id: string) => {
    const res = await fetch(`/api/admin/cms?entity=${entity}&id=${id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      toast.success('Deleted');
      load();
    }
  };

  const saveHomepageSections = async () => {
    const res = await fetch('/api/admin/settings', { credentials: 'include' });
    const current = res.ok ? (await res.json()).data?.settings : {};
    const putRes = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...current, homepageSections: sections }),
    });
    if (putRes.ok) toast.success('Homepage sections saved');
  };

  const tabs: Array<{ id: CmsTab; label: string }> = [
    { id: 'banners', label: 'Banners' },
    { id: 'pages', label: 'Static Pages' },
    { id: 'blog', label: 'Blog Manager' },
    { id: 'faq', label: 'FAQs' },
    { id: 'testimonials', label: 'Testimonials' },
    { id: 'homepage', label: 'Homepage Builder' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Content Management (CMS)</h1>
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <Button
              key={t.id}
              size="sm"
              variant={tab === t.id ? 'default' : 'outline'}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </Button>
          ))}
        </div>
      </div>

      {tab === 'banners' && (
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Add Banner</CardTitle></CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveEntity('banner', bannerForm);
                }}
                className="grid gap-3 sm:grid-cols-2"
              >
                <Input required placeholder="Banner Title" value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} />
                <Input placeholder="Subtitle" value={bannerForm.subtitle} onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })} />
                <Input placeholder="CTA Text" value={bannerForm.ctaText} onChange={(e) => setBannerForm({ ...bannerForm, ctaText: e.target.value })} />
                <Input placeholder="CTA Link" value={bannerForm.ctaLink} onChange={(e) => setBannerForm({ ...bannerForm, ctaLink: e.target.value })} />
                <div className="sm:col-span-2">
                  <SingleImageUpload
                    label="Banner Image (Auto WebP)"
                    value={bannerForm.imageUrl}
                    onChange={(url) => setBannerForm({ ...bannerForm, imageUrl: url })}
                    folder="moringa-banners"
                  />
                </div>
                <Select value={bannerForm.position} onChange={(e) => setBannerForm({ ...bannerForm, position: e.target.value })}>
                  <option value="hero">Hero Slider</option>
                  <option value="promo">Promo Strip</option>
                </Select>
                <Button type="submit" className="w-fit">Save Banner</Button>
              </form>
            </CardContent>
          </Card>

          {data.banners.map((b) => (
            <Card key={b._id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-semibold">{b.title}</p>
                  <p className="text-xs text-muted-foreground">{b.subtitle} ({b.position})</p>
                </div>
                <button onClick={() => deleteEntity('banner', b._id)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === 'pages' && (
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Create Static Page</CardTitle></CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveEntity('page', pageForm);
                }}
                className="space-y-3"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input required placeholder="Page Title (e.g. About Us)" value={pageForm.title} onChange={(e) => setPageForm({ ...pageForm, title: e.target.value })} />
                  <Input placeholder="Slug (e.g. about)" value={pageForm.slug} onChange={(e) => setPageForm({ ...pageForm, slug: e.target.value })} />
                </div>
                <RichTextEditor value={pageForm.content} onChange={(val) => setPageForm({ ...pageForm, content: val })} />
                <Button type="submit">Save Page</Button>
              </form>
            </CardContent>
          </Card>

          {data.pages.map((pg) => (
            <Card key={pg._id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-semibold">{pg.title}</p>
                  <p className="text-xs text-muted-foreground">/pages/{pg.slug}</p>
                </div>
                <button onClick={() => deleteEntity('page', pg._id)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === 'blog' && (
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Publish Blog Article</CardTitle></CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveEntity('blog', blogForm);
                }}
                className="space-y-3"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input required placeholder="Article Title" value={blogForm.title} onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })} />
                  <Input placeholder="Category" value={blogForm.category} onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })} />
                </div>
                <Input required placeholder="Short Excerpt" value={blogForm.excerpt} onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })} />
                <SingleImageUpload
                  label="Blog Cover Image (Auto WebP)"
                  value={blogForm.coverImage}
                  onChange={(url) => setBlogForm({ ...blogForm, coverImage: url })}
                  folder="moringa-blog"
                />
                <RichTextEditor value={blogForm.content} onChange={(val) => setBlogForm({ ...blogForm, content: val })} />
                <Button type="submit">Publish Post</Button>
              </form>
            </CardContent>
          </Card>

          {data.blogs.map((post) => (
            <Card key={post._id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-semibold">{post.title}</p>
                  <p className="text-xs text-muted-foreground">/blog/{post.slug} • {post.category}</p>
                </div>
                <button onClick={() => deleteEntity('blog', post._id)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === 'faq' && (
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Add FAQ</CardTitle></CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveEntity('faq', faqForm);
                }}
                className="space-y-3"
              >
                <Input required placeholder="Question" value={faqForm.question} onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })} />
                <Textarea required placeholder="Answer" value={faqForm.answer} onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })} />
                <Button type="submit">Add FAQ</Button>
              </form>
            </CardContent>
          </Card>

          {data.faqs.map((f) => (
            <Card key={f._id}>
              <CardContent className="flex items-start justify-between p-4">
                <div>
                  <p className="font-semibold text-sm">{f.question}</p>
                  <p className="text-xs text-muted-foreground mt-1">{f.answer}</p>
                </div>
                <button onClick={() => deleteEntity('faq', f._id)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === 'testimonials' && (
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Add Testimonial</CardTitle></CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveEntity('testimonial', testForm);
                }}
                className="grid gap-3 sm:grid-cols-2"
              >
                <Input required placeholder="Customer Name" value={testForm.name} onChange={(e) => setTestForm({ ...testForm, name: e.target.value })} />
                <Input placeholder="City or Partner Rank" value={testForm.roleOrCity} onChange={(e) => setTestForm({ ...testForm, roleOrCity: e.target.value })} />
                <div className="sm:col-span-2">
                  <SingleImageUpload
                    label="Avatar (Auto WebP, optional)"
                    value={testForm.avatar}
                    onChange={(url) => setTestForm({ ...testForm, avatar: url })}
                    folder="moringa-testimonials"
                  />
                </div>
                <Textarea required placeholder="Quote" value={testForm.quote} onChange={(e) => setTestForm({ ...testForm, quote: e.target.value })} className="sm:col-span-2" />
                <Button type="submit" className="w-fit">Add Testimonial</Button>
              </form>
            </CardContent>
          </Card>

          {data.testimonials.map((t) => (
            <Card key={t._id}>
              <CardContent className="flex items-start justify-between p-4">
                <div>
                  <p className="font-semibold text-sm">{t.name} ({t.roleOrCity})</p>
                  <p className="text-xs text-muted-foreground mt-1">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <button onClick={() => deleteEntity('testimonial', t._id)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === 'homepage' && (
        <Card>
          <CardHeader><CardTitle>Homepage Section Builder</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {sections.map((sec, idx) => (
              <div key={sec.key} className="flex items-center justify-between rounded-xl border p-3">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={sec.enabled}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, enabled: e.target.checked } : s))
                      )
                    }
                  />
                  <span className="font-medium text-sm">{sec.title}</span>
                </div>
                <Input
                  type="number"
                  value={sec.order}
                  onChange={(e) =>
                    setSections((prev) =>
                      prev.map((s, i) => (i === idx ? { ...s, order: Number(e.target.value) } : s))
                    )
                  }
                  className="w-20"
                />
              </div>
            ))}
            <Button onClick={saveHomepageSections}>Save Homepage Layout</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
