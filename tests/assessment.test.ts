import assert from "node:assert/strict";
import test from "node:test";
import { scoreAssessment, validateAssessmentAnswers } from "../lib/assessment/scoring";

test("assessment validates all four required maturity answers", () => {
  assert.equal(validateAssessmentAnswers({ maturity: 0, security: 2, data: 3, operations: 4 }), null);
  assert.equal(validateAssessmentAnswers({ maturity: 1, security: 2, data: 3, operations: 6 }), null);
  assert.deepEqual(
    validateAssessmentAnswers({ maturity: 1, security: 2, data: 3, operations: 4 }),
    { maturity: 1, security: 2, data: 3, operations: 4 },
  );
});

test("assessment produces bounded directional scores", () => {
  const low = scoreAssessment({ maturity: 1, security: 1, data: 1, operations: 1 });
  const high = scoreAssessment({ maturity: 5, security: 5, data: 5, operations: 5 });
  assert.equal(low.overall, 20);
  assert.equal(low.level, "Exploring");
  assert.equal(high.overall, 100);
  assert.equal(high.level, "Optimizing");
});
