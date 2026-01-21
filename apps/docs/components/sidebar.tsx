"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { navigation, type NavItem } from "@/lib/navigation";

function NavLink({ item, depth = 0 }: { item: NavItem; depth?: number }) {
  const pathname = usePathname();
  const isActive = pathname === item.href;
  const hasChildren = item.items && item.items.length > 0;

  return (
    <div>
      <Link
        href={item.href}
        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors"
        style={{
          marginLeft: depth > 0 ? '1rem' : 0,
          backgroundColor: isActive ? 'var(--color-accent)' : 'transparent',
          color: isActive ? 'var(--color-accent-foreground)' : 'var(--color-muted-foreground)',
          fontWeight: isActive ? 500 : 400,
        }}
      >
        {hasChildren && (
          <ChevronRight className="h-4 w-4" />
        )}
        {item.title}
      </Link>
      {hasChildren && (
        <div className="mt-1">
          {item.items!.map((child) => (
            <NavLink key={child.href} item={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  return (
    <aside
      className="hidden w-64 shrink-0 border-r md:block"
      style={{ borderColor: 'var(--color-border)' }}
    >
      <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto py-6 px-4">
        <nav className="space-y-1">
          {navigation.map((section) => (
            <div key={section.href} className="mb-4">
              <h4 className="mb-2 px-3 text-sm font-semibold">
                {section.title}
              </h4>
              {section.items?.map((item) => (
                <NavLink key={item.href} item={item} />
              ))}
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
