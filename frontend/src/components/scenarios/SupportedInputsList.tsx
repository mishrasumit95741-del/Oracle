interface SupportedInputsListProps {
  inputs: string[];
}

export function SupportedInputsList({ inputs }: SupportedInputsListProps) {
  return (
    <ul style={{ margin: 0, paddingLeft: 18 }}>
      {inputs.map((input) => (
        <li key={input}>{input}</li>
      ))}
    </ul>
  );
}