import { useEffect, useState } from "react";

export interface RenderedCard {
  blob: Blob;
  url: string;
}

/** Renders a card image whenever key changes; null while drawing. */
export function useCard(render: (() => Promise<Blob>) | null, key: string): RenderedCard | null {
  const [card, setCard] = useState<RenderedCard | null>(null);

  useEffect(() => {
    if (!render) {
      setCard(null);
      return;
    }
    let cancelled = false;
    let url: string | null = null;
    render()
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setCard({ blob, url });
      })
      .catch((e: unknown) => console.error(e));
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return card;
}
