type FaqItem = { q: string; a: string };

export default function FaqList({ items, className = "" }: { items: FaqItem[]; className?: string }) {
  return (
    <div className={`max-w-3xl mx-auto space-y-3 ${className}`.trim()} data-accordion="single">
      {items.map(({ q, a }, i) => (
        <details key={i} className="group border rounded-lg bg-white hk-hover-3d" style={{ backgroundColor: "rgba(56,121,189,0.04)" }}>
          <summary className="list-none cursor-pointer px-4 py-3 font-semibold text-gray-900 flex items-center justify-between">
            <span className="pr-3">{q}</span>
            <span className="text-blue-600 text-xl leading-none select-none">
              <span className="group-open:hidden">+</span>
              <span className="hidden group-open:inline">-</span>
            </span>
          </summary>
          <div className="px-4 pb-4 text-gray-700 leading-relaxed text-[15px]">{a}</div>
        </details>
      ))}
    </div>
  );
}
