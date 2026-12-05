import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ComponentPropsWithoutRef } from 'react';

type EmailFieldProp = ComponentPropsWithoutRef<'input'>;

export function EmailField({ id = 'email', name = 'email', ...props }: EmailFieldProp) {
  return (
    <Field className="flex flex-col gap-1">
      <Label htmlFor="email" className="text-label-lg">
        Email
      </Label>
      <Input
        {...props}
        id={id}
        name={name}
        autoComplete="email"
        placeholder="maya@linguistix.app"
        className="h-11 px-4 text-body-md md:text-body-md"
      />
    </Field>
  );
}
