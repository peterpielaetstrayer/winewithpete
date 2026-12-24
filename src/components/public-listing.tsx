'use client';

import { useEffect, useRef, useState } from 'react';

type State<T> =
  | { status: 'loading' }
  | { status: 'unavailable' }
  | { status: 'ready'; items: T[] };

type Props<T> = {
  path: string;
  validate: (item: T) => boolean;
  loading: string;
  unavailable: string;
  retryLabel: string;
  fallback: React.ReactNode;
  children: (items: T[]) => React.ReactNode;
};

export function PublicListing<T>({ path, validate, loading, unavailable, retryLabel, fallback, children }: Props<T>) {
  const [state, setState] = useState<State<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const region = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
      setState({ status: 'unavailable' });
    }, 10000);

    async function load() {
      try {
        const response = await fetch(path, { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('Listing unavailable');
        const result = await response.json();
        if (result?.success !== true || !Array.isArray(result.data)
          || !result.data.every((item: T) => item && validate(item))) {
          throw new Error('Invalid listing');
        }
        if (!controller.signal.aborted) setState({ status: 'ready', items: result.data });
      } catch {
        if (!controller.signal.aborted) setState({ status: 'unavailable' });
      } finally {
        window.clearTimeout(timeout);
      }
    }
    void load();
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [path, attempt, validate]);

  function retry() {
    // The retry button unmounts. Keep keyboard focus at the updated listing.
    region.current?.focus({ preventScroll: true });
    setState({ status: 'loading' });
    setAttempt(n => n + 1);
  }

  return (
    <div ref={region} tabIndex={-1} aria-live="polite" aria-busy={state.status === 'loading'}>
      {state.status === 'loading' ? (
        <p className="border-y border-black/15 py-10 text-sm text-black/70">{loading}</p>
      ) : state.status === 'unavailable' ? (
        <div className="border-y border-black/15 py-10">
          <p className="font-serif text-3xl leading-[1.12]">{unavailable}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              className="min-h-12 border border-[#9c3d24] px-5 text-sm font-semibold text-[#87341f] hover:bg-[#f4efe7] focus-visible:outline-2 focus-visible:outline-offset-4"
              onClick={retry}
            >
              {retryLabel}
            </button>
            {fallback}
          </div>
        </div>
      ) : children(state.items)}
    </div>
  );
}
