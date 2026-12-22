import { Field, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ComponentPropsWithoutRef } from 'react';
import { FieldError as EmailFieldError } from 'react-hook-form';

type EmailFieldProp = Omit<ComponentPropsWithoutRef<'input'>, 'type'> & {
  errors?: EmailFieldError;
};

export function EmailField({
  id = 'email',
  name = 'email',
  placeholder = 'maya@linguistix.app',
  errors,
  ...props
}: EmailFieldProp) {
  return (
    <Field className="flex flex-col gap-1">
      <Label htmlFor={id} className="text-label-lg">
        Email
      </Label>
      <Input
        {...props}
        id={id}
        type="email"
        name={name}
        autoComplete="email"
        placeholder={placeholder}
        className="h-11 px-4 text-body-md md:text-body-md"
      />
      <FieldError errors={[errors]} />
    </Field>
  );
}
