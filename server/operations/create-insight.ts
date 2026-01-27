import type { Insight } from "$models/insight.ts";
import type { HasDBClient } from "../shared.ts";
import * as insightsTable from "$tables/insights.ts";
import { InsightRequest } from "$models/insight-request.ts";
import type { Result } from "../shared/result.ts";

type Input = HasDBClient & {
  insight: InsightRequest;
};

export default (input: Input): Result<Insight> => {
  const validated = InsightRequest.safeParse(input.insight);
  if (!validated.success) {
    return {
      ok: false,
      kind: "validation",
      fieldErrors: validated.error.flatten().fieldErrors,
    };
  }

  const insertData = {
    ...validated.data,
    createdAt: new Date().toISOString(),
  };

  // Use the provided insertStatement
  const newId = insightsTable.insertInsight(input.db, insertData);

  // Get the last inserted row
  const [row] = input.db.sql<insightsTable.Row>`
      SELECT * FROM insights WHERE id = ${newId}
    `;

  if (row) {
    const result = { ...row, createdAt: new Date(row.createdAt) };
    return { ok: true, data: result };
  }

  return { ok: false, kind: "database", message: "Failed to create insight" };
};
