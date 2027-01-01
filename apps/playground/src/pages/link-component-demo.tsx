import { createContext, useContext, useState } from "react";
import {
  ButtonLink,
  Link,
  PimoluProvider,
  Text,
  type PimoluLinkComponentProps,
} from "@pimolu/react";

const NavigateContext = createContext<(href: string) => void>(() => {});

/** Stands in for next/link: it takes over the click instead of the browser. */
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

export function LinkComponentDemo() {
  const [path, setPath] = useState("/");

  return (
    <NavigateContext.Provider value={setPath}>
      <PimoluProvider linkComponent={DemoRouterLink}>
        <div className="pg-stack">
          <div className="pg-row">
            <Link href="/projects">Projects</Link>
            <Link href="/team">Team</Link>
            <ButtonLink href="/projects/new" size="sm">New project</ButtonLink>
            <Link href="https://pimolu.com" external>pimolu.com</Link>
          </div>

          <Text role="status" tone="muted" size="sm">
            Router location: {path}
          </Text>
        </div>
      </PimoluProvider>
    </NavigateContext.Provider>
  );
}
