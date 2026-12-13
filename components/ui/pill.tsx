import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const pillVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-ink text-chalk",
        pro: "border-transparent bg-lime text-ink shadow-glow-lime",
        free: "border-ink bg-transparent text-ink",
        new: "border-transparent bg-pink text-chalk shadow-glow-pink",
        enhanced: "border-transparent bg-cobalt text-chalk shadow-glow-cobalt",
        outline: "border-ink text-ink bg-transparent",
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
