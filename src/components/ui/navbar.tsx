import Link from "next/link";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

interface NavLink {
  label: string;
  href: string;
}

interface NavbarProps extends ComponentProps<"nav"> {
  title?: string;
  links?: NavLink[];
}

function Navbar({
  title = "devroast",
  links,
  className = "",
  children,
  ref,
  ...props
}: NavbarProps) {
  return (
    <nav
      ref={ref}
      className={twMerge(
        "flex items-center h-14 px-6 bg-background border-b border-border",
        className,
      )}
      {...props}
    >
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2">
        <span className="font-mono font-bold text-xl text-accent-green leading-none">
          {">"}
        </span>
        <span className="font-mono font-medium text-lg text-foreground leading-none">
          {title}
        </span>
      </Link>

      {/* Spacer */}
      <span className="flex-1" />

      {/* Nav links */}
      {links && links.length > 0 && (
        <div className="flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-mono text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}

      {/* Slot for custom right-side content */}
      {children}
    </nav>
  );
}

export { Navbar, type NavbarProps, type NavLink };
