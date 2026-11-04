import * as React from "react";
import { Star } from "lucide-react";

export interface RatingProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
  onValueChange?: (value: number) => void;
  className?: string;
  showValue?: boolean;
}

export const Rating = React.forwardRef<HTMLDivElement, RatingProps>(
  (
    {
      value = 0,
      max = 5,
      readOnly = false,
      size = "md",
      onValueChange,
      className = "",
      showValue = false,
      ...props
    },
    ref
  ) => {
    const [hoverValue, setHoverValue] = React.useState<number | null>(null);

    const sizeClasses = {
      sm: "w-3.5 h-3.5",
      md: "w-5 h-5",
      lg: "w-6 h-6",
    };

    const currentValue = hoverValue ?? value;

    return (
      <div
        ref={ref}
        role={readOnly ? "img" : "radiogroup"}
        aria-label={`Rating: ${value} of ${max} stars`}
        className={`inline-flex items-center gap-1 ${className}`}
        {...props}
      >
        {Array.from({ length: max }, (_, index) => {
          const starNumber = index + 1;
          const isFilled = starNumber <= currentValue;

          return (
            <button
              key={starNumber}
              type="button"
              disabled={readOnly}
              tabIndex={readOnly ? -1 : 0}
              role={readOnly ? "presentation" : "radio"}
              aria-checked={starNumber === value}
              aria-label={`${starNumber} star${starNumber > 1 ? "s" : ""}`}
              onClick={() => !readOnly && onValueChange?.(starNumber)}
              onMouseEnter={() => !readOnly && setHoverValue(starNumber)}
              onMouseLeave={() => !readOnly && setHoverValue(null)}
              className={`p-0.5 transition-transform duration-150 focus:outline-none ${
                readOnly
                  ? "cursor-default"
                  : "cursor-pointer hover:scale-115 active:scale-95"
              }`}
            >
              <Star
                className={`${sizeClasses[size]} transition-colors duration-150 ${
                  isFilled
                    ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]"
                    : "fill-transparent text-white/20"
                }`}
              />
            </button>
          );
        })}
        {showValue && (
          <span className="ml-2 text-sm font-semibold text-white/90">
            {value.toFixed(1)}
          </span>
        )}
      </div>
    );
  }
);

Rating.displayName = "Rating";
