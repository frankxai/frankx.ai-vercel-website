/**
 * Suspense fallback for the /x library while XHubClient reads the query string.
 * Mirrors the library section so the page does not jump when the client mounts.
 */
export default function XHubSkeleton() {
  return (
    <div role="status" className="mx-auto max-w-6xl px-6 pb-20">
      <span className="sr-only">Loading drops</span>
      <div
        aria-hidden="true"
        className="animate-pulse motion-reduce:animate-none"
      >
        <div className="h-3 w-16 rounded-full bg-emerald-200/15" />
        <div className="mt-4 h-8 w-52 rounded-xl bg-white/10" />
        <div className="mt-3 h-4 w-full max-w-sm rounded-full bg-white/[0.06]" />
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((cell) => (
            <div
              key={cell}
              className="h-60 rounded-3xl border border-white/10 bg-white/[0.03]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
