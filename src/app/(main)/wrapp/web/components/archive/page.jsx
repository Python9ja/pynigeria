// REFERENCE route: compare with your own recap page. Adapt API_BASE_URL and import paths to your project.
import { notFound } from 'next/navigation';
import RecapClient from './RecapClient';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };

async function getRecap(token) {
  const res = await fetch(`${process.env.API_BASE_URL}/api/recaps/${encodeURIComponent(token)}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Recap API returned ${res.status}`);
  return res.json();
}

export default async function RecapPage({ params }) {
  const { token } = await params; // works whether params is a Promise (Next 15) or an object (Next 14)
  const record = await getRecap(token);
  if (!record) notFound();
  return <RecapClient token={token} record={record} />;
}
