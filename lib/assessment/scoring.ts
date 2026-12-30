export type AssessmentAnswers = {
  maturity: number;
  security: number;
  data: number;
  operations: number;
};

export type AssessmentScore = {
  overall: number;
  maturity: number;
  security: number;
  data: number;
  operations: number;
  level: "Exploring" | "Building" | "Ready" | "Optimizing";
};

export function validateAssessmentAnswers(value: unknown): AssessmentAnswers | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const keys = ["maturity", "security", "data", "operations"] as const;
  if (!keys.every((key) => typeof record[key] === "number" && Number.isInteger(record[key]) && (record[key] as number) >= 1 && (record[key] as number) <= 5)) {
    return null;
  }
  return {
    maturity: record.maturity as number,
    security: record.security as number,
    data: record.data as number,
    operations: record.operations as number,
  };
}

export function scoreAssessment(answers: AssessmentAnswers): AssessmentScore {
  const overall = Math.round((answers.maturity + answers.security + answers.data + answers.operations) * 5);
  const level = overall >= 85 ? "Optimizing" : overall >= 70 ? "Ready" : overall >= 50 ? "Building" : "Exploring";
  return {
    overall,
    maturity: answers.maturity * 20,
    security: answers.security * 20,
    data: answers.data * 20,
    operations: answers.operations * 20,
    level,
  };
}
