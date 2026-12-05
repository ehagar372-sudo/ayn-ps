export default function Loading() {
  return (
    <main className="page-enter min-h-screen p-4 md:p-8" aria-busy="true" aria-label="جارٍ تحميل صفحة نظام عين">
      <div className="mx-auto flex min-h-[70vh] max-w-6xl flex-col gap-5" role="status">
        <span className="sr-only">جارٍ تحميل الصفحة</span>
        <div className="glass h-16 animate-pulse rounded-2xl" />
        <div className="glass h-36 animate-pulse rounded-2xl" />
        <div className="grid flex-1 gap-4 sm:grid-cols-2">
          <div className="glass min-h-48 animate-pulse rounded-2xl" />
          <div className="glass min-h-48 animate-pulse rounded-2xl" />
        </div>
      </div>
    </main>
  )
}
