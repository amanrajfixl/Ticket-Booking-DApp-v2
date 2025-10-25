import type { PropsWithChildren } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export function RootLayout({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen flex flex-col ">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
