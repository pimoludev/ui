"use client";

import { createContext, useContext, useState } from "react";
import {
  ButtonLink,
  Link,
  PimoluProvider,
  type PimoluLinkComponentProps,
} from "@pimolu/react";

const NavigateContext = createContext<(href: string) => void>(() => {});

// Use next/link or your router's Link here. This one only updates local state.
function DemoRouterLink({ href, onClick, ...props }: PimoluLinkComponentProps) {
  const navigate = useContext(NavigateContext);

  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        navigate(href);
      }}
    />
  );
}

export function DemoExample() {
  const [path, setPath] = useState("/");

  return (
    <NavigateContext.Provider value={setPath}>
      <PimoluProvider linkComponent={DemoRouterLink}>
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/projects">Projects</Link>
            <Link href="/team">Team</Link>
            <ButtonLink href="/projects/new" size="sm">
              New project
            </ButtonLink>
          </div>
          <p role="status">Router location: {path}</p>
        </div>
      </PimoluProvider>
    </NavigateContext.Provider>
  );
}
