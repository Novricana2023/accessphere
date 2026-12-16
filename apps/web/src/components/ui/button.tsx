import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-normal rounded-md font-semibold no-underline shadow-sm transition-[background-color,box-shadow,transform] duration-150 disabled:cursor-not-allowed disabled:opacity-55 [@media(hover:hover)]:hover:-translate-y-px [@media(hover:hover)]:hover:shadow-md",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-fg [@media(hover:hover)]:hover:bg-primary-hover",
        secondary:
          "border border-border-strong bg-surface text-fg shadow-none [@media(hover:hover)]:hover:border-sage-deep [@media(hover:hover)]:hover:bg-sage",
        danger: "bg-stop text-stop-fg [@media(hover:hover)]:hover:bg-stop-hover",
        ghost:
          "bg-transparent text-primary shadow-none underline-offset-4 [@media(hover:hover)]:hover:translate-y-0 [@media(hover:hover)]:hover:bg-surface-hover [@media(hover:hover)]:hover:shadow-none",
      },
      size: {
        default: "min-h-12 min-w-12 px-4 py-2 text-base",
        large: "min-h-12 w-full px-4 py-3 text-base",
        compact: "min-h-11 px-3 py-2 text-sm",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant, size, asChild = false, type, ...props },
    ref,
  ) {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        type={asChild ? undefined : (type ?? "button")}
        {...props}
      />
    );
  },
);
