import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useEffect, useState } from "react";

interface SparklineData {
  value: number;
}

interface EnhancedKPICardProps {
  title: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon?: React.ReactNode;
  subtitle?: string;
  sparklineData?: SparklineData[];
  variant?: "default" | "gradient-primary" | "gradient-success" | "gradient-warning" | "gradient-danger";
  className?: string;
}

export function EnhancedKPICard({
  title,
  value,
  change,
  trend,
  icon,
  subtitle,
  sparklineData,
  variant = "default",
  className,
}: EnhancedKPICardProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const numericValue = typeof value === "string" ? parseFloat(value.replace(/[^0-9.-]/g, "")) : value;
  const isNumeric = !isNaN(numericValue);

  useEffect(() => {
    if (isNumeric) {
      let start = 0;
      const end = numericValue;
      const duration = 1000;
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

  const getGradientClass = () => {
    switch (variant) {
      case "gradient-primary":
        return "bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/20";
      case "gradient-success":
        return "bg-gradient-to-br from-green-500/10 via-green-500/5 to-transparent border-green-500/20";
      case "gradient-warning":
        return "bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border-amber-500/20";
      case "gradient-danger":
        return "bg-gradient-to-br from-red-500/10 via-red-500/5 to-transparent border-red-500/20";
      default:
        return "";
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-500" data-testid="icon-trend-up" />;
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-500" data-testid="icon-trend-down" />;
      case "neutral":
        return <Minus className="h-4 w-4 text-muted-foreground" data-testid="icon-trend-neutral" />;
      default:
        return null;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case "up":
        return "text-green-500";
      case "down":
        return "text-red-500";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <Card 
      className={cn(
        "overflow-hidden transition-all hover:shadow-lg animate-fade-in",
        getGradientClass(),
        className
      )}
      data-testid={`kpi-card-${title.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <div className="text-sm font-medium text-muted-foreground">{title}</div>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-3xl font-bold tracking-tight" data-testid={`value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
          {isNumeric ? (
            typeof value === "string" && value.includes("%") ? (
              `${displayValue.toFixed(1)}%`
            ) : (
              Math.round(displayValue).toLocaleString()
            )
          ) : (
            value
          )}
        </div>

        <div className="flex items-center justify-between">
          {change && (
            <div className="flex items-center gap-1">
              {getTrendIcon()}
              <span className={cn("text-sm font-medium", getTrendColor())} data-testid="text-change">
                {change}
              </span>
            </div>
          )}
          {subtitle && (
            <div className="text-xs text-muted-foreground" data-testid="text-subtitle">{subtitle}</div>
          )}
        </div>

        {sparklineData && sparklineData.length > 0 && (
          <div className="h-8 w-full" data-testid="sparkline-chart">
            <MiniSparkline data={sparklineData} trend={trend} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function MiniSparkline({ data, trend }: { data: SparklineData[]; trend?: "up" | "down" | "neutral" }) {
  const max = Math.max(...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value));
  const range = max - min || 1;

  const points = data
    .map((d, i) => {
      const x = (i / (data.length - 1)) * 100;
      const y = 100 - ((d.value - min) / range) * 100;
      return `${x},${y}`;
    })
    .join(" ");

  const lineColor = trend === "up" ? "#22c55e" : trend === "down" ? "#ef4444" : "#64748b";

  return (
    <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sparkline-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={lineColor} stopOpacity="0.3" />
          <stop offset="100%" stopColor={lineColor} stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <polyline
        points={`0,100 ${points} 100,100`}
        fill="url(#sparkline-gradient)"
        stroke="none"
      />
      <polyline
        points={points}
        fill="none"
        stroke={lineColor}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
