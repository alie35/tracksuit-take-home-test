import type { Database } from "@db/sqlite";

export const createTable = `
  CREATE TABLE IF NOT EXISTS insights (
    id INTEGER PRIMARY KEY ASC NOT NULL,
    brand INTEGER NOT NULL,
    createdAt TEXT NOT NULL,
    text TEXT NOT NULL
  )
`;

export type Row = {
  id: number;
  brand: number;
  createdAt: string;
  text: string;
};

export type Insert = {
  brand: number;
  createdAt: string;
  text: string;
};

export const insertInsight = (db: Database, insight: Insert): number => {
  const stmt = db.prepare(`
    INSERT INTO insights (brand, createdAt, text) 
    VALUES (?, ?, ?)
  `);

  stmt.run(insight.brand, insight.createdAt, insight.text);

  const [result] = db.sql<{ id: number }>`SELECT last_insert_rowid() as id`;
  return result.id;
};
