import { openchamber } from "../../package.json";

/**
 * The panel id from the extension manifest, inlined at build time. Session links and
 * board navigation use it, so a copy built with another id opens its own board.
 */
export const PANEL_ID = openchamber.contributes.panel.id;
