'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export type Choice = { slug: string; name: string; image: string; alt: string; line: string; text: string; fact: string; price: string };

/** The picture stays put while the four cables scroll past it. On phones each cable carries its own picture. */
export function CableChoice({ items }: { items: Choice[] }) {
  const [on, setOn] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setOn(refs.current.indexOf(e.target as HTMLLIElement)); }), { rootMargin: '-50% 0px -50% 0px' });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className="grid lg:grid-cols-[55fr_45fr]">
      <div className="hidden lg:block">
        <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden bg-mist">
          {items.map((c, i) => <Image key={c.slug} src={c.image} alt={i === on ? c.alt : ''} fill sizes="55vw" className={`object-cover transition-opacity duration-500 ${i === on ? 'opacity-100' : 'opacity-0'}`} />)}
        </div>
      </div>
      <ul>
        {items.map((c, i) => (
          <li key={c.slug} ref={(el) => { refs.current[i] = el; }} className="flex flex-col justify-center lg:min-h-[86svh]">
            <Image src={c.image} alt={c.alt} width={1600} height={1200} sizes="100vw" className="aspect-[4/3] w-full object-cover lg:hidden" />
            <div className="px-5 pb-14 pt-7 lg:px-[clamp(2.5rem,6vw,7rem)] lg:py-0">
              <p className="text-lg text-black/70">{c.name}</p>
              <h3 className="mt-2 max-w-[13ch] !text-[clamp(1.8rem,3vw,2.9rem)] !font-medium !leading-[1.05] !tracking-[-.035em]">{c.line}</h3>
              <p className="mt-5 max-w-[44ch] text-lg">{c.text}</p>
              <p className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-1"><span className="num text-2xl font-semibold">{c.price}</span><span className="text-black/70">{c.fact}</span></p>
              <Link href={`/products/${c.slug}`} className="link mt-5 inline-block py-1 font-semibold">See the {c.name} cable</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
