/**
 * Prefix for files in /public. Empty in the normal app. The GitHub Pages demo is served
 * from a sub folder, so its build sets NEXT_PUBLIC_BASE_PATH.
 */
export function assetUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
