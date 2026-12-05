import { getRecapRecord } from '../../../lib/recap/getRecapRecord';
import RecapPage from './components/RecapPage';
import { notFound } from 'next/navigation';

export default async function Page({ params }) {
  const { token } = await params;
  const record = await getRecapRecord(token);
  if (!record) notFound();

  return <RecapPage record={record} token={token} />;
}
