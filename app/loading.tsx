import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading page"
      className="min-h-screen bg-background px-4 sm:px-6 pt-5 pb-16"
    >
      {/* Floating pill navbar skeleton */}
      <div className="max-w-306 mx-auto h-16 px-5 rounded-full border border-slate-200/80 bg-white/90 flex items-center justify-between">
        <Skeleton className="h-7 w-28 rounded-full bg-slate-200/80" />
        <div className="hidden md:flex items-center gap-6">
          <Skeleton className="h-4 w-20 bg-slate-200/75" />
          <Skeleton className="h-4 w-24 bg-slate-200/75" />
          <Skeleton className="h-4 w-18 bg-slate-200/75" />
        </div>
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-9 w-20 rounded-full bg-slate-200/80" />
          <Skeleton className="h-9 w-24 rounded-full bg-slate-200/80" />
        </div>
      </div>

      {/* Centered hero skeleton */}
      <div className="max-w-3xl mx-auto text-center pt-16 sm:pt-24 space-y-5">
        <Skeleton className="h-7 w-48 mx-auto rounded-full bg-slate-200/80" />
        <div className="space-y-3">
          <Skeleton className="h-11 sm:h-12 w-full max-w-2xl mx-auto rounded-xl bg-slate-200/80" />
          <Skeleton className="h-11 sm:h-12 w-4/5 max-w-xl mx-auto rounded-xl bg-slate-200/80" />
        </div>
        <Skeleton className="h-5 w-full max-w-lg mx-auto rounded-lg bg-slate-200/70" />
        <div className="flex items-center justify-center gap-3 pt-2">
          <Skeleton className="h-11 w-36 rounded-xl bg-slate-200/85" />
          <Skeleton className="h-11 w-32 rounded-xl bg-slate-200/70" />
        </div>
      </div>

      {/* Dashboard preview card skeleton */}
      <div className="max-w-305 mx-auto mt-14 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5 shadow-[0_24px_70px_-15px_rgba(15,23,42,0.08)]">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <Skeleton className="h-7 w-7 rounded-lg bg-slate-200/80" />
            <Skeleton className="h-7 w-32 rounded-lg bg-slate-200/75" />
            <Skeleton className="hidden sm:block h-7 w-28 rounded-lg bg-slate-200/75" />
          </div>
          <div className="flex items-center gap-2.5">
            <Skeleton className="hidden md:block h-8 w-44 rounded-lg bg-slate-200/70" />
            <Skeleton className="h-8 w-8 rounded-full bg-slate-200/80" />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-slate-200/80 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-3.5 w-24 bg-slate-200/75" />
                <Skeleton className="h-6 w-6 rounded-md bg-slate-200/75" />
              </div>
              <Skeleton className="h-7 w-20 bg-slate-200/85" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-4">
          <Skeleton className="h-44 rounded-xl bg-slate-100" />
          <Skeleton className="h-44 rounded-xl bg-slate-100" />
        </div>
      </div>

      <span className="sr-only">Loading page…</span>
    </div>
  );
}
