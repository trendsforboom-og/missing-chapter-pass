export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function canShareFiles(files: File[]) {
  return (
    typeof navigator.canShare === "function" &&
    matchMedia("(pointer: coarse)").matches &&
    navigator.canShare({ files })
  );
}

/** On phones opens the share sheet (save to photos); elsewhere downloads the file. */
export async function deliverFiles(files: File[], fallback: { blob: Blob; filename: string }) {
  if (canShareFiles(files)) {
    try {
      await navigator.share({ files });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
    }
  }
  downloadBlob(fallback.blob, fallback.filename);
}

/** True when this device can hand files to its share menu (phones and tablets). */
export function canShareFilesNatively(files: File[]) {
  return files.length > 0 && canShareFiles(files);
}

/** Opens the device's share menu with the files and caption. False when it could not open. */
export async function shareNatively(files: File[], text: string): Promise<boolean> {
  if (typeof navigator.share !== "function") return false;
  try {
    if (typeof navigator.canShare === "function" && navigator.canShare({ files })) {
      await navigator.share({ files, text });
    } else {
      await navigator.share({ text });
    }
    return true;
  } catch (e) {
    return e instanceof DOMException && e.name === "AbortError";
  }
}
