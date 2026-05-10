import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface InputWithLabelProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function InputWithLabel({ label, ...props }: InputWithLabelProps) {
  return (
    <div>
      <Label className="text-gray-300">{label}</Label>
      <Input
        {...props}
        className="w-full mt-2 bg-gray-700 border-gray-600 text-white rounded-md"
      />
    </div>
  );
}
