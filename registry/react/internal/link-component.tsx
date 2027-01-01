"use client";

import {
  createContext,
  useContext,
  type AnchorHTMLAttributes,
  type ComponentType,
  type HTMLAttributeAnchorTarget,
  type Ref,
} from "react";

/** Props Pimolu passes to a custom link component. */
export interface PimoluLinkComponentProps
  extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
}

/** A router link accepting anchor props, such as `next/link`, or the native "a". */
export type PimoluLinkComponent =
  | "a"
  | ComponentType<PimoluLinkComponentProps>;

/** Undefined means "no provider chose a link component": render native anchors. */
export const LinkComponentContext = createContext<
  PimoluLinkComponent | undefined
>(undefined);

// A scheme (https:, mailto:…), a protocol-relative URL or a same-page hash.
const NATIVE_HREF = /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i;

interface LinkDestination {
  href?: string;
  target?: HTMLAttributeAnchorTarget;
  download?: unknown;
}

/** Whether a client router can own this navigation instead of the browser. */
export function isRoutable({
  href,
  target,
  download,
}: LinkDestination): boolean {
  return Boolean(
    href &&
      !NATIVE_HREF.test(href) &&
      (!target || target === "_self") &&
      (download === undefined || download === false)
  );
}

/**
 * Resolve the element for a destination: the provider's router link for internal
 * URLs, a native anchor for everything the browser must handle itself.
 */
export function useLinkElement(
  destination: LinkDestination
): PimoluLinkComponent {
  const component = useContext(LinkComponentContext);

  return component && isRoutable(destination) ? component : "a";
}
