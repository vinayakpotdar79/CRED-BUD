import { profileSchema } from "../credit-health/credit-health.schema.js";
import { budgetSchema } from "../profile/profile.schema.js";

export const actionPlanSchema = profileSchema.extend({ budget: budgetSchema.shape.budget.optional() });
