"use client";
import type { PimoluClassNames } from "../customization/customization.types";
import { usePartClasses } from "../internal/use-part-classes";
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { mergeClasses } from "../internal/merge-classes";
import {
  useLinkElement,
  type PimoluLinkComponentProps,
} from "../internal/link-component";

import {
  buttonVariants,
  type ButtonVariants,
} from "./button.variants";

export interface PimoluButtonLinkProps
  extends AnchorHTMLAttributes<HTMLAnchorElement>,
    ButtonVariants {
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  fullWidth?: boolean;
  /** Show only the icon; children stay available to assistive technology. */
  iconOnly?: boolean;
  /** Open in a new tab and add `rel="noopener noreferrer"` unless overridden. */
  external?: boolean;
  /** Prevent navigation and remove the href. */
  disabled?: boolean;
  /** Additive classes for stable named parts; className still targets the root. */
  classNames?: PimoluClassNames<"button">;
}

/** A navigation link with the Button appearance. Use Button for actions. */
export const ButtonLink = forwardRef<HTMLAnchorElement, PimoluButtonLinkProps>(
  function ButtonLink(
    {
      variant,
      appearance,
      size,
      radius,
      startIcon,
      endIcon,
      fullWidth = false,
      iconOnly = false,
      external = false,
      disabled = false,
      href,
      target,
      rel,
      tabIndex,
      className = "",
      classNames,
      onClick,
      children,
      ...props
    },
    ref
  ) {
    const [partClasses, scopeParts] = usePartClasses("button", classNames, true);

    const resolvedHref = disabled ? undefined : href;
    const resolvedTarget = external ? target ?? "_blank" : target;
    const Element = useLinkElement({
      href: resolvedHref,
      target: resolvedTarget,
      download: props.download,
    });

    function handleClick(event: MouseEvent<HTMLAnchorElement>) {
      if (disabled) {
        event.preventDefault();
        return;
      }

      onClick?.(event);
    }

    return scopeParts((
      <Element
        {...props}
        ref={ref}
        href={resolvedHref as PimoluLinkComponentProps["href"]}
        role={disabled ? "link" : props.role}
        target={resolvedTarget}
        rel={external ? rel ?? "noopener noreferrer" : rel}
        tabIndex={disabled ? -1 : tabIndex}
        aria-disabled={disabled || undefined}
        className={mergeClasses(
          buttonVariants({ variant, appearance, size, radius }, className),
          "pimolu-button--anchor",
          fullWidth && !iconOnly && "pimolu-button--full-width",
          iconOnly && "pimolu-button--icon-only",
          partClasses.root
        )}
        onClick={handleClick}
      >
        {startIcon && (
          <span className={partClasses.startIcon} aria-hidden="true">{startIcon}</span>
        )}

        <span className={mergeClasses("pimolu-button__label", partClasses.label)}>
          {children}
        </span>

        {endIcon && (!iconOnly || !startIcon) && (
          <span className={partClasses.endIcon} aria-hidden="true">{endIcon}</span>
        )}
      </Element>
    ));
  }
);

ButtonLink.displayName = "ButtonLink";
