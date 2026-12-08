"use client";

import { useState } from "react";
import { Button, Dropzone } from "@pimolu/react";

export function DemoExample() {
  const [files, setFiles] = useState<File[]>([]);
  const [submitted, setSubmitted] = useState<string[]>([]);

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();

        const data = new FormData(event.currentTarget);

        setSubmitted(
          data.getAll("brand-assets").map((value) =>
            value instanceof File ? value.name : String(value)
          )
        );
      }}
    >
      <Dropzone
        name="brand-assets"
        label="Brand assets"
        description="SVG or PNG, up to 6 files."
        accept=".svg,image/png"
        maxFiles={6}
        files={files}
        onFilesChange={setFiles}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={files.length === 0}>
          Submit assets
        </Button>
        <span className="text-sm text-[var(--pimolu-muted-foreground)]">
          {submitted.length === 0
            ? "No submission yet."
            : `FormData received: ${submitted.join(", ")}`}
        </span>
      </div>
    </form>
  );
}
