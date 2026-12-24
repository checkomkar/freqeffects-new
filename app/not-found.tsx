import Link from 'next/link';
export default function NotFound() {
  return <div className="wrap py-20"><h1>No signal here</h1><p className="mt-5 text-lg">This page does not exist, or it has moved.</p><p className="mt-8"><Link className="btn" href="/shop">Shop cables</Link></p></div>;
}
