/** Like decodeURIComponent, but leaves text alone that isn't encoded properly. */
export function decodeUri(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
