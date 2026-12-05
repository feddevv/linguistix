'use client';

import { ComponentPropsWithoutRef, useState } from 'react';
import { GraduationCap, User } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { type Role } from '@repo/shared';
import { FieldError as RoleSelectErro } from 'react-hook-form';
import { FieldError } from '@/components/ui/field';

const itemClassName =
  'h-10 flex-1 gap-2 border border-border bg-card px-4 text-label-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[state=on]:border-primary data-[state=on]:bg-secondary data-[state=on]:text-secondary-foreground data-[state=on]:hover:bg-secondary cursor-pointer';

type RoleSelectProps = ComponentPropsWithoutRef<'input'> & { errors?: RoleSelectErro };

export function RoleSelect({ name = 'role', errors, ...props }: RoleSelectProps) {
  const [role, setRole] = useState<Role>('teacher');

  return (
    <div className="flex flex-col gap-1">
      <span id="role-label" className="text-label-lg">
        I am joining as
      </span>
      <ToggleGroup
        type="single"
        value={role}
        onValueChange={(value) => value && setRole(value as Role)}
        aria-labelledby="role-label"
        className="grid w-full sm:grid-cols-2"
      >
        <ToggleGroupItem value="teacher" className={itemClassName}>
          <GraduationCap aria-hidden /> Teacher
        </ToggleGroupItem>
        <ToggleGroupItem value="student" className={itemClassName}>
          <User aria-hidden /> Student
        </ToggleGroupItem>
      </ToggleGroup>
      <input type="hidden" {...props} name={name} value={role} />
      <FieldError errors={[errors]} />
    </div>
  );
}
