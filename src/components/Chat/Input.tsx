import { PaperPlaneRightIcon, StopCircleIcon } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";

interface Props {
  value: string;
  loading: boolean;
  placeholder?: string;
  disabled?: boolean;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onAbort?: () => void;
}

export function ChatInput({ value, loading, placeholder, disabled, onChange, onSubmit, onAbort }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = () => {
    if (ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = `${ref.current.scrollHeight}px`;
    }
  };

  useEffect(() => {
    if (!loading && !disabled) {
      ref.current?.focus()
    }
  }, [loading, disabled])

  useEffect(() => {
    adjustHeight();
  }, [value])

  return (
    <div className="w-3xl pb-5 bg-aishop-900">
      <form 
        className="relative flex items-end justify-between w-full bg-aishop-700 rounded-2xl border-1 border-transparent focus-within:border-aishop-400 transition-colors duration-200"
        onSubmit={onSubmit}
      >
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => {
            onChange(e);
            adjustHeight();
          }}
          placeholder={placeholder || ""}
          className='w-full p-5 overflow-hidden resize-none min-h-16 max-h-48 bg-transparent outline-none transition-opacity duration-200 disabled:opacity-50 disabled:pointer-events-none'
          disabled={loading || disabled}
          rows={1}
          onKeyDown={e => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              (e.target as HTMLTextAreaElement).form?.requestSubmit();
            }
          }}
        />
        {
          loading
          ? (
            <button 
              type="button"
              className="text-aishop-20 hover:text-aishop-50 rounded mr-2 mb-2 p-2 bg-aishop-600 hover:bg-aishop-500 transition-colors duration-200"
              onClick={onAbort}
            >
              <StopCircleIcon />
            </button>
          )
          : (
            <button 
              type="submit"
              className="text-aishop-20 hover:text-aishop-50 rounded mr-2 mb-2 p-2 bg-aishop-600 hover:bg-aishop-500 transition-colors duration-200 disabled:text-aishop-300 disabled:bg-aishop-600"
              disabled={disabled}
            >
              <PaperPlaneRightIcon />
            </button>
          )
        }
        
      </form>
    </div>
  );
}
