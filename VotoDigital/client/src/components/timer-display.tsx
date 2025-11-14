import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, Timer } from "lucide-react";

interface TimerDisplayProps {
  initialMinutes?: number;
  autoStart?: boolean;
  compact?: boolean;
}

export function TimerDisplay({ initialMinutes = 5, autoStart = false, compact = false }: TimerDisplayProps) {
  const [seconds, setSeconds] = useState(initialMinutes * 60);
  const [isRunning, setIsRunning] = useState(autoStart);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((prev) => prev - 1);
      }, 1000);
    } else if (seconds === 0) {
      setIsRunning(false);
    }
    return () => clearInterval(interval);
  }, [isRunning, seconds]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleReset = () => {
    setSeconds(initialMinutes * 60);
    setIsRunning(false);
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <Timer className="h-4 w-4 text-muted-foreground" />
        <span className="font-mono text-lg font-medium" data-testid="text-timer-display">
          {formatTime(seconds)}
        </span>
      </div>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
          <Timer className="h-5 w-5 text-muted-foreground" />
          <h3 className="text-lg font-medium">Cronômetro</h3>
        </div>
        <div
          className={`text-6xl font-mono font-medium ${seconds <= 60 ? "text-destructive" : ""}`}
          data-testid="text-timer-display"
        >
          {formatTime(seconds)}
        </div>
        <div className="flex gap-2">
          <Button
            variant={isRunning ? "secondary" : "default"}
            size="icon"
            onClick={() => setIsRunning(!isRunning)}
            disabled={seconds === 0}
            data-testid="button-timer-toggle"
          >
            {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleReset}
            data-testid="button-timer-reset"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
