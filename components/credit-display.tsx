"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins } from "lucide-react";

interface CreditDisplayProps {
  credits: number | null;
  email?: string;
}

export function CreditDisplay({ credits, email }: CreditDisplayProps) {
  if (credits === null || credits === undefined) {
    return null;
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Available Credits</CardTitle>
        <Coins className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{credits}</div>
        {email && (
          <p className="text-xs text-muted-foreground mt-1">{email}</p>
        )}
      </CardContent>
    </Card>
  );
}
