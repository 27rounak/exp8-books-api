const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON request bodies
app.use(express.json());

// In-memory book collection (resets when the server restarts)
let books = [
  { id: 1, title: "The Pragmatic Programmer", author: "Andrew Hunt", year: 1999 },
  { id: 2, title: "Clean Code", author: "Robert C. Martin", year: 2008 },
];
let nextId = 3;

// Check the fields of a book. Returns an error message or null.
function validateBook(data, requireAll) {
  const { title, author, year } = data;
  if (requireAll && (!title || !author)) {
    return "title and author are required";
  }
  if (title !== undefined && (typeof title !== "string" || !title.trim())) {
    return "title must be a non-empty string";
  }
  if (author !== undefined && (typeof author !== "string" || !author.trim())) {
    return "author must be a non-empty string";
  }
  if (year !== undefined && !Number.isInteger(year)) {
    return "year must be an integer";
  }
  return null;
}

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Book Collection API",
    endpoints: [
      "GET    /api/books",
      "GET    /api/books/:id",
      "POST   /api/books",
      "PUT    /api/books/:id",
      "DELETE /api/books/:id",
    ],
  });
});

// READ all books
app.get("/api/books", (req, res) => {
  res.json(books);
});

// READ one book
app.get("/api/books/:id", (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});

// CREATE a book
app.post("/api/books", (req, res) => {
  const error = validateBook(req.body || {}, true);
  if (error) return res.status(400).json({ error });

  const book = {
    id: nextId++,
    title: req.body.title.trim(),
    author: req.body.author.trim(),
    year: req.body.year,
  };
  books.push(book);
  res.status(201).json(book);
});

// UPDATE a book
app.put("/api/books/:id", (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: "Book not found" });

  const error = validateBook(req.body || {}, false);
  if (error) return res.status(400).json({ error });

  const { title, author, year } = req.body;
  if (title !== undefined) book.title = title.trim();
  if (author !== undefined) book.author = author.trim();
  if (year !== undefined) book.year = year;
  res.json(book);
});

// DELETE a book
app.delete("/api/books/:id", (req, res) => {
  const index = books.findIndex((b) => b.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Book not found" });

  const [removed] = books.splice(index, 1);
  res.json({ message: "Book deleted", book: removed });
});

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler (for example, invalid JSON in the request body)
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ error: err.message });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Book API running on http://localhost:${PORT}`);
  });
}

module.exports = app;