import { useMemo, useState } from "react";
import { BarChart2, Gamepad2, Globe, GraduationCap, MessageCircle } from "lucide-react";
import HeroInput from "./HeroInput";
import { Button } from "./ui/button";

const WORKFLOW_IDEAS = [
  {
    label: "Mario Game",
    prompt: "Build a 2D platformer game like Mario with levels and power-ups",
    icon: Gamepad2,
    color: "purple",
  },
  {
    label: "Personal Website",
    prompt: "Create a modern personal portfolio website with an about section, project gallery, and contact form",
    icon: Globe,
    color: "blue",
  },
  {
    label: "Business Dashboard",
    prompt:
      "Create a small business reporting dashboard with revenue charts, expense tracking, profit margins, top customers, and a recent transactions table",
    icon: BarChart2,
    color: "green",
  },
  {
    label: "Math Tutor",
    prompt: "Create a math tutor that helps me practice algebra with step-by-step hints",
    icon: GraduationCap,
    color: "amber",
  },
  {
    label: "Trivia",
    prompt: "Build a trivia game with an AI host that gives hints and roasts me when I get it wrong",
    icon: MessageCircle,
    color: "rose",
  },
];

const SIGNIN_BASE_URL = "https://app.zylis.ai/";

export default function HeroSection() {
  const [inputMessage, setInputMessage] = useState("");

  const redirectUrl = useMemo(() => {
    const trimmed = inputMessage.trim();
    if (!trimmed) return `${SIGNIN_BASE_URL}?signin=1`;
    const encoded = encodeURIComponent(trimmed);
    return `${SIGNIN_BASE_URL}?prompt=${encoded}&signin=1`;
  }, [inputMessage]);

  const handleSubmit = () => {
    const trimmed = inputMessage.trim();
    if (!trimmed) return;
    window.location.href = redirectUrl;
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-12 bg-gradient-landing">
      <div className="text-center mb-8">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gradient-hero">
          What will you build today?
        </h1>
      </div>

      <div className="w-full max-w-2xl mb-8">
        <HeroInput
          value={inputMessage}
          onChange={setInputMessage}
          onSubmit={handleSubmit}
          placeholder="Describe any app, website, or idea you want to build..."
        />
      </div>

      <div className="w-full max-w-2xl mb-12">
        <p className="text-sm text-gray-500 mb-4 text-center">Not sure where to start? Try one of these:</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
          {WORKFLOW_IDEAS.map((idea) => {
            const IconComponent = idea.icon;
            return (
              <Button
                key={idea.label}
                variant="outline"
                size="sm"
                className={`rounded-full bg-white hover:bg-gray-50 shadow-sm px-4 py-2 h-auto chip-border-${idea.color}`}
                onClick={() => setInputMessage(idea.prompt)}
              >
                <IconComponent className={`w-4 h-4 mr-2 chip-${idea.color}`} />
                {idea.label}
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
