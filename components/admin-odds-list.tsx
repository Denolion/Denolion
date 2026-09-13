'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/odds';
import { toast } from 'sonner';

type Odds = {
  id: string;
  title: string;
  description: string | null;
  image_path: string;
  price: number;
  currency: string;
  publish_date: string;
  is_active: boolean;
  created_at: string;
};

export function AdminOddsList({ odds }: { odds: Odds[] }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);

  async function handleToggle(id: string, current: boolean) {
    setToggling(id);
    try {
      const res = await fetch('/api/admin/odds', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, is_active: !current }),
      });
      if (res.ok) {
        toast.success(current ? 'Odds unpublished' : 'Odds published');
        router.refresh();
      } else {
        toast.error('Failed to update odds');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setToggling(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this odds post? This cannot be undone.')) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/odds?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Odds deleted');
        router.refresh();
      } else {
        toast.error('Failed to delete odds');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border/60">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-border/60 bg-secondary/30">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Title</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Date</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Price</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {odds.map((item) => (
              <tr key={item.id} className="hover:bg-secondary/20">
                <td className="px-4 py-3">
                  <p className="font-medium">{item.title}</p>
                  {item.description && (
                    <p className="text-xs text-muted-foreground line-clamp-1">{item.description}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">
                  {new Date(item.publish_date).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-sm font-medium">
                  {formatPrice(item.price, item.currency)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      item.is_active
                        ? 'inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary'
                        : 'inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground'
                    }
                  >
                    {item.is_active ? 'Active' : 'Draft'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                    >
                      <Link href={`/admin/odds/${item.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggle(item.id, item.is_active)}
                      disabled={toggling === item.id}
                    >
                      {toggling === item.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : item.is_active ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(item.id)}
                      disabled={deleting === item.id}
                    >
                      {deleting === item.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4 text-destructive" />
                      )}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
