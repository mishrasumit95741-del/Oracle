import { TextField } from "../ui/TextField";

interface RunSearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function RunSearchBar({ value, onChange }: RunSearchBarProps) {
  return (
    <TextField
      label="Search runs"
      name="run-search"
      placeholder="Filter by model or status"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}