import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const pillVariants = cva(
  "inline-flex items-center rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-ink text-chalk px-2.5 py-0.5 text-xs font-bold",
        pro: "border-transparent bg-lime text-ink shadow-glow-lime px-2.5 py-0.5 text-xs font-bold",
        free: "border-pink/30 bg-transparent text-ink px-2.5 py-0.5 text-xs font-bold",
        new: "border-transparent bg-pink text-chalk px-2.5 py-0.5 text-xs font-bold",
        enhanced: "border-transparent bg-cobalt text-chalk shadow-glow-cobalt px-2.5 py-0.5 text-xs font-bold",
        outline: "border-pink/30 text-ink bg-transparent px-2.5 py-0.5 text-xs font-bold",
        lime: "bg-lime text-ink shadow-glow-lime border-transparent px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest",
        pink: "bg-pink text-white border-2 border-white/30 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest",
        "pink-outline": "border-pink text-pink bg-transparent px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest",
        "lime-outline": "border-lime text-lime bg-transparent px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface PillProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof pillVariants> {}

const Pill = React.forwardRef<HTMLDivElement, PillProps>(
  ({ className, variant, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(pillVariants({ variant }), className)}
        {...props}
      />
    );
  }
);
Pill.displayName = "Pill";

export { Pill, pillVariants };
