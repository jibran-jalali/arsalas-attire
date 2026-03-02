import Link from "next/link";
import Image from "next/image";

export function Logo() {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
      <Image src="/logo.png" alt="Arsala's Attire" width={140} height={40} className="h-9 w-auto object-contain sm:h-10" />
      <span className="hidden truncate font-serif text-lg tracking-wide sm:inline sm:text-xl">Arsala&apos;s Attire</span>
    </Link>
  );
}
