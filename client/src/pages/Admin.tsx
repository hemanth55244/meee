import { useState, type ReactNode } from 'react';
import {
  LockKeyhole,
  Heart,
  Images,
  Sparkles,
  Mailbox,
  Plus,
  Trash2,
  LogOut
} from 'lucide-react';
import { useAdminVerify, useAdminLogin } from '@/hooks/useApi';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useToastStore } from '@/stores/useToastStore';
import {
  useMemories,
  usePhotos,
  useReasons,
  useLetters,
  useAdminCreateMemory,
  useAdminDeleteMemory,
  useAdminCreatePhoto,
  useAdminDeletePhoto,
  useAdminCreateReason,
  useAdminDeleteReason,
  useAdminCreateLetter,
  useAdminDeleteLetter
} from '@/hooks/useApi';

// The hidden editor. Reached at /app/admin (not linked from the sidebar).
// Guarded by its own password (ADMIN_CODE) + JWT cookie, separate from the
// entry gate, so editing content never shares credentials with the site.

type Tab = 'memories' | 'photos' | 'reasons' | 'letters';

const TABS: { key: Tab; label: string; icon: ReactNode }[] = [
  { key: 'memories', label: 'Memories', icon: <Heart className="h-4 w-4" /> },
  { key: 'photos', label: 'Photos', icon: <Images className="h-4 w-4" /> },
  { key: 'reasons', label: 'Reasons', icon: <Sparkles className="h-4 w-4" /> },
  { key: 'letters', label: 'Sealed Letters', icon: <Mailbox className="h-4 w-4" /> }
];

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-4 font-script text-3xl text-aurora-champagne">{children}</h2>
  );
}

