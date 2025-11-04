"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, Scissors, Calendar, UserCog, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/servicos", label: "Serviços", icon: Scissors },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/calendario", label: "Calendário", icon: Calendar },
  { href: "/costureiras", label: "Costureiras", icon: UserCog },
  { href: "/relatorios", label: "Relatórios", icon: BarChart3 },
];

export function NavTabs() {
  const pathname = usePathname();

  return (
    <nav className="border-b bg-background/80 supports-[backdrop-filter]:bg-background/60 backdrop-blur sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              pathname === tab.href || pathname.startsWith(`${tab.href}/`);

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap rounded-t-md relative",
                  isActive
                    ? "border-primary text-foreground bg-accent/50 font-semibold"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/50 hover:bg-accent/30"
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
