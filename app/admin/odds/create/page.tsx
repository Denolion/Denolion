'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Upload, Save, Send } from 'lucide-react';
import { AdminNav } from '@/components/admin-nav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function CreateOddsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('KES');
  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 10));
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Image must be JPG, PNG, or WEBP');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error('Image must be under 5MB');
      return;
    }
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(publish: boolean) {
    if (!title) {
      toast.error('Title is required');
      return;
    }
    if (!price) {
      toast.error('Price is required');
      return;
    }
    if (!publishDate) {
      toast.error('Publish date is required');
      return;
    }
    if (!image) {
      toast.error('Image is required');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('currency', currency);
      formData.append('publish_date', publishDate);
      formData.append('is_active', String(publish));
      formData.append('image', image);

      const res = await fetch('/api/admin/odds', { method: 'POST', body: formData });
      const data = await res.json();

      if (res.ok) {
        toast.success(publish ? 'Odds published successfully' : 'Draft saved');
        router.push('/admin/odds');
        router.refresh();
      } else {
        toast.error(data.error || 'Failed to create odds');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <AdminNav />
      <main className="container mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-bold tracking-tight">Create Odds Post</h1>
        <p className="text-sm text-muted-foreground">Upload a new premium odds prediction</p>

        <form className="mt-8 space-y-6 rounded-2xl border border-border/60 bg-card p-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Premium Football Odds - August 9"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of today's prediction..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">Odds Image</Label>
            <div className="rounded-lg border border-dashed border-border p-4">
              {imagePreview ? (
                <div className="space-y-3">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-48 rounded-lg object-contain"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setImage(null);
                      setImagePreview('');
                    }}
                  >
                    Replace Image
                  </Button>
                </div>
              ) : (
                <label htmlFor="image-upload" className="flex cursor-pointer flex-col items-center gap-2 py-6">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Click to upload (JPG, PNG, WEBP - max 5MB)</span>
                  <input
                    id="image-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price">Price (in major currency, e.g. 100)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="100"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <select
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="KES">KES</option>
                <option value="NGN">NGN</option>
                <option value="GHS">GHS</option>
                <option value="ZAR">ZAR</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="publish_date">Publish Date</Label>
            <Input
              id="publish_date"
              type="date"
              value={publishDate}
              onChange={(e) => setPublishDate(e.target.value)}
              required
            />
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-secondary/30 p-4">
            <Switch
              checked={isActive}
              onCheckedChange={setIsActive}
              id="active"
            />
            <Label htmlFor="active" className="cursor-pointer">
              Publish immediately (make visible to visitors)
            </Label>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSubmit(false)}
              disabled={loading}
              className="flex-1"
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Draft
            </Button>
            <Button
              type="button"
              onClick={() => handleSubmit(true)}
              disabled={loading}
              className="flex-1"
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Publish Odds
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
