"use client";

import { useRouter } from "next/navigation";
import { LockKeyhole, Truck } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemeToggle } from "@/components/theme-toggle";
import { translations } from "@/lib/i18n";
import { useAppStore } from "@/store/use-app-store";
import { useState } from "react";
import type { UserRole } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const { agents, login } = useAppStore();
  const t = translations;
  const [role, setRole] = useState<UserRole>("admin");
  const [agentId, setAgentId] = useState(agents[0]?.id || "");

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <div className="absolute left-4 top-4 flex items-center gap-2">
        <ThemeToggle />
      </div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <Card>
          <CardHeader className="text-center">
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Truck className="h-6 w-6" />
            </span>
            <CardTitle>{t.login}</CardTitle>
            <CardDescription>{t.loginDescription}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">{t.adminRole}</SelectItem>
                <SelectItem value="agent">{t.agentRole}</SelectItem>
              </SelectContent>
            </Select>
            {role === "agent" && (
              <Select value={agentId} onValueChange={setAgentId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {agents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>
                      {agent.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button
              className="w-full"
              onClick={() => {
                login(role, agentId);
                router.push("/dashboard");
              }}
            >
              <LockKeyhole className="h-4 w-4" />
              {t.signIn}
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </main>
  );
}
