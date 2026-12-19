import type { Excerpt } from "./intake-source";

export const scanPageLimit = 10;

export type PdfRequest =
	| { type: "read"; data: ArrayBuffer; scan: boolean }
	| { type: "recognized"; text: string };

export type PdfResponse =
	| { type: "scan"; page: number; image: Blob }
	| { type: "done"; parts: Excerpt[]; unread: number; scanned: number }
	| { type: "error"; message: string };
