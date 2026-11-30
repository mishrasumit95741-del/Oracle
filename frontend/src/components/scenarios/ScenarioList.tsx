import { Button } from "../ui/Button";
import { EmptyState } from "../feedback/EmptyState";
import ui from "../ui/ui.module.css";
import { formatDateTime } from "../../lib/dates";
import type { ScenarioListItem } from "../../types/scenario";

interface ScenarioListProps {
  items: ScenarioListItem[];
  onSelect: (scenario: ScenarioListItem) => void;
  onDelete: (scenario: ScenarioListItem) => void;
}

export function ScenarioList({ items, onSelect, onDelete }: ScenarioListProps) {
  if (items.length === 0) {
    return <EmptyState message="No scenarios yet. Create one above." />;
  }
  return (
    <table className={ui.table}>
      <thead>
        <tr>
          <th>Name</th>
          <th>Run</th>
          <th>Created</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {items.map((scenario) => (
          <tr key={scenario.id}>
            <td>{scenario.name}</td>
            <td className={ui.muted}>{scenario.run_id.slice(0, 8)}</td>
            <td className={ui.muted}>{formatDateTime(scenario.created_at)}</td>
            <td>
              <div style={{ display: "flex", gap: 8 }}>
                <Button variant="secondary" onClick={() => onSelect(scenario)}>
                  Compare
                </Button>
                <Button variant="danger" onClick={() => onDelete(scenario)}>
                  Delete
                </Button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}