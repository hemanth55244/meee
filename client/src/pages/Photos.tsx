import { useState, type ChangeEvent } from 'react';
import { ImageIcon, Upload, Heart, Pin } from 'lucide-react';
import { useSite, usePhotos, useUploadPhoto, type Photo } from '@/hooks/useApi';
import { Reveal } from '@/components/Reveal';
import { PageHeader } from '@/components/layout/PageHeader';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { secretStore } from '@/lib/api';
import { useAppStore } from '@/stores/useAppStore';
import { useToastStore } from '@/stores/useToastStore';

function PhotoGrid() {
  const { data: photos, isLoading } = usePhotos();
  const [lightbox, setLightbox] = useState<Photo | null>(null);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square">
            <Skeleton className="h-full w-full rounded-2xl" />
          </div>
        ))}
      </div>
    );
  }

  if (!photos?.length) {
    return (
      <EmptyState
        icon={ImageIcon}
        title="no photos yet"
        description="the vault is waiting for its first memory. add the first one and it will live here forever."
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <Reveal key={p._id} delay={(i % 4) * 80}>
            <button
              onClick={() => setLightbox(p)}
              aria-label={`open photo: ${p.caption || 'a memory of us'}`}
              className="group relative block aspect-square w-full overflow-hidden rounded-2xl border border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img
                src={p.url}
                alt={p.caption || 'a memory of us'}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
                {p.pinned && (
                  <span className="mb-1 flex items-center gap-1 text-xs text-aurora-rose">
                    <Pin className="h-3 w-3" /> pinned
                  </span>
                )}
                <span className="text-left text-sm font-serif italic text-white">
                  {p.caption || 'a memory of us'}
                </span>
              </div>
            </button>
          </Reveal>
        ))}
      </div>

      <Dialog open={!!lightbox} onOpenChange={(v) => !v && setLightbox(null)}>
        <DialogContent className="max-w-3xl border-white/10 bg-transparent p-0 shadow-none">
          {lightbox && (
            <div className="overflow-hidden rounded-lg">
              <img
                src={lightbox.url}
                alt={lightbox.caption || 'a memory of us'}
                className="max-h-[76vh] w-full object-contain"
              />
              <div className="flex items-center justify-between gap-3 bg-black/60 px-5 py-3">
                <span className="font-serif italic text-white">
                  {lightbox.caption || 'a memory of us'}
                </span>
                {lightbox.pinned && (
                  <span className="flex items-center gap-1 text-xs text-aurora-rose">
                    <Pin className="h-3 w-3" /> pinned
                  </span>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function UploadDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const upload = useUploadPhoto();
  const pushToast = useToastStore((s) => s.push);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [code, setCode] = useState(secretStore.get());
  const [error, setError] = useState('');

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] ?? null);
    setError('');
  };

  const submit = async () => {
    setError('');
    if (!file) return setError('choose a photo first.');
    if (!caption.trim()) return setError('give it a caption so it can be described.');
    secretStore.set(code.trim());
    try {
      await upload.mutateAsync({ file, caption: caption.trim() });
      pushToast('success', 'kept forever \u2014 a little heartbeat saved.');
      setFile(null);
      setCaption('');
      onOpenChange(false);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'upload failed.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-white/10">
        <DialogHeader>
          <DialogTitle className="font-script text-3xl text-aurora-champagne">add a photo</DialogTitle>
          <DialogDescription>
            a secret page, for the keeper of the code. the caption is how it will be described.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div>
            <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">
              secret code
            </Label>
            <Input
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="the code only we know"
            />
          </div>

          <div>
            <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">
              photo
            </Label>
            <label
              className="flex h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 text-sm text-muted-foreground transition-colors hover:border-aurora-rose/50 hover:text-foreground focus-within:ring-2 focus-within:ring-ring"
            >
              <ImageIcon className="h-6 w-6" />
              {file ? file.name : 'tap to choose a photo'}
              <input
                id="photo-file-input"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={onFile}
              />
            </label>
          </div>

          <div>
            <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">
              caption
            </Label>
            <Input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="a little note for this one"
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            variant="aurora"
            onClick={submit}
            disabled={upload.isPending}
            className="rounded-full"
          >
            <Upload className={upload.isPending ? 'h-4 w-4 animate-pulse' : 'h-4 w-4'} />
            {upload.isPending ? 'uploading...' : 'keep this moment'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Photos() {
  const { data: site } = useSite();
  const [uploadOpen, setUploadOpen] = useState(false);
  const unlocked = useAppStore((s) => s.unlocked);

  return (
    <div>
      <PageHeader
        eyebrow={site?.photos.eyebrow}
        title={site?.photos.title ?? 'our photos'}
        subtitle={site?.photos.subtitle}
        children={
          unlocked && (
            <Button
              variant="outline"
              size="sm"
              className="rounded-full border-primary/30 text-primary"
              onClick={() => setUploadOpen(true)}
            >
              <Upload className="mr-1.5 h-3.5 w-3.5" />
              add one
            </Button>
          )
        }
      />

      <div className="mt-8">
        <PhotoGrid />
      </div>

      <div className="mt-14 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">
        <Heart className="h-3.5 w-3.5 text-aurora-rose" />
        {site?.photos.label}
      </div>

      <UploadDialog open={uploadOpen} onOpenChange={setUploadOpen} />
    </div>
  );
}
