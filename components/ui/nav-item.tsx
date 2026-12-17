import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavItemProps extends React.HTMLAttributes<HTMLDivElement> {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}

const NavItem = React.forwardRef<HTMLDivElement, NavItemProps>(
  ({ className, icon, label, active, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "group flex items-center gap-3 px-4 py-2 rounded-full border-2 transition-all cursor-pointer font-bold text-sm",
          active
            ? "bg-lime text-ink border-pink/30 shadow-glow-lime"
            : "border-pink/30 text-ink/40 hover:text-ink hover:bg-ink/5",
          className
        )}
        {...props}
      >
        <span className="shrink-0">{icon}</span>
        <span className="flex-1">{label}</span>
        {!active && (
          <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
        )}
      </div>
    );
  }
);
NavItem.displayName = "NavItem";

export { NavItem };