function ManageMemories() {
  const { data: memories } = useMemories();
  const create = useAdminCreateMemory();
  const del = useAdminDeleteMemory();
  const pushToast = useToastStore((s) => s.push);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [text, setText] = useState('');

  const submit = async () => {
    if (!title.trim() || !text.trim()) return;
    try {
      await create.mutateAsync({ title: title.trim(), date: date.trim() || 'a day we remember', text: text.trim() });
      setTitle('');
      setDate('');
      setText('');
      pushToast('success', 'memory saved.');
    } catch {
      pushToast('error', 'could not save the memory.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <SectionTitle>add a memory</SectionTitle>
        <Card className="glass border-transparent">
          <CardContent className="flex flex-col gap-3 p-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="the night we met" />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">date</Label>
                <Input value={date} onChange={(e) => setDate(e.target.value)} placeholder="dec 31, 2024" />
              </div>
            </div>
            <div>
              <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">memory</Label>
              <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="what happened..." />
            </div>
            <Button onClick={submit} disabled={create.isPending || !title.trim() || !text.trim()} className="rounded-full">
              <Plus className="h-4 w-4" />
              {create.isPending ? 'saving...' : 'add memory'}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div>
        <SectionTitle>existing memories</SectionTitle>
        <ul className="flex flex-col gap-2">
          {(memories ?? []).map((m) => (
            <li key={m._id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <span className="flex-1 text-sm text-foreground/90">{m.title}</span>
              <Badge className="border-white/10 bg-white/5 text-muted-foreground">{m.date}</Badge>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`delete memory ${m.title}`}
                onClick={() => del.mutate(m._id)}
                disabled={del.isPending}
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ManagePhotos() {
  const { data: photos } = usePhotos();
  const create = useAdminCreatePhoto();
  const del = useAdminDeletePhoto();
  const pushToast = useToastStore((s) => s.push);

  const [url, setUrl] = useState('');
  const [caption, setCaption] = useState('');

  const submit = async () => {
    if (!url.trim()) return;
    try {
      await create.mutateAsync({ url: url.trim(), caption: caption.trim() });
      setUrl('');
      setCaption('');
      pushToast('success', 'photo added.');
    } catch {
      pushToast('error', 'could not add the photo.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <SectionTitle>add a photo</SectionTitle>
        <Card className="glass border-transparent">
          <CardContent className="flex flex-col gap-3 p-6">
            <div>
              <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">image URL</Label>
              <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/uploads/myphoto.jpg or a Cloudinary URL" />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">caption</Label>
              <Input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="a little heartbeat" />
            </div>
            <Button onClick={submit} disabled={create.isPending || !url.trim()} className="rounded-full">
              <Plus className="h-4 w-4" />
              {create.isPending ? 'adding...' : 'add photo'}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div>
        <SectionTitle>existing photos</SectionTitle>
        <ul className="flex flex-col gap-2">
          {(photos ?? []).map((p) => (
            <li key={p._id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <span className="flex-1 truncate text-sm text-foreground/90">{p.caption || p.url}</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`delete photo ${p.caption || p.url}`}
                onClick={() => del.mutate(p._id)}
                disabled={del.isPending}
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ManageReasons() {
  const { data: reasons } = useReasons();
  const create = useAdminCreateReason();
  const del = useAdminDeleteReason();
  const pushToast = useToastStore((s) => s.push);

  const [text, setText] = useState('');

  const submit = async () => {
    if (!text.trim()) return;
    try {
      await create.mutateAsync(text.trim());
      setText('');
      pushToast('success', 'reason added.');
    } catch {
      pushToast('error', 'could not add the reason.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <SectionTitle>add a reason</SectionTitle>
        <Card className="glass border-transparent">
          <CardContent className="flex flex-col gap-3 p-6">
            <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="the way you laugh at my worst jokes..." />
            <Button onClick={submit} disabled={create.isPending || !text.trim()} className="rounded-full">
              <Plus className="h-4 w-4" />
              {create.isPending ? 'adding...' : 'add reason'}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div>
        <SectionTitle>existing reasons</SectionTitle>
        <ul className="flex flex-col gap-2">
          {(reasons ?? []).map((r) => (
            <li key={r._id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <span className="flex-1 text-sm text-foreground/90">{r.text}</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`delete reason ${r.text}`}
                onClick={() => del.mutate(r._id)}
                disabled={del.isPending}
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ManageLetters() {
  const { data: letters } = useLetters();
  const create = useAdminCreateLetter();
  const del = useAdminDeleteLetter();
  const pushToast = useToastStore((s) => s.push);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [unlockDate, setUnlockDate] = useState('');

  const submit = async () => {
    if (!title.trim() || !body.trim() || !unlockDate) return;
    try {
      await create.mutateAsync({ title: title.trim(), body: body.trim(), unlockDate: new Date(unlockDate).toISOString() });
      setTitle('');
      setBody('');
      setUnlockDate('');
      pushToast('success', 'letter sealed until its day.');
    } catch {
      pushToast('error', 'could not seal the letter.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <SectionTitle>seal a letter</SectionTitle>
        <Card className="glass border-transparent">
          <CardContent className="flex flex-col gap-3 p-6">
            <div>
              <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="for our first anniversary" />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">unlock date</Label>
              <Input type="date" value={unlockDate} onChange={(e) => setUnlockDate(e.target.value)} />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">body</Label>
              <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={5} placeholder="the words she will read on that day..." />
            </div>
            <Button onClick={submit} disabled={create.isPending || !title.trim() || !body.trim() || !unlockDate} className="rounded-full">
              <Mailbox className="h-4 w-4" />
              {create.isPending ? 'sealing...' : 'seal it'}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div>
        <SectionTitle>sealed letters</SectionTitle>
        <ul className="flex flex-col gap-2">
          {(letters ?? []).map((l) => (
            <li key={l._id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <span className="flex-1 text-sm text-foreground/90">{l.title}</span>
              <Badge className="border-white/10 bg-white/5 text-muted-foreground">
                {new Date(l.unlockDate).toLocaleDateString()}
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`delete letter ${l.title}`}
                onClick={() => del.mutate(l._id)}
                disabled={del.isPending}
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Admin() {
  const qc = useQueryClient();
  const { data, isFetching } = useAdminVerify();
  const login = useAdminLogin();
  const pushToast = useToastStore((s) => s.push);

  const [code, setCode] = useState('');
  const [tab, setTab] = useState<Tab>('memories');

  const isAdmin = Boolean(data?.valid);

  const submit = async () => {
    try {
      const res = await login.mutateAsync(code.trim());
      if (res.success) {
        qc.setQueryData(['admin-verify'], { valid: true });
        pushToast('success', 'admin unlocked.');
      } else {
        pushToast('error', 'that is not the admin code.');
      }
    } catch {
      pushToast('error', 'that is not the admin code.');
    }
  };

  if (isFetching) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center px-5">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">checking...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center px-5">
        <Card className="glass w-full border-transparent">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <LockKeyhole className="h-8 w-8 text-aurora-mauve" />
            <h1 className="font-script text-3xl text-aurora-champagne">the editor</h1>
            <p className="text-sm text-muted-foreground">this is where you change things. a separate password lives here.</p>
            <Input
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder="admin code..."
            />
            <Button onClick={submit} disabled={login.isPending || !code.trim()} className="rounded-full w-full">
              {login.isPending ? 'checking...' : 'enter'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">hidden editor</p>
          <h1 className="script-title">admin</h1>
        </div>
        <Button
          variant="outline"
          className="rounded-full border-primary/40 text-primary"
          onClick={() => {
            qc.setQueryData(['admin-verify'], { valid: false });
            pushToast('info', 'admin session closed.');
          }}
        >
          <LogOut className="h-4 w-4" />
          lock
        </Button>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              'flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              tab === t.key
                ? 'border-aurora-rose/40 bg-aurora-rose/15 text-foreground'
                : 'border-white/10 bg-white/5 text-muted-foreground hover:text-foreground'
            )}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'memories' && <ManageMemories />}
      {tab === 'photos' && <ManagePhotos />}
      {tab === 'reasons' && <ManageReasons />}
      {tab === 'letters' && <ManageLetters />}
    </div>
  );
}
