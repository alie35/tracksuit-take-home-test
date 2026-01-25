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
  ctx.response.headers.set("Content-Type", "text/plain");
  ctx.response.body = "OK";
  ctx.response.status = 200;
});

router.get("/insights", (ctx) => {
  ctx.response.headers.set("Content-Type", "application/json");
  const result = listInsights({ db });
  ctx.response.body = result;
  ctx.response.status = 200;
});

router.get("/insights/:id", (ctx) => {
  ctx.response.headers.set("Content-Type", "application/json");
  const params = ctx.params as Record<string, any>;
  const result = lookupInsight({ db, id: params.id });
  ctx.response.body = result;
  ctx.response.status = 200;
});

router.post("/insights/create", async (ctx) => {
  ctx.response.headers.set("Content-Type", "application/json");
  const body = ctx.request.body;
  const { brand, text } = await body.json(); // Parse the JSON body

  if (!brand || !text) {
    ctx.response.body = { error: "Invalid request body" };
    ctx.response.status = 400;
    return;
  }

  // Parse brand to number and create Insert object
  const insertData: insightsTable.Insert = {
    brand: parseInt(brand, 10),
    createdAt: new Date().toISOString(),
    text: text,
  };

  console.log(`Creating insight:`, insertData);
  const result = createInsight({ db, insight: insertData });

  if (!result) {
    ctx.response.body = { error: "Insight could not be created" };
    ctx.response.status = 500;
    return;
  }

  ctx.response.body = result;
  ctx.response.status = 200;
});

router.post("/insights/delete/:id", (ctx) => {
  ctx.response.headers.set("Content-Type", "application/json");
  const params = ctx.params as Record<string, any>;
  const result = deleteInsight({ db, id: params.id });
  ctx.response.body = result;
  ctx.response.status = 200;
});

const app = new oak.Application();

// CORS middleware
app.use(async (ctx, next) => {
  ctx.response.headers.set("Access-Control-Allow-Origin", "*");
  ctx.response.headers.set(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS",
  );
  ctx.response.headers.set("Access-Control-Allow-Headers", "Content-Type");
  await next();
});

app.use(router.routes());
app.use(router.allowedMethods());

app.listen(env);
console.log(`Started server on port ${env.port}`);
