import devsJson from "./data/devs.json";

export const devs = devsJson;
export const latestDev = () => devs[devs.length - 1];
export const getDev = (slug) => devs.find((d) => d.slug === slug);

// prev = older dev, next = newer dev (CSV order)
export const neighbors = (slug) => {
  const i = devs.findIndex((d) => d.slug === slug);
  const pick = (d) => (d ? { slug: d.slug, name: d.name } : null);
  return { prev: i > 0 ? pick(devs[i - 1]) : null, next: i >= 0 && i < devs.length - 1 ? pick(devs[i + 1]) : null };
};
