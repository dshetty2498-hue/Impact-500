export default function CompanyLoading() {
  return (
    <div className="page-shell" role="status" aria-label="Loading company profile">
      <span className="sr-only">Loading company profile</span>
      <div aria-hidden="true" className="space-y-6 motion-safe:animate-pulse">
        <div className="h-80 rounded-2xl border bg-panel" />
        <div className="h-16 rounded-xl border bg-panel" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-48 rounded-xl border bg-panel" />
          ))}
        </div>
      </div>
    </div>
  );
}
