import { Card } from "../ui/Card";

interface CaveatsSectionProps {
  caveats: string[];
}

export function CaveatsSection({ caveats }: CaveatsSectionProps) {
  return (
    <Card title="Caveats">
      {caveats.length > 0 ? (
        <ul>
          {caveats.map((caveat) => (
            <li key={caveat}>{caveat}</li>
          ))}
        </ul>
      ) : (
        <p>No caveats recorded.</p>
      )}
    </Card>
  );
}