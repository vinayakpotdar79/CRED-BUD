import { Suspense } from "react";
import { LettersView } from "@/features/letters/letters-view";

export const metadata = { title: "Letters" };

export default function Page() {
  return (
    <Suspense>
      <LettersView />
    </Suspense>
  );
}
