import { Button, ButtonLink } from "@pimolu/react";

import {
  buttonAppearances,
  buttonSizes,
  buttonVariants,
} from "../demo-data";

export function ButtonLinkDemo() {
  return (
    <div className="pg-stack">
      <div className="pg-row">
        {buttonVariants.map((variant) => (
          <ButtonLink key={variant} href="#/button" variant={variant}>
            {variant}
          </ButtonLink>
        ))}
      </div>

      <div className="pg-row">
        {buttonAppearances.map((appearance) => (
          <ButtonLink key={appearance} href="#/button" appearance={appearance}>
            {appearance}
          </ButtonLink>
        ))}
      </div>

      {buttonSizes.map((size) => (
        <div key={size} className="pg-row" data-demo-size={size}>
          <Button size={size}>Button {size}</Button>
          <ButtonLink href="#/button" size={size}>Link {size}</ButtonLink>
        </div>
      ))}

      <div className="pg-row">
        <ButtonLink href="#/button" endIcon={<span>→</span>}>
          Continue
        </ButtonLink>

        <ButtonLink href="#/button" iconOnly startIcon={<span>→</span>}>
          Open the next page
        </ButtonLink>

        <ButtonLink
          href="https://pimolu.com"
          external
          appearance="outline"
          endIcon={<span>↗</span>}
        >
          Visit pimolu.com
        </ButtonLink>

        <ButtonLink href="#/button" disabled>Disabled link</ButtonLink>
        <Button disabled>Disabled button</Button>
      </div>

      <ButtonLink href="#/button" fullWidth>Full width</ButtonLink>
    </div>
  );
}

export function ButtonLinkExample() {
  return (
    <div className="pg-panel">
      <div className="pg-row pg-row--between pg-example-actions">
        <div>
          <strong>Start with the free plan</strong>
          <p>Move to a paid plan when your team needs more projects.</p>
        </div>

        <div className="pg-row pg-example-actions__buttons">
          <ButtonLink href="#/link" appearance="ghost">Compare plans</ButtonLink>
          <ButtonLink href="#/form" endIcon={<span>→</span>}>
            Create an account
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
