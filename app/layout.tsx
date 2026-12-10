import type { Metadata } from "next";
import "./style.css";
import "./art.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://goldendreams-showcase.vercel.app"),
  title: "Золотые Мечты · Выпускной 2027",
  description: "Выпускной вечер для 11 классов в Москве и Московской области.",
  robots: { index: false, follow: false }
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ru"><body>{children}</body></html>;
}
