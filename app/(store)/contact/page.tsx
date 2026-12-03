'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useSettings } from '@/contexts/SettingsContext';

export default function ContactPage() {
  const settings = useSettings();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/cms/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(json.message);
        setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      } else {
        toast.error(json.message || 'Could not send message');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold text-moringa-900">Contact Us</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Questions about organic moringa orders, bulk wholesale, or our Wellness Partner network?
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-3">
        <div className="space-y-4">
          <div className="rounded-2xl border bg-card p-5 space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-moringa-700 shrink-0" />
              <div>
                <p className="font-semibold">Email</p>
                <p className="text-muted-foreground">{settings.contactEmail}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-moringa-700 shrink-0" />
              <div>
                <p className="font-semibold">Phone</p>
                <p className="text-muted-foreground">{settings.contactPhone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-moringa-700 shrink-0" />
              <div>
                <p className="font-semibold">Farm & Office</p>
                <p className="text-muted-foreground">{settings.address}</p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="md:col-span-2 rounded-2xl border bg-card p-6 shadow-sm space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Your Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              required
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              placeholder="Phone (optional)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              required
              placeholder="Subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>
          <Textarea
            required
            rows={5}
            placeholder="How can we help you?"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Message'}
          </Button>
        </form>
      </div>
    </div>
  );
}
