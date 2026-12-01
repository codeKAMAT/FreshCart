import type { ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Web only: renders a sheet inside the app's own container (or the phone frame
 * on desktop) instead of over the whole browser window, which is where
 * react-native-web's Modal would put it.
 */
export function portal(node: ReactNode, host: unknown): ReactNode {
  return createPortal(node, host as Element);
}
