import { notFound } from "next/navigation";

/** Any other address under a language goes to that language's "page not found". */
export default function Unknown() {
  notFound();
}
