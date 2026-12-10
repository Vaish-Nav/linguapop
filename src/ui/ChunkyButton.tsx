// ChunkyButton — a tactile 3D button that sinks when pressed.
// Variant pattern adapted from sanidhyy/duolingo-clone (MIT); rewritten with motion and our own palette.
import { forwardRef, type ButtonHTMLAttributes } from "react"
import { motion, type HTMLMotionProps } from "motion/react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../lib/utils"

const chunky = cva(
  "font-pop relative inline-flex select-none items-center justify-center gap-2 rounded-2xl border-2 font-extrabold uppercase tracking-wide transition-[border-bottom-width,transform,filter] duration-75 active:translate-y-[2px] active:border-b-2 disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "border-pop-green-dark border-b-[5px] bg-pop-green text-white hover:brightness-105",
        secondary: "border-pop-blue-dark border-b-[5px] bg-pop-blue text-white hover:brightness-105",
        danger: "border-pop-red-dark border-b-[5px] bg-pop-red text-white hover:brightness-105",
        super: "border-pop-purple-dark border-b-[5px] bg-pop-purple text-white hover:brightness-105",
        gold: "border-pop-yellow-dark border-b-[5px] bg-pop-yellow text-pop-ink hover:brightness-105",
        outline: "border-pop-line border-b-[5px] bg-white text-pop-blue hover:bg-neutral-50",
        locked: "border-pop-line-dark border-b-[5px] bg-pop-line text-pop-muted",
        ghost: "border-transparent bg-transparent text-pop-blue active:translate-y-0",
      },
      size: {
        sm: "h-9 px-4 text-xs",
        md: "h-12 px-6 text-sm",
        lg: "h-14 px-8 text-base",
        icon: "size-12 text-sm",
      },
      block: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
)

export type ChunkyButtonProps = Omit<HTMLMotionProps<"button">, "ref"> &
  Pick<ButtonHTMLAttributes<HTMLButtonElement>, "type"> &
  VariantProps<typeof chunky>

export const ChunkyButton = forwardRef<HTMLButtonElement, ChunkyButtonProps>(function ChunkyButton(
  { className, variant, size, block, ...props },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 500, damping: 20 }}
      className={cn(chunky({ variant, size, block }), className)}
      {...props}
    />
  )
})

export { chunky as chunkyButtonVariants }
