import { Heart } from 'lucide-react';

export function Footer({ date, initials }: { date: string; initials: string }) {
  return (
    <footer className="px-4 pb-10 pt-24 text-center">
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-3 text-primary/70">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-primary/50" />
          <Heart className="h-4 w-4" />
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-primary/50" />
        </div>
        <p className="font-script text-2xl text-aurora-champagne">{date}</p>
        <p className="text-xs uppercase tracking-[0.3em]">{initials}</p>
      </div>
    </footer>
  );
}
