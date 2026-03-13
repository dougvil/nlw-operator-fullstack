import { type HTMLAttributes, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

interface NavLink {
  label: string;
  href: string;
}

interface NavbarProps extends HTMLAttributes<HTMLElement> {
  title?: string;
  links?: NavLink[];
}

const Navbar = forwardRef<HTMLElement, NavbarProps>(
  ({ title = "devroast", links, className = "", children, ...props }, ref) => (
    <nav
      ref={ref}
      className={twMerge(
        "flex items-center h-14 px-6 bg-background border-b border-border",
        className,
      )}
      {...props}
    >
      {/* Logo */}
      <div className="flex items-center gap-2">
        <span className="font-mono font-bold text-xl text-accent-green leading-none">
          {">"}
        </span>
        <span className="font-mono font-medium text-lg text-foreground leading-none">
          {title}
        </span>
      </div>

      {/* Spacer */}
      <span className="flex-1" />

      {/* Nav links */}
      {links && links.length > 0 && (
        <div className="flex items-center gap-6">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}

      {/* Slot for custom right-side content */}
      {children}
    </nav>
  ),
);

Navbar.displayName = "Navbar";

export { Navbar, type NavbarProps, type NavLink };
