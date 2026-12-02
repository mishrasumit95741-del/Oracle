import styles from "./WorkflowStepper.module.css";

export interface WorkflowStep {
  key: string;
  label: string;
}

interface WorkflowStepperProps {
  steps: WorkflowStep[];
  currentKey: string;
}

export function WorkflowStepper({ steps, currentKey }: WorkflowStepperProps) {
  const currentIndex = steps.findIndex((step) => step.key === currentKey);
  return (
    <ol className={styles.stepper}>
      {steps.map((step, index) => {
        const state =
          index < currentIndex ? "done" : index === currentIndex ? "active" : "todo";
        return (
          <li key={step.key} className={styles[state]} aria-current={state === "active"}>
            <span className={styles.index}>{index + 1}</span>
            <span className={styles.label}>{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}