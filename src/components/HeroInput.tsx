import type React from "react";
import { useEffect, useRef } from "react";
import { Bot, Loader2, Send } from "lucide-react";
import { Button } from "./ui/button";

type HeroInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading?: boolean;
  placeholder?: string;
};

export default function HeroInput({
  value,
  onChange,
  onSubmit,
  isLoading = false,
  placeholder = "Describe what you want to build...",
}: HeroInputProps) {
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (inputRef.current && value) {
      inputRef.current.scrollTop = inputRef.current.scrollHeight;
    }
  }, [value]);

  const handleKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <label htmlFor="hero-input" className="sr-only">
        Describe your idea
      </label>
      <div className="relative bg-white rounded-2xl shadow-xl border border-gray-100 p-3 sm:p-4 flex items-start gap-3">
        <div className="flex-shrink-0 pt-1">
          <Bot className="h-6 w-6 text-primary" />
        </div>

        <textarea
          ref={inputRef}
          id="hero-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading}
          rows={4}
          className="flex-1 text-base sm:text-lg bg-transparent border-none outline-none placeholder:text-gray-400 disabled:opacity-50 resize-none min-h-[112px] max-h-[112px] overflow-y-auto leading-relaxed"
          autoComplete="off"
        />

        <Button
          type="submit"
          disabled={!value.trim() || isLoading}
          className="flex-shrink-0 self-center rounded-xl h-10 w-10 sm:h-12 sm:w-12 bg-primary hover:bg-primary/90 shadow-md"
          aria-label="Send"
        >
          {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
        </Button>
      </div>
    </form>
  );
}
