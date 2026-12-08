import { useEffect, useRef } from "react";

/**
 * Mirrors a controlled file list into a hidden native file input so a form
 * submission includes the selected files.
 *
 * Browsers do not allow assigning a FileList directly from an array. A
 * DataTransfer builds one from the current files. The visible picker remains a
 * separate input because its value is cleared after every selection so the same
 * file can be chosen again.
 *
 * jsdom does not implement DataTransfer or a writable FileList; the effect
 * therefore stays a no-op in unit tests unless both are mocked.
 */
export function useFormFileInput(files: File[], name?: string) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const input = inputRef.current;

    if (!input || !name || typeof DataTransfer === "undefined") {
      return;
    }

    try {
      const transfer = new DataTransfer();

      files.forEach((file) => transfer.items.add(file));
      input.files = transfer.files;
    } catch {
      // Older browsers or test environments without a writable FileList.
    }
  }, [files, name]);

  return inputRef;
}
