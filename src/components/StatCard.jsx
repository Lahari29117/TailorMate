
import {
  Users,
  Shirt,
  CalendarCheck,
  Wallet,
} from "lucide-react";

const icons = {
  users: Users,
  shirt: Shirt,
  calendar: CalendarCheck,
  wallet: Wallet,
};

export default function StatCard({ title, value, icon }) {
  const Icon = icons[icon];

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#202020] p-4 transition hover:border-[#D7AD62]/60">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7AD62]/10">
        <Icon size={21} className="text-[#D7AD62]" />
      </div>

      <h2 className="text-2xl font-bold text-white">
        {value}
      </h2>

      <p className="mt-1 text-sm text-zinc-400">
        {title}
      </p>
    </div>
  );
}
