export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6 animate-pulse">
      <div className="h-8 bg-sand rounded-xl w-52 sm:w-64" />
      <div className="h-4 bg-sand rounded-lg w-full max-w-sm" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-64 bg-sand rounded-2xl" />
        <div className="h-64 bg-sand rounded-2xl" />
        <div className="h-64 bg-sand rounded-2xl" />
      </div>
    </div>
  );
}
