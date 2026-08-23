"use client";

import { Phone, Rocket, TrendingDown, TrendingUp, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useDashboardStats } from "@/hooks/use-customers";

interface StatDefinition {
  key: "totalCustomers" | "activeLeads" | "contactedThisWeek";
  trendKey: "totalCustomersTrend" | "activeLeadsTrend" | "contactedThisWeekTrend";
  label: string;
  icon: typeof Users;
  iconClass: string;
}

const STATS: StatDefinition[] = [
  { key: "totalCustomers", trendKey: "totalCustomersTrend", label: "Total Customers", icon: Users, iconClass: "bg-primary/15 text-primary" },
  { key: "activeLeads", trendKey: "activeLeadsTrend", label: "Active Leads", icon: Rocket, iconClass: "bg-warning/15 text-warning" },
  { key: "contactedThisWeek", trendKey: "contactedThisWeekTrend", label: "Contacted This Week", icon: Phone, iconClass: "bg-success/15 text-success" },
];

export function OverviewCards() {
  const { data: stats, isLoading } = useDashboardStats();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {STATS.map((stat) => {
        const value = stats?.[stat.key];
        const trend = stats?.[stat.trendKey];
        const isPositive = (trend ?? 0) >= 0;

        return (
          <Card key={stat.key} className="overflow-hidden">
            <CardContent className="flex items-start justify-between p-5">
              <div className="space-y-1.5">
                <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", stat.iconClass)}>
                  <stat.icon className="h-4.5 w-4.5" />
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-24" />
                ) : (
                  <p className="text-2xl font-semibold tabular-nums tracking-tight">
                    {value?.toLocaleString()}
                  </p>
                )}
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
              {!isLoading && trend !== undefined && (
                <span
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                    isPositive ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"
                  )}
                >
                  {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {Math.abs(trend).toFixed(1)}%
                </span>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
