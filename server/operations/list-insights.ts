import type { Insight } from "$models/insight.ts";
import type { HasDBClient } from "../shared.ts";
import type * as insightsTable from "$tables/insights.ts";

type Input = HasDBClient;

export default (input: Input): Insight[] => {
  const tables = input.db.prepare(
    "SELECT name FROM sqlite_master WHERE type='table'",
  );
  console.log("Tables:", [...tables]);

  console.log("Listing insights");

  const rows = input.db.sql<insightsTable.Row>`SELECT * FROM insights`;

  const result: Insight[] = rows.map((row) => ({
    ...row,
    createdAt: new Date(row.createdAt),
  }));

  console.log("Retrieved insights successfully: ", result);
  return result;
};
