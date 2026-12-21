"use client";

import { SiteHeader } from "./site-header";
import { MobileBottomBar, type ContinueCta } from "./mobile-bottom-bar";
import { ModalLayer } from "./modals";

export function BookingShell({
  children,
  cont,
  hideBottom,
}: {
  children: React.ReactNode;
  cont?: ContinueCta;
  hideBottom?: boolean;
}) {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <div className="container">{children}</div>
      </main>
      {!hideBottom && <MobileBottomBar cont={cont} />}
      <ModalLayer />
    </>
  );
}
