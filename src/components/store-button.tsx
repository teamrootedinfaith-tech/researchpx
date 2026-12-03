import Link from "next/link";
import type { ReactNode } from "react";

const styles = {
  primary: "bg-[#14342f] text-white",
  outline: "bg-white text-[#14342f] shadow-[inset_0_0_0_1.5px_#14342f]",
};

export function StoreButton({
  href,
  children,
  variant = "primary",
  className = "",
  type = "button",
  onClick,
  disabled,
}: {
  href?: string;
  children: ReactNode;
  variant?: "primary" | "outline";
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
}) {
  const classNames = `flex h-[52px] w-full items-center justify-center rounded-full px-6 text-base font-bold disabled:opacity-60 ${styles[variant]} ${className}`;
  if (href) return <Link href={href} className={classNames}>{children}</Link>;
  return (
    <button type={type} className={classNames} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
