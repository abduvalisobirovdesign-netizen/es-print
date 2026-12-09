import { useRef, useState } from 'react';
import { CheckCircle2, Clock, MessageCircle, Music2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MUSIC_RELEASES } from '@/lib/music-catalog';

export function MusicScreen() {
  const players = useRef<(HTMLAudioElement | null)[]>([]);
  const [failed, setFailed] = useState<string[]>([]);
  return <div className="space-y-4">
    <div className="border-b border-border pb-4"><p className="text-xs font-bold text-primary">ES PRINT · MUSIC</p><h3 className="mt-2 font-display text-xl font-bold">Music promo</h3></div>
    {MUSIC_RELEASES.map((track, index) => <article key={track.id} className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
      <div className="flex items-center gap-4 bg-secondary p-5 text-secondary-foreground">
        <span className="grid size-14 shrink-0 place-items-center rounded-full border border-secondary-foreground/20 bg-secondary-foreground/10"><Music2 className="size-6 text-primary" /></span>
        <div className="min-w-0"><p className="text-xs text-secondary-foreground/70">{track.artist}</p><h4 className="mt-1 text-lg leading-snug font-bold">{track.title}</h4></div>
      </div>
      <div className="space-y-4 p-4">
        {track.audio && <audio className="music-player" controls preload="none" aria-label={`${track.title} — ${track.artist}`} ref={node => { players.current[index] = node; }} onPlay={() => { players.current.forEach((player, other) => { if (other !== index) player?.pause(); }); }} onError={() => setFailed(current => current.includes(track.id) ? current : [...current, track.id])} src={track.audio} />}
        {failed.includes(track.id) && <p role="alert" className="text-xs text-destructive">Audio yuklanmadi. Sahifani yangilab qayta urinib ko‘ring.</p>}
        <div className="text-xs leading-relaxed"><p className={track.premiered ? 'flex items-center gap-1.5 font-semibold text-success' : 'flex items-center gap-1.5 font-semibold text-primary'}>{track.premiered ? <CheckCircle2 className="size-4 shrink-0" /> : <Clock className="size-4 shrink-0" />}{track.premiered ? 'Premyera qilindi' : 'Tez kunda premyera'}</p><p className="mt-1 text-muted-foreground">{track.premiered ? 'Tizer e’lon qilindi va premyera ES PRINT tomonidan taqdim etildi.' : 'Tizer ES PRINT tomonidan e’lon qilindi.'}</p></div>
        <div className="grid grid-cols-2 gap-2">
          <Button asChild variant="outline" className="h-auto min-h-11 whitespace-normal px-2 text-xs"><a href={track.reel} target="_blank" rel="noopener noreferrer" aria-label={`${track.title}: fikr bildirish`}><MessageCircle className="size-4 shrink-0" />Fikr bildirish</a></Button>
          <Button asChild className="h-auto min-h-11 whitespace-normal px-2 text-xs"><a href={track.reel} target="_blank" rel="noopener noreferrer" aria-label={`${track.title}: ${track.premiered ? 'tizerni ko‘rish' : 'tomosha qilish'}`}><Play className="size-4 shrink-0" />{track.premiered ? 'Tizer (e’lon)ni ko‘rish' : 'Tomosha qilish'}</a></Button>
        </div>
      </div>
    </article>)}
  </div>;
}