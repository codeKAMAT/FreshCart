import type { ReactNode } from "react";

/** Native sheets use Modal, so there is nothing to portal. See portal.web.ts. */
export function portal(node: ReactNode, _host: unknown): ReactNode {
  return node;
}
