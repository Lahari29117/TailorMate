
import {
  Home,
  Users,
  ClipboardList,
  Ruler,
} from "lucide-react";

const navItems = [
  { id: "home", label: "Home", icon: Home },
  { id: "customers", label: "Customers", icon: Users },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "measurements", label: "Measurements", icon: Ruler },
];

export default function BottomNav({ activeTab, onChange }) {
  return (
    <nav className="fixed bottom-0 left-0 z-50 w-full border-t border-zinc-800 bg-[#181818]/95 backdrop-blur-lg">
      <div className="mx-auto flex max-w-5xl items-center justify-around px-2 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">

        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 transition ${
                active
                  ? "text-[#D7AD62]"
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <Icon
                size={22}
                strokeWidth={active ? 2.5 : 1.8}
              />

              <span className="text-[11px] font-medium">
                {item.label}
              </span>
            </button>
          );
        })}

      </div>
    </nav>
  );
}
