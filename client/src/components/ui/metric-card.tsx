import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface MetricCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  description?: string;
  trend?: {
    value: string;
    positive: boolean;
  };
  className?: string;
}

export function MetricCard({
  label,
  value,
  icon,
  description,
  trend,
  className,
}: MetricCardProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const numericValue = typeof value === "string" ? parseFloat(value.replace(/[^0-9.-]/g, "")) : value;
  const isNumeric = !isNaN(numericValue);

  useEffect(() => {
    if (isNumeric) {
      let start = 0;
      const end = numericValue;
      const duration = 800;
      const increment = end / (duration / 16);

      const timer = setInterval(() => {
        start += increment;
        if ((increment > 0 && start >= end) || (increment < 0 && start <= end)) {
          setDisplayValue(end);
          clearInterval(timer);
        } else {
          setDisplayValue(start);
        }
      }, 16);

      return () => clearInterval(timer);
    }
  }, [numericValue, isNumeric]);

  return (
    <Card className={cn("animate-fade-in", className)} data-testid={`metric-card-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium text-muted-foreground" data-testid="text-label">
              {label}
            </p>
            <p className="text-2xl font-bold tracking-tight" data-testid="text-value">
              {isNumeric ? (
                typeof value === "string" && value.includes("%") ? (
                  `${displayValue.toFixed(1)}%`
                ) : typeof value === "string" && value.includes("$") ? (
                  `$${Math.round(displayValue).toLocaleString()}`
                ) : (
                  Math.round(displayValue).toLocaleString()
                )
              ) : (
                value
              )}
            </p>
            {description && (
              <p className="text-xs text-muted-foreground" data-testid="text-description">
                {description}
              </p>
            )}
            {trend && (
              <div className={cn(
                "text-xs font-medium",
                trend.positive ? "text-green-500" : "text-red-500"
              )} data-testid="text-trend">
                {trend.value}
              </div>
            )}
          </div>
          {icon && (
            <div className="rounded-lg bg-primary/10 p-3 text-primary" data-testid="icon-container">
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
