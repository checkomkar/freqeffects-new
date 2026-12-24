import Image from 'next/image';
import Link from 'next/link';
import { headingOf, packLabel, lengthLabel, productPrice, type Product } from '@/lib/catalog';
import { rupees } from '@/lib/site';

export function ProductTile({ product: p, priority = false }: { product: Product; priority?: boolean }) {
  return (
    <Link href={`/products/${p.slug}`} className="group flex flex-col bg-mist">
      <Image src={p.image} alt={p.alt} width={1600} height={1200} priority={priority} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3] w-full object-cover" />
      <div className="flex flex-1 items-start justify-between gap-5 px-5 pb-6 pt-4">
        <div>
          <h3 className="decoration-red decoration-2 underline-offset-4 group-hover:underline">{headingOf(p)}</h3>
          <span className="mt-1 block text-[.97rem] leading-snug text-black/75">{p.bestFor}</span>
        </div>
        <span className="shrink-0 text-right">
          <span className="num block text-xl font-semibold">{rupees(productPrice(p))}</span>
          <span className="block text-[.95rem] text-black/75">{lengthLabel(p.config.length)}{p.config.pack > 1 ? `, ${packLabel(p.config.pack).toLowerCase()}` : ''}</span>
        </span>
      </div>
    </Link>
  );
}
