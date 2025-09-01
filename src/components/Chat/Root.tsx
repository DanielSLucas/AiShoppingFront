import type { ReactNode } from "react";

export function ChatRoot({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center min-h-0 overflow-y-auto pt-16">
      {children}
    </main>
  );
}
