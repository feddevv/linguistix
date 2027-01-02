import { DoorOpen, Video } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { room } from '../content';
import { StatusBadge } from './status-badge';

interface RoomPreviewProps {
  readonly preview: typeof room;
}

export function RoomPreview({ preview }: RoomPreviewProps) {
  return (
    <Card className="mx-auto mt-12 max-w-4xl gap-0 rounded-2xl border py-0 shadow-sm ring-0 [--card-spacing:--spacing(6)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b bg-muted p-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="flex items-center gap-2 font-heading text-title-md">
            <DoorOpen aria-hidden className="size-4 text-primary" />
            {preview.name}
          </h2>
          <StatusBadge>{preview.owner}</StatusBadge>
        </div>
        <span className="text-body-sm text-muted-foreground">{preview.student}</span>
      </div>

      <CardContent className="grid gap-6 p-4 sm:p-6 md:grid-cols-12">
        <Card className="justify-between gap-6 border bg-muted p-4 ring-0 sm:p-6 md:col-span-5">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-label-md text-primary">
                <span className="size-2 rounded-full bg-primary" />
                {preview.upcoming}
              </span>
              <span className="text-label-sm text-muted-foreground tabular-nums">
                {preview.duration}
              </span>
            </div>
            <h3 className="font-heading text-title-lg">{preview.topic}</h3>
            <p className="text-label-md text-muted-foreground tabular-nums">{preview.time}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
            <span className="text-body-sm text-muted-foreground">{preview.availability}</span>
            <Button disabled className="h-9 gap-2 px-4 text-label-lg disabled:opacity-100">
              <Video aria-hidden className="size-4" />
              {preview.join}
            </Button>
          </div>
        </Card>

        <div className="space-y-4 md:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-title-md">{preview.heading}</h3>
            <span className="shrink-0 text-label-sm text-muted-foreground">{preview.count}</span>
          </div>
          <ul className="divide-y rounded-xl border">
            {preview.lessons.map((lesson) => (
              <li
                key={lesson.title}
                className="flex flex-wrap items-center justify-between gap-2 p-4"
              >
                <div className="space-y-1">
                  <p className="text-title-md">{lesson.title}</p>
                  <p className="text-body-sm text-muted-foreground tabular-nums">
                    {lesson.details}
                  </p>
                </div>
                <StatusBadge tone={lesson.tone}>{lesson.status}</StatusBadge>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
