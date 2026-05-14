export default function SkeletonCard({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-5">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="bg-[#1a1025] rounded-xl border border-[#2d1f4e] overflow-hidden">
          <div className="aspect-[2/3] skeleton" />
          <div className="p-3 space-y-2">
            <div className="h-3 skeleton w-3/4" />
            <div className="h-2 skeleton w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
