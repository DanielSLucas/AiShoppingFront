import clsx from "clsx";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

interface Props {
  children: ReactNode;
}

export function ChatMessagesContainer({ children }: Props) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger the animation after component mounts
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 50);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div 
      className={clsx(
        'w-full px-4 flex flex-col items-center gap-4 text-justify transition-all duration-700 ease-out overflow-hidden h-0 opacity-0 mx-auto',
        {  
          'flex-1 opacity-100 animate-expand-container min-h-0 overflow-y-auto': isVisible
        }
      )}
    >
      {children}
    </div>
  );
}
