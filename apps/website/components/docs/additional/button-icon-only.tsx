"use client";

import { Button } from "@pimolu/react";

export function DemoExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        iconOnly
        aria-label="Add item"
        startIcon={<span aria-hidden="true">+</span>}
      />
      <Button
        iconOnly
        appearance="outline"
        aria-label="Search"
        startIcon={<span aria-hidden="true">⌕</span>}
      />
      <Button
        iconOnly
        appearance="ghost"
        aria-label="More actions"
        startIcon={<span aria-hidden="true">⋯</span>}
      />
    </div>
  );
}
