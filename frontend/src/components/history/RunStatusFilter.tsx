import { SelectField } from "../ui/SelectField";

interface RunStatusFilterProps {
  value: string;
  onChange: (value: string) => void;
}

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "completed", label: "Completed" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

export function RunStatusFilter({ value, onChange }: RunStatusFilterProps) {
  return (
    <SelectField
      label="Status"
      name="run-status"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      options={STATUS_OPTIONS}
    />
  );
}