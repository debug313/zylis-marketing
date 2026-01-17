type LogoSize = "sm" | "md" | "lg";

type LogoProps = {
  size?: LogoSize;
  showText?: boolean;
  className?: string;
};

export default function Logo({ size = "md", showText = true, className = "" }: LogoProps) {
  const sizes = {
    sm: { container: "h-7 w-7", icon: "h-4 w-4", text: "text-lg" },
    md: { container: "h-8 w-8", icon: "h-5 w-5", text: "text-xl" },
    lg: { container: "h-10 w-10", icon: "h-6 w-6", text: "text-2xl" },
  } as const;

  const { container, icon, text } = sizes[size];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`${container} bg-primary rounded-lg flex items-center justify-center`}>
        <svg
          className={icon}
          viewBox="0 0 24 24"
          fill="white"
          stroke="white"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          aria-hidden="true"
          style={{ transform: "scaleX(-1) rotate(25deg)" }}
        >
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      </div>
      {showText && (
        <span className={`${text} font-bold`}>
          <span className="text-foreground">Zylis</span>
          <span className="text-primary">.ai</span>
        </span>
      )}
    </div>
  );
}
