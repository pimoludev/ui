"use client";

import { ButtonLink } from "@pimolu/react";

export function DemoExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ButtonLink href="#pricing" endIcon={<span>→</span>}>
        See pricing
      </ButtonLink>
      <ButtonLink
        href="https://github.com/pimoludev/ui"
        external
        appearance="outline"
        endIcon={<span>↗</span>}
      >
        View the source
      </ButtonLink>
      <ButtonLink
        href="#pricing"
        iconOnly
        appearance="ghost"
        startIcon={<span>→</span>}
      >
        Go to pricing
      </ButtonLink>
      <ButtonLink href="#pricing" disabled>
        Available soon
      </ButtonLink>
    </div>
  );
}
