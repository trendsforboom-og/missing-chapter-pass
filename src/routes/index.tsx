import { createFileRoute } from "@tanstack/react-router";

import { Mission } from "@/components/mission/Mission";

const title = "The Missing Chapter — Incoming Transmission";
const description =
  "A file sent from the future is waiting for you. Enter the password, receive the transmission and claim your certificate.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Mission,
});
