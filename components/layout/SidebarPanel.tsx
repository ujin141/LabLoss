import { ReactNode } from 'react';
import Card from '@/components/ui/Card';

export default function SidebarPanel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Card className="bg-panel2">
      <h3 className="mb-3 font-display text-sm font-semibold tracking-wide text-text">{title}</h3>
      <div className="space-y-3 text-sm text-muted">{children}</div>
    </Card>
  );
}
