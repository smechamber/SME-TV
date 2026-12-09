export default function LoadingHomepage() {
  return (
    <main
      className="mx-auto w-full max-w-[1240px] px-4 pb-16 pt-6 sm:px-6"
      aria-busy="true"
      aria-label="Loading homepage"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        <div className="min-h-[420px] rounded-2xl bg-slate-200 motion-safe:animate-pulse md:min-h-[500px] lg:col-span-2" />
        <div className="min-h-[420px] space-y-4 rounded-2xl border border-slate-200 bg-white p-4 md:min-h-[500px]">
          <div className="h-7 w-2/3 rounded bg-slate-200 motion-safe:animate-pulse" />
          <div className="grid gap-3">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-28 rounded-xl bg-slate-200 motion-safe:animate-pulse" />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-10 h-52 rounded-2xl bg-slate-200 motion-safe:animate-pulse" />
    </main>
  );
}
