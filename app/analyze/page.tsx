import { Suspense } from "react";
import { AnalyzeClient } from "./AnalyzeClient";

export const dynamic = "force-dynamic";

export default function AnalyzePage() {
  return (
    <Suspense fallback={<div className="wrap py-16" />}>
      <AnalyzeClient />
    </Suspense>
  );
}
