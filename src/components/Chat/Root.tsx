import type { ReactNode } from "react";

export function ChatRoot({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col justify-center pt-16">
      {children}
    </main>
  );
}
