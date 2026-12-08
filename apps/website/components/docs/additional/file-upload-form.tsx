"use client";

import { useState } from "react";
import { Button, FileUpload } from "@pimolu/react";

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
          data.getAll("attachments").map((value) =>
            value instanceof File ? value.name : String(value)
          )
        );
      }}
    >
      <FileUpload
        name="attachments"
        label="Request attachments"
        description="PDF or PNG, up to 5 MB each."
        accept=".pdf,image/png"
        maxSize={5 * 1024 * 1024}
        files={files}
        onFilesChange={setFiles}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={files.length === 0}>
          Submit request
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
