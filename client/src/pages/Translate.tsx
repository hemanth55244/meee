import { useState } from 'react';
import { Languages, Heart, Globe } from 'lucide-react';
import { useSite } from '@/hooks/useApi';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

// Beautiful "I love you" in many languages — no AI needed
const LOVE_PHRASES: Record<string, { native: string; romanized: string; lang: string }[]> = {
  'i love you': [
    { lang: 'Hindi', native: 'मैं तुमसे प्यार करता हूँ', romanized: 'Main tumse pyaar karta hoon' },
    { lang: 'Urdu', native: 'میں تم سے محبت کرتا ہوں', romanized: 'Main tum se mohabbat karta hoon' },
    { lang: 'French', native: 'Je t\'aime', romanized: 'Zhe tem' },
    { lang: 'Spanish', native: 'Te amo', romanized: 'Teh ah-mo' },
    { lang: 'Italian', native: 'Ti amo', romanized: 'Tee ah-mo' },
    { lang: 'Japanese', native: '愛してる', romanized: 'Ai shiteru' },
    { lang: 'Korean', native: '사랑해', romanized: 'Saranghae' },
    { lang: 'Arabic', native: 'أنا أحبك', romanized: 'Ana uhibbuka' },
    { lang: 'Portuguese', native: 'Eu te amo', romanized: 'Eoo chee ah-mo' },
    { lang: 'Russian', native: 'Я тебя люблю', romanized: 'Ya tebya lyublyu' },
    { lang: 'Turkish', native: 'Seni seviyorum', romanized: 'Seh-nih seh-vee-YOR-um' },
    { lang: 'Bengali', native: 'আমি তোমাকে ভালোবাসি', romanized: 'Ami tomake bhalobashi' },
  ],
  'you are beautiful': [
    { lang: 'Hindi', native: 'तुम बहुत सुंदर हो', romanized: 'Tum bahut sundar ho' },
    { lang: 'French', native: 'Tu es belle', romanized: 'Tü eh bell' },
    { lang: 'Spanish', native: 'Eres hermosa', romanized: 'Eh-res er-MO-sah' },
    { lang: 'Italian', native: 'Sei bellissima', romanized: 'Say bel-LEES-ee-mah' },
    { lang: 'Japanese', native: 'あなたは美しい', romanized: 'Anata wa utsukushii' },
    { lang: 'Korean', native: '당신은 아름다워', romanized: 'Dangsin-eun areumdawo' },
    { lang: 'Arabic', native: 'أنتِ جميلة', romanized: 'Anti jameela' },
    { lang: 'Turkish', native: 'Çok güzelsin', romanized: 'Chok gü-ZEL-sin' },
    { lang: 'Bengali', native: 'তুমি সুন্দর', romanized: 'Tumi shundor' },
  ],
  'i miss you': [
    { lang: 'Hindi', native: 'मुझे तुम्हारी याद आती है', romanized: 'Mujhe tumhaari yaad aati hai' },
    { lang: 'French', native: 'Tu me manques', romanized: 'Tü me monk' },
    { lang: 'Spanish', native: 'Te extraño', romanized: 'Teh ex-TRAN-yo' },
    { lang: 'Italian', native: 'Mi manchi', romanized: 'Mee MAN-kee' },
    { lang: 'Japanese', native: '会いたい', romanized: 'Aitai' },
    { lang: 'Korean', native: '보고싶어', romanized: 'Bogo sipeo' },
    { lang: 'Arabic', native: 'أشتاق إليك', romanized: 'Ashtaaq ilayk' },
    { lang: 'Turkish', native: 'Seni özledim', romanized: 'Seh-nih oz-leh-DEEM' },
  ],
  'you are my world': [
    { lang: 'Hindi', native: 'तुम मेरी दुनिया हो', romanized: 'Tum meri duniya ho' },
    { lang: 'French', native: 'Tu es mon monde', romanized: 'Tü eh mon mond' },
    { lang: 'Spanish', native: 'Eres mi mundo', romanized: 'Eh-res mee MOON-do' },
    { lang: 'Italian', native: 'Sei il mio mondo', romanized: 'Say eel mee-oh MON-do' },
    { lang: 'Japanese', native: 'あなたは私の世界', romanized: 'Anata wa watashi no sekai' },
    { lang: 'Korean', native: '넌 나의 세상이야', romanized: 'Neon naui sesang-iya' },
    { lang: 'Turkish', native: 'Sen benim dünyamsın', romanized: 'Sen be-nim dun-YAM-sin' },
  ],
  'forever and always': [
    { lang: 'Hindi', native: 'हमेशा और सदा', romanized: 'Hamesha aur sada' },
    { lang: 'French', native: 'Pour toujours et à jamais', romanized: 'Poor too-ZHOOR ay ah zhah-MAY' },
    { lang: 'Spanish', native: 'Por siempre y para siempre', romanized: 'Por siem-pre ee pa-ra siem-pre' },
    { lang: 'Italian', native: 'Per sempre', romanized: 'Per SEM-pre' },
    { lang: 'Japanese', native: 'いつまでも', romanized: 'Itsumademo' },
    { lang: 'Korean', native: '영원히', romanized: 'Yeongwonhi' },
    { lang: 'Arabic', native: 'إلى الأبد وإلى الأبد', romanized: 'Ilaa al-abad wa ilaa al-abad' },
    { lang: 'Turkish', native: 'Sonsuza kadar', romanized: 'Son-su-ZA ka-DAR' },
  ],
};

