"use client";

import { useEffect } from "react";
import { readDemo, useDemo, writeDemo } from "./demo-store";

export type DemoOrder = {
  id: string;
  type: "booking" | "beat";
  title: string;
  otherName: string;
  otherHandle: string;
  when?: string;
  mode?: "remote" | "onsite";
  hours?: number;
  license?: "lease" | "exclusive";
  totalCents: number;
  priceCents?: number;
  feeCents?: number;
  note?: string | null;
  briefLink?: string | null;
  downloadUrl?: string | null;
  createdAt: string;
};

const NONE: DemoOrder[] = [];
export const useDemoOrders = () => useDemo("orders", NONE);

/** Enregistre la commande de démo dans le navigateur (une seule fois, même si on recharge la page). */
export function SaveDemoOrder({ order }: { order: Omit<DemoOrder, "createdAt"> }) {
  useEffect(() => {
    const all = readDemo("orders", NONE);
    if (all.some((o) => o.id === order.id)) return;
    writeDemo("orders", [{ ...order, createdAt: new Date().toISOString() }, ...all]);
  }, [order]);
  return null;
}
