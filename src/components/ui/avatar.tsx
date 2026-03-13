import { type ImgHTMLAttributes, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

interface AvatarProps {
  src?: string;
  alt?: string;
  fallback: string;
  className?: string;
  imgProps?: ImgHTMLAttributes<HTMLImageElement>;
}

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ src, alt, fallback, className = "", imgProps }, ref) => {
    return (
      <div
        ref={ref}
        className={twMerge(
          "relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary",
          className,
        )}
      >
        {src ? (
          <img
            src={src}
            alt={alt ?? fallback}
            className="size-full object-cover"
            {...imgProps}
          />
        ) : (
          <span className="text-sm font-semibold text-secondary-foreground">
            {fallback}
          </span>
        )}
      </div>
    );
  },
);

Avatar.displayName = "Avatar";

export { Avatar, type AvatarProps };