const QUICK_PHRASES = Object.keys(LOVE_PHRASES);

export default function Translate() {
  const { data: site } = useSite();
  const [input, setInput] = useState('');
  const [results, setResults] = useState<{ native: string; romanized: string; lang: string }[] | null>(null);
  const [searched, setSearched] = useState('');

  const translate = () => {
    const q = input.trim().toLowerCase();
    if (!q) return;
    setSearched(input.trim());
    // Check exact match
    if (LOVE_PHRASES[q]) { setResults(LOVE_PHRASES[q]); return; }
    // Fuzzy — find closest key
    const match = QUICK_PHRASES.find((k) => k.includes(q) || q.includes(k.split(' ')[0]));
    if (match) { setResults(LOVE_PHRASES[match]); return; }
    // Default to "i love you"
    setResults(LOVE_PHRASES['i love you']);
  };

  return (
    <div>
      <PageHeader
        eyebrow={site?.translate.eyebrow}
        title={site?.translate.title ?? 'say it in every language'}
        subtitle={site?.translate.subtitle}
        align="center"
      />

      {/* Input */}
      <Card className="glass border-transparent mb-8">
        <CardContent className="flex flex-col gap-4 px-8 py-8">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            {site?.translate.inputLabel ?? 'what would you like to say?'}
          </p>
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && translate()}
              placeholder={site?.translate.placeholder ?? 'e.g. i love you, or something softer...'}
              className="flex-1"
            />
            <Button onClick={translate} variant="aurora" className="rounded-full" disabled={!input.trim()}>
              <Globe className="h-4 w-4" />
              {site?.translate.buttonLabel ?? 'translate it'}
            </Button>
          </div>

          {/* Quick phrase buttons */}
          <div className="flex flex-wrap gap-2 pt-1">
            {QUICK_PHRASES.map((p) => (
              <Badge
                key={p}
                onClick={() => { setInput(p); setSearched(p); setResults(LOVE_PHRASES[p]); }}
                className="cursor-pointer border-white/10 bg-white/5 text-muted-foreground hover:border-aurora-rose/40 hover:text-aurora-rose transition-colors"
              >
                {p}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {results && (
        <div>
          <p className="mb-5 text-center text-xs uppercase tracking-[0.3em] text-muted-foreground">
            <span className="text-aurora-rose font-semibold">"{searched}"</span> — in {results.length} languages
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((r) => (
              <Card key={r.lang} className="glass border-transparent hover:-translate-y-1 transition-transform duration-300">
                <CardContent className="flex flex-col gap-2 px-6 py-5">
                  <div className="flex items-center gap-2">
                    <Languages className="h-3.5 w-3.5 text-aurora-rose" />
                    <span className="text-xs font-bold uppercase tracking-widest text-aurora-champagne">{r.lang}</span>
                  </div>
                  <p className="font-serif text-2xl leading-snug text-foreground/90">{r.native}</p>
                  <p className="text-xs italic text-muted-foreground">{r.romanized}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="mt-10 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">
            <Heart className="h-3.5 w-3.5 text-aurora-rose" />
            every language, the same feeling
          </div>
        </div>
      )}

      {!results && (
        <div className="flex flex-col items-center gap-4 py-10 text-center">
          <Globe className="h-10 w-10 text-aurora-rose/40" />
          <p className="font-serif text-lg italic text-muted-foreground">
            pick a phrase above, or type your own
          </p>
        </div>
      )}
    </div>
  );
}
