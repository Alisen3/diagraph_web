"use client";

import { useEffect } from "react";
import { ErrorState } from "../_components/ui";

export default function RecordError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <ErrorState title="This part of the record could not be loaded." action={<button type="button" className="pill" onClick={() => retry()}>Try again</button>}>
    The rest of the prototype is unaffected. If the problem continues, return to the overview.
  </ErrorState>;
}
