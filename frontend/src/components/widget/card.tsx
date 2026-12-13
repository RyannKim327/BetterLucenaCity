import type { ReactNode } from "react";

export default function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-[#46a7dd]/50 border border-primary border-solid rounded-lg p-3 ${className}`}
    >
      {children}
    </div>
  );
}
