import { parseReport, type Line } from "./parse-report";
import { toLines } from "./pdf-text";
import type { ReportAccount } from "@/lib/types";

export type ReadResult = { status: "ok"; accounts: ReportAccount[] } | { status: "needs-password" | "wrong-password" | "no-text" | "unknown-layout" | "not-readable" };

const MAX_BYTES = 15_000_000;
const MAX_PAGES = 80;

/**
 * Reads a report inside this browser tab. The file, its password and its text
 * are never sent anywhere. Only the parsed accounts leave this function.
 */
export async function readReport(file: Blob, password?: string): Promise<ReadResult> {
  if (file.size > MAX_BYTES) return { status: "not-readable" };
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), password, verbosity: pdfjs.VerbosityLevel.ERRORS });
  try {
    const pdf = await task.promise;
    const lines: Line[] = [];
    for (let number = 1; number <= Math.min(pdf.numPages, MAX_PAGES); number++) {
      const { items } = await (await pdf.getPage(number)).getTextContent();
      lines.push(...toLines(items.filter((item) => "str" in item)));
    }
    if (lines.length === 0) return { status: "no-text" };
    const accounts = parseReport(lines);
    return accounts ? { status: "ok", accounts } : { status: "unknown-layout" };
  } catch (error) {
    if ((error as Error).name === "PasswordException") return { status: password ? "wrong-password" : "needs-password" };
    return { status: "not-readable" };
  } finally {
    void task.destroy();
  }
}
