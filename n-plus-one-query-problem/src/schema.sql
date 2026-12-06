CREATE TABLE books (
  id    INTEGER PRIMARY KEY,
  title TEXT NOT NULL
);
CREATE TABLE members (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL,
  email TEXT NOT NULL
);
CREATE TABLE loans (
  id          INTEGER PRIMARY KEY,
  book_id     INTEGER NOT NULL REFERENCES books (id),
  member_id   INTEGER NOT NULL REFERENCES members (id),
  due_on      DATE NOT NULL,
  returned_at DATE
);
CREATE INDEX loans_member_id ON loans (member_id);
