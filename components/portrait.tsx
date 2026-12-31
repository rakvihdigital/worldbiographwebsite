import Image from "next/image";

const initials = (name: string) =>
  name.split(/\s+/).filter((w) => /\p{L}/u.test(w)).map((w) => [...w][0]).filter((_, i, a) => i === 0 || i === a.length - 1).join("").toUpperCase();

/** 4:5 by default. Falls back to initials when there is no usable image. */
export function Portrait({ src, name, focal = "50% 20%", sizes, priority = false, decorative = false, className = "aspect-[4/5]" }: {
  src: string | null; name: string; focal?: string; sizes: string; priority?: boolean; decorative?: boolean; className?: string;
}) {
  if (!src)
    return (
      <div className={`grid place-items-center bg-gold-2 text-navy ${className}`} role={decorative ? undefined : "img"} aria-label={decorative ? undefined : `${name}, no portrait available`}>
        <span aria-hidden="true" className="display text-[clamp(1.25rem,4vw,3.5rem)]">{initials(name)}</span>
      </div>
    );
  return (
    <div className={`print relative overflow-hidden ${className}`}>
      <Image src={src} alt={decorative ? "" : `Portrait of ${name}`} fill sizes={sizes} preload={priority}
        unoptimized={src.startsWith("/api/")} className="object-cover transition-transform duration-700 group-hover:scale-[1.06]" style={{ objectPosition: focal }} />
    </div>
  );
}
