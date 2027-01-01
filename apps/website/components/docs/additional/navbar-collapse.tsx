"use client";

import { useState } from "react";
import {
  Button,
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarToggle,
  Select,
  type PimoluNavbarCollapseAt,
} from "@pimolu/react";

export function DemoExample() {
  const [collapseAt, setCollapseAt] = useState<PimoluNavbarCollapseAt>("lg");

  return (
    <div className="grid gap-5">
      <Select
        label="Collapse at"
        value={collapseAt}
        onValueChange={(value) => setCollapseAt(value as PimoluNavbarCollapseAt)}
      >
        <option value="md">md: 700px</option>
        <option value="lg">lg: 960px</option>
        <option value="xl">xl: 1200px</option>
      </Select>
      <Navbar collapsible collapseAt={collapseAt} itemsPosition="center">
        <NavbarBrand href="#studio">Northwind Studio</NavbarBrand>
        <NavbarToggle />
        <NavbarContent aria-label="Studio">
          <NavbarItem href="#studio" active>Home</NavbarItem>
          <NavbarItem href="#collections">Collections</NavbarItem>
          <NavbarItem href="#journal">Journal</NavbarItem>
        </NavbarContent>
        <NavbarActions>
          <Button size="sm">Book a visit</Button>
        </NavbarActions>
      </Navbar>
    </div>
  );
}
