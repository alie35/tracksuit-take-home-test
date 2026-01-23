// deno-lint-ignore-file no-explicit-any
import { Database } from "@db/sqlite";
import * as oak from "@oak/oak";
import * as path from "@std/path";
import { Port } from "../lib/utils/index.ts";
import * as insightsTable from "./tables/insights.ts";
import listInsights from "./operations/list-insights.ts";
import lookupInsight from "./operations/lookup-insight.ts";
import deleteInsight from "./operations/delete-insight.ts";
import createInsight from "./operations/create-insight.ts";

console.log("Loading configuration");

const env = {
  port: Port.parse(Deno.env.get("SERVER_PORT")),
};

const dbFilePath = path.resolve("tmp", "db.sqlite3");

console.log(`Opening SQLite database at ${dbFilePath}`);

await Deno.mkdir(path.dirname(dbFilePath), { recursive: true });
const db = new Database(dbFilePath);

// Create tables
db.exec(insightsTable.createTable);

console.log("Initialising server");

const router = new oak.Router();

router.get("/_health", (ctx) => {
  ctx.response.body = "OK";
  ctx.response.status = 200;
});

router.get("/insights", (ctx) => {
  const result = listInsights({ db });
  ctx.response.body = result;
  ctx.response.status = 200;
});

router.get("/insights/:id", (ctx) => {
  const params = ctx.params as Record<string, any>;
  const result = lookupInsight({ db, id: params.id });
  ctx.response.body = result;
  ctx.response.status = 200;
});

router.get("/insights/create", async (ctx) => {
  const body = ctx.request.body;
  console.log(body);

  const { insight } = await body.json(); // Parse the JSON body

  if (!insight || typeof insight !== "object") {
    ctx.response.body = { error: "Invalid request body" };
    ctx.response.status = 400;
    return;
  }

  const result = createInsight({ db, insight });

  if (!result) {
    ctx.response.body = { error: "Insight could not be created" };
    ctx.response.status = 500;
    return;
  }

  ctx.response.body = result;
  ctx.response.status = 200;
});

router.get("/insights/delete", (ctx) => {
  const params = ctx.params as Record<string, any>;
  const result = deleteInsight({ db, id: params.id });
  ctx.response.body = result;
  ctx.response.status = 200;
});

const app = new oak.Application();

app.use(router.routes());
app.use(router.allowedMethods());

app.listen(env);
console.log(`Started server on port ${env.port}`);
