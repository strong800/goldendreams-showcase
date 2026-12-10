import { notFound } from "next/navigation";
import { Demo } from "../../demo";
import { labels, photo, types, venues } from "../../data";
import type { Theme } from "../../data";

type Params = { variant: Theme; page: string };
export const dynamicParams = false;
const sections = ["parents","safety","archive","history"];
export function generateStaticParams() {
  return types.filter(variant => variant !== "story").flatMap(variant => [...venues.map(v => v.id), ...sections].map(page => ({ variant, page })));
}
export async function generateMetadata({params}: {params: Promise<Params>}) {
  const {variant,page} = await params;
  const venue = venues.find(v => v.id === page);
  const title = (venue?.title ?? labels[variant]) + " · Золотые Мечты";
  return {title, openGraph: {title, images:[venue ? photo(venue) : "/photos/event.webp"]}};
}
export default async function Page({params}: {params: Promise<Params>}) {
  const {variant,page} = await params;
  if (!types.includes(variant)) notFound();
  return <Demo theme={variant} page={page}/>;
}
