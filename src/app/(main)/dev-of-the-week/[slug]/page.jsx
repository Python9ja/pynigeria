import Link from "next/link";
import { notFound } from "next/navigation";
import PosterView from "../_components/PosterView";
import { devs, getDev, neighbors } from "../lib";

export const dynamicParams = false;
export const generateStaticParams = () => devs.map((d) => ({ slug: d.slug }));

export async function generateMetadata({ params }) {
  const dev = getDev((await params).slug);
  return { title: dev ? `${dev.name} | Dev of the Week` : "Dev of the Week" };
}

export default async function Page({ params }) {
  const dev = getDev((await params).slug);
  if (!dev) notFound();
  return (
    <main>
      <PosterView key={dev.slug} dev={dev} {...neighbors(dev.slug)} />
      <p style={{ textAlign: "center", paddingBottom: 40 }}><Link href="/dev-of-the-week">← All devs</Link></p>
    </main>
  );
}
