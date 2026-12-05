// Step 8: a plain CRUD read, with and without a repository.
// Run: npm run repo:crud
import express from "express";
import type { DatabaseSync } from "node:sqlite";
import { type Book, openLibrary } from "./db.ts";
import { show } from "./http.ts";

const db = openLibrary();

// With a repository: an interface, an implementation, and a route.
interface BookRepository {
  findById(id: number): Book | undefined;
}

const sqliteBooks = (db: DatabaseSync): BookRepository => ({
  findById: (id) =>
    db.prepare("SELECT id, title FROM books WHERE id = ?")
      .get(id) as Book | undefined,
});

const books = sqliteBooks(db);
const withRepo = express();
withRepo.get("/books/:id", (req, res) => {
  const book = books.findById(Number(req.params.id));
  book ? res.json(book) : res.sendStatus(404);
});

// Without: the same query, in the route.
const direct = express();
direct.get("/books/:id", (req, res) => {
  const book = db.prepare("SELECT id, title FROM books WHERE id = ?")
    .get(Number(req.params.id));
  book ? res.json(book) : res.sendStatus(404);
});

await show(withRepo, "GET", "/books/3", undefined, "with     ");
await show(direct, "GET", "/books/3", undefined, "without  ");
