import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function EmailField() {
  return (
    <Field className="flex flex-col gap-1">
      <Label htmlFor="email" className="text-label-lg">
        Email
      </Label>
      <Input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        placeholder="maya@linguistix.app"
        className="h-11 px-4 text-body-md md:text-body-md"
      />
    </Field>
  );
}
