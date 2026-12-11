
import { Shirt, CalendarDays } from "lucide-react";

export default function PriorityCard({ order }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#202020] p-4">

      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-white">
            {order.customer}
          </h3>

          <p className="mt-1 text-xs text-zinc-500">
            Order ID: {order.id}
          </p>
        </div>

        <span className={`rounded-full px-3 py-1 text-xs ${
          order.status === "Due Today"
            ? "bg-red-500/10 text-red-400"
            : "bg-yellow-500/10 text-yellow-400"
        }`}>
          {order.status}
        </span>
      </div>

      <div className="my-4 flex items-center gap-2 text-sm text-zinc-400">
        <CalendarDays size={16} className="text-[#D7AD62]" />
        Delivery: {order.deliveryDate}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-zinc-800 p-3">
          <div className="flex items-center gap-2 text-zinc-400">
            <Shirt size={16} />
            <span className="text-xs">Shirts</span>
          </div>
          <p className="mt-2 text-xl font-bold text-white">
            {order.shirts}
          </p>
        </div>

        <div className="rounded-xl bg-zinc-800 p-3">
          <div className="flex items-center gap-2 text-zinc-400">
            <Shirt size={16} />
            <span className="text-xs">Pants</span>
          </div>
          <p className="mt-2 text-xl font-bold text-white">
            {order.pants}
          </p>
        </div>
      </div>

    </div>
  );
}
