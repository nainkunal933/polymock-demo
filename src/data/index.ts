// Replay data captured from a real Polymock run on examples/blog
// (create_file_inventory → generate_csv_files(50) → create_population_sql).
import raw from "./replay.json";

export type TableName = "User" | "Post" | "Comment" | "Interaction";

export interface CsvData {
  header: string[];
  types: string[];
  rows: string[][];
  count: number;
}

export interface Replay {
  inventory: { path: string; eligible: boolean }[];
  csv: Record<TableName, CsvData>;
  sqlSnippet: string;
  sqlFiles: string[];
  sqlLines: Record<string, number>;
}

export const replay = raw as unknown as Replay;

/** Population order respects foreign keys: parents first. */
export const TABLES: TableName[] = ["User", "Post", "Comment", "Interaction"];

export const RECORD_COUNT = 50;

/** Columns + foreign keys from examples/blog/data/tables. */
export const SCHEMA: Record<TableName, { cols: { name: string; type: string; pk?: boolean; fk?: TableName }[] }> = {
  User: {
    cols: [
      { name: "UserID", type: "INT", pk: true },
      { name: "Username", type: "NVARCHAR(50)" },
      { name: "Email", type: "NVARCHAR(255)" },
      { name: "Password", type: "NVARCHAR(255)" },
      { name: "Bio", type: "NVARCHAR(MAX)" },
      { name: "ProfilePicture", type: "NVARCHAR(255)" },
    ],
  },
  Post: {
    cols: [
      { name: "PostID", type: "INT", pk: true },
      { name: "Title", type: "NVARCHAR(255)" },
      { name: "Content", type: "NVARCHAR(MAX)" },
      { name: "Category", type: "NVARCHAR(100)" },
      { name: "PublicationDate", type: "DATETIME2(7)" },
      { name: "Tags", type: "NVARCHAR(255)" },
    ],
  },
  Comment: {
    cols: [
      { name: "CommentID", type: "INT", pk: true },
      { name: "PostID", type: "INT", fk: "Post" },
      { name: "UserID", type: "INT", fk: "User" },
      { name: "Content", type: "NVARCHAR(MAX)" },
      { name: "Timestamp", type: "DATETIME2(7)" },
    ],
  },
  Interaction: {
    cols: [
      { name: "InteractionID", type: "INT", pk: true },
      { name: "UserID", type: "INT", fk: "User" },
      { name: "PostID", type: "INT", fk: "Post" },
      { name: "Type", type: "NVARCHAR(50)" },
      { name: "Timestamp", type: "DATETIME2(7)" },
    ],
  },
};
