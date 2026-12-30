import { useEffect, useState } from "react";

// Use stable loaders. A changed filter or selection must never show the previous result.
export default function useResource(load) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    function finish(fields) {
      if (!controller.signal.aborted) setResult({ load, ...fields });
    }
    load(controller.signal).then(
      (data) => finish({ data }),
      (error) => finish({ error }),
    );
    return () => controller.abort();
  }, [load]);
  if (!load) return {};
  return result?.load === load ? result : { loading: true };
}
