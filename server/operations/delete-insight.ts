import type { HasDBClient } from "../shared.ts";
import type * as insightsTable from "$tables/insights.ts";

type Input = HasDBClient & {
  id: number;
};

export type DeleteResult =
  | { status: "deleted" }
  | { status: "not_found" }
  | { status: "error"; message: string };

export default (input: Input): DeleteResult => {

  const [row] = input.db
    .sql<
    insightsTable.Row
  >`SELECT * FROM insights WHERE id = ${input.id} LIMIT 1`;

  if (row) {
    input.db.sql`DELETE FROM insights WHERE id = ${input.id}`;
    return { status: "deleted" };
  }

  return { status: "not_found" };
};
