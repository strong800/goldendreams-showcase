import {notFound} from "next/navigation";
import {Demo} from "../demo";
import {labels,types} from "../data";
import type {Theme} from "../data";
export function generateStaticParams() { return types.map(variant => ({variant})); }
export const dynamicParams = false;
export async function generateMetadata({params}:{params:Promise<{variant:Theme}>}) {
  const {variant} = await params;
  const title = labels[variant] + " · Золотые Мечты";
  return { title, openGraph: {title, images:[variant==="gold"?"/photos/gold-wide.webp":"/photos/"+variant+".webp"]} };
}
export default async function Page({params}:{params:Promise<{variant:Theme}>}) {
  const {variant} = await params;
  if(!types.includes(variant)) notFound();
  return <Demo theme={variant}/>;
}
