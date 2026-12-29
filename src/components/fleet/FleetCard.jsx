import { Link } from 'react-router-dom';
import { Users, Briefcase, CheckCircle2, ArrowRight } from 'lucide-react';

/**
 * Reusable vehicle card shared across FleetPage and HomePage auto-scrolling fleet slider.
 */
export default function FleetCard({ item }) {
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-[5px] border border-slate-200/80 bg-white shadow-[0_8px_28px_rgba(15,39,68,0.10)] transition duration-200 hover:-translate-y-1 hover:border-[#1B4978]/40 hover:shadow-[0_16px_38px_rgba(15,39,68,0.16)]">
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img
          src={item.imageUrl}
          alt={item.imageAlt}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-[5px] bg-[#0F2744]/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#C8962E] shadow-sm">
          {item.category}
        </span>
        <span className="absolute right-3 top-3 rounded-[5px] bg-white/95 px-3 py-1 text-xs font-extrabold text-[#0F2744] shadow-sm">
          ₹{item.ratePerKm}/km
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <h3 className="text-lg font-semibold text-[#0F2744] transition group-hover:text-[#1B4978] sm:text-xl">
            {item.name}
          </h3>
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {item.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-[5px] border border-slate-200/70 bg-[#F8FAFC] px-3 py-2.5 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#1B4978]" /> {item.seats} Seats
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Briefcase className="h-4 w-4 text-[#1B4978]" /> {item.luggageCapacity} Bags
            </span>
            <span className="ml-auto text-[11px] font-semibold text-[#1B4978]">
              {item.fuelType}
            </span>
          </div>

          <ul className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600">
            {item.features?.slice(0, 4).map((feat) => (
              <li key={feat} className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1B4978]" />
                <span className="truncate">{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
          <div>
            <span className="block text-[11px] text-slate-400">Local 8Hr / 80Km</span>
            <strong className="text-sm font-bold text-[#0F2744]">
              ₹{Number(item.local8Hr80KmRate || 0).toLocaleString('en-IN')}
            </strong>
          </div>
          <Link
            to={`/fleet/${item.slug}`}
            className="inline-flex items-center gap-1.5 rounded-[5px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110"
          >
            Details &amp; Book <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
