"use client";

import { useState } from "react";
import { Avatar, Button } from "@pimolu/react";

export function DemoExample() {
  const [mountKey, setMountKey] = useState(0);

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Avatar
          key={mountKey}
          name="Jean Dupont"
          src="/avatars/jean.svg"
          size="xl"
        />
        <Button
          size="sm"
          appearance="outline"
          onClick={() => setMountKey((key) => key + 1)}
        >
          Remount cached image
        </Button>
      </div>
      <p className="text-sm text-[var(--pimolu-muted-foreground)]">
        The remounted image is served from the browser cache. Its load event may
        not fire again; Avatar still reveals it.
      </p>
    </div>
  );
}
