import Link from 'next/link';
export const metadata = { title: 'Page not found | Atlas Uganda Explorers', robots: { index: false } };
export default function NotFound() {
  return <section className="head lost"><div className="wrap"><h1>This page is not on the map</h1><p className="lead">The link may be old. All our trips are listed in one place.</p><Link className="btn dark" href="/tours">See trips and prices</Link></div></section>;
}
