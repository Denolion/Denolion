'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Upload, Save, Send, Trash2 } from 'lucide-react';
import { AdminNav } from '@/components/admin-nav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

type Odds = {
  id: string;
  title: string;
  description: string | null;
  image_path: string;
  price: number;
  currency: string;
  publish_date: string;
  is_active: boolean;
};

export function AdminEditOdds({ odds }: { odds: Odds }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState(odds.title);
  const [description, setDescription] = useState(odds.description || '');
  const [price, setPrice] = useState(String((odds.price / 100).toFixed(2)));
  const [currency, setCurrency] = useState(odds.currency);
  const [publishDate, setPublishDate] = useState(odds.publish_date);
  const [isActive, setIsActive] = useState(odds.is_active);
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
    if (!title || !price || !publishDate) {
      toast.error('Title, price, and publish date are required');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('id', odds.id);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('currency', currency);
      formData.append('publish_date', publishDate);
      formData.append('is_active', String(publish));
      if (image) formData.append('image', image);

      const res = await fetch('/api/admin/odds', { method: 'PUT', body: formData });
      const data = await res.json();

      if (res.ok) {
        toast.success('Odds updated successfully');
        router.push('/admin/odds');
        router.refresh();
      } else {
        toast.error(data.error || 'Failed to update odds');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <AdminNav />
      <main className="container mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-bold tracking-tight">Edit Odds Post</h1>
        <p className="text-sm text-muted-foreground">Update the odds prediction details</p>

        <form className="mt-8 space-y-6 rounded-2xl border border-border/60 bg-card p-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>Current Image</Label>
            <div className="rounded-lg border border-dashed border-border p-4">
              {imagePreview ? (
                <img src={imagePreview} alt="New preview" className="max-h-48 rounded-lg object-contain" />
              ) : (
                <div className="flex flex-col items-center gap-2 py-4">
                  <img
                    src={`/api/image?oddsId=${odds.id}`}
                    alt="Current"
                    className="max-h-48 rounded-lg object-contain opacity-50"
                  />
                  <p className="text-xs text-muted-foreground">Current image (shown blurred for security)</p>
                </div>
              )}
              <label htmlFor="image-upload" className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-secondary">
                <Upload className="h-4 w-4" />
                Replace Image
                <input
                  id="image-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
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
            <Switch checked={isActive} onCheckedChange={setIsActive} id="active" />
            <Label htmlFor="active" className="cursor-pointer">
              Published (visible to visitors)
            </Label>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSubmit(isActive)}
              disabled={loading}
              className="flex-1"
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Changes
            </Button>
            <Button
              type="button"
              onClick={() => handleSubmit(true)}
              disabled={loading}
              className="flex-1"
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Save & Publish
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
