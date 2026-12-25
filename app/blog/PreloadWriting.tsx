"use client";

import { useEffect } from "react";
import { currentLayout, loadLayout, type Layouts } from "./layouts";

// Writing opens on the newest article, so fetch it and its fonts before the visitor clicks through.
export default function PreloadWriting({ layouts }: { layouts?: Layouts }) {
  useEffect(() => {
    if (!layouts) return;
    loadLayout(currentLayout(layouts)).catch(() => {});
    for (const weight of [400, 500]) document.fonts.load(`${weight} 18px "Personal Sans"`).catch(() => {});
  }, [layouts]);
  return null;
}
