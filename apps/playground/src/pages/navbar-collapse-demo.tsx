import { useState } from "react";
import {
  Button,
  ButtonLink,
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarToggle,
  Select,
  type PimoluNavbarCollapseAt,
} from "@pimolu/react";

export function NavbarCollapseDemo() {
  const [collapseAt, setCollapseAt] = useState<PimoluNavbarCollapseAt>("lg");

  return (
    <div className="pg-stack">
      <Select
        label="Collapse at"
        value={collapseAt}
        onValueChange={(value) => setCollapseAt(value as PimoluNavbarCollapseAt)}
      >
        <option value="md">md: 700px (default)</option>
        <option value="lg">lg: 960px</option>
        <option value="xl">xl: 1200px</option>
      </Select>

      <div data-demo-collapse="">
        <Navbar collapsible collapseAt={collapseAt} itemsPosition="center">
          <NavbarBrand href="#/navbar">Northwind Studio</NavbarBrand>
          <NavbarToggle />

          <NavbarContent aria-label="Studio">
            <NavbarItem href="#/navbar" active>Home</NavbarItem>
            <NavbarItem href="#/navbar">Collections</NavbarItem>
            <NavbarItem href="#/navbar">Workshops</NavbarItem>
            <NavbarItem href="#/navbar">Journal</NavbarItem>
          </NavbarContent>

          <NavbarActions>
            <Button size="sm" appearance="ghost">Sign in</Button>
            <ButtonLink size="sm" href="#/button">Book a visit</ButtonLink>
          </NavbarActions>
        </Navbar>
      </div>
    </div>
  );
}
