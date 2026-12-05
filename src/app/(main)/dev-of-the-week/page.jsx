import Link from "next/link";
import PosterView from "./_components/PosterView";
import { devs, latestDev, neighbors } from "./lib";

export const metadata = { title: "Dev of the Week | Python9ja" };

export default function Page() {
  const dev = latestDev();
  if (!dev) return <p style={{ padding: 24 }}>No devs yet.</p>;
  return (
    <main>
      <PosterView key={dev.slug} dev={dev} {...neighbors(dev.slug)} />
      <nav style={{ maxWidth: 720, margin: "0 auto", padding: "0 16px 48px" }}>
        <h2 style={{ marginBottom: 12 }}>Previous devs</h2>
        <ul style={{ display: "grid", gap: 6, listStyle: "none", padding: 0 }}>
          {[...devs].reverse().slice(1).map((d) => (
            <li key={d.slug}><Link href={`/dev-of-the-week/${d.slug}`}>{d.name} <small>({d.role})</small></Link></li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
