import { BellRing, CalendarClock, FolderOpen, ListChecks, type LucideIcon } from 'lucide-react';

import { Card } from '@/components/ui/card';
import type { features } from '../content';
import { StatusBadge } from './status-badge';

interface FeatureHeadingProps {
  readonly icon: LucideIcon;
  readonly feature: { readonly title: string; readonly description: string };
}

function FeatureHeading({ icon: Icon, feature }: FeatureHeadingProps) {
  return (
    <div className="space-y-1">
      <h3 className="flex items-center gap-2 font-heading text-title-lg">
        <Icon aria-hidden className="size-5 shrink-0 text-primary" />
        {feature.title}
      </h3>
      <p className="text-body-md text-pretty text-muted-foreground">{feature.description}</p>
    </div>
  );
}

interface FeaturesProps {
  readonly content: typeof features;
}

export function Features({ content }: FeaturesProps) {
  const { rooms, scheduling, feed } = content;
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-16 border-t px-6 py-16">
      <div className="mb-8 max-w-2xl space-y-2">
        <h2 className="font-heading text-headline-lg-mobile text-balance md:text-headline-lg">
          {content.heading}
        </h2>
        <p className="text-body-md text-pretty text-muted-foreground">{content.introduction}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <Card className="justify-between gap-6 border p-4 ring-0 sm:p-6 md:col-span-7">
          <FeatureHeading icon={FolderOpen} feature={rooms} />
          <div className="space-y-2 rounded-lg border bg-muted p-4 text-body-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {rooms.teacher}
              <StatusBadge>{rooms.owner}</StatusBadge>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
              {rooms.student}
              <StatusBadge tone="outline">{rooms.member}</StatusBadge>
            </div>
          </div>
        </Card>

        <Card className="justify-between gap-6 border bg-muted p-4 ring-0 sm:p-6 md:col-span-5">
          <FeatureHeading icon={CalendarClock} feature={scheduling} />
          <div className="flex items-center justify-between gap-2 rounded-lg border bg-card p-4">
            <div className="space-y-1">
              <p className="text-label-md text-primary">{scheduling.reminder}</p>
              <p className="text-body-sm tabular-nums">{scheduling.start}</p>
            </div>
            <BellRing aria-hidden className="size-5 text-primary" />
          </div>
        </Card>

        <Card className="grid items-center gap-6 border p-4 ring-0 sm:p-6 md:col-span-12 md:grid-cols-2">
          <FeatureHeading icon={ListChecks} feature={feed} />
          <ul className="divide-y rounded-lg border bg-muted">
            {feed.assignments.map((task) => (
              <li
                key={task.title}
                className="flex flex-wrap items-center justify-between gap-2 p-4 text-body-sm"
              >
                {task.title}
                <StatusBadge tone={task.tone}>{task.status}</StatusBadge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}
