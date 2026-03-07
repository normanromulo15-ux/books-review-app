import express from "express";
import axios from "axios";
import pg from "pg";

const app = express();
const port = 3000;
const API_URL = "https://covers.openlibrary.org/b";

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "books",
  password: "Neruda311209",
  port: 5432,
});

db.connect();

// Middlewares to be used in the app
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");

// Function to fetch book data
async function bookData() {
  const result = await db.query("SELECT * FROM books_list");
  const data = result.rows;

  return data;
}

// GET route to render the home page
app.get("/", async (req, res) => {
  try {
    const dbResult = await bookData();

    const fetchPromises = dbResult.map(async (book) => {
      const response = await axios.get(`${API_URL}/isbn/${book.isbn}-M.jpg`, {
        responseType: "arraybuffer",
      });
      const base64Image = Buffer.from(response.data).toString("base64");
      return `data:image/jpeg;base64,${base64Image}`;
    });

    const bookCovers = await Promise.all(fetchPromises);

    res.render("index", { books: dbResult, bookCovers: bookCovers });
  } catch (error) {
    res.status(500).send("An error occurred while fetching the book cover.");
    console.log(error.message);
  }
});

// POST route to add a review to an existing book
app.post("/add-review", async (req, res) => {
  const bookId = req.body.id;

  try {
    const result = await db.query("SELECT * FROM books_list WHERE id = $1", [
      bookId,
    ]);
    const isbn = result.rows[0].isbn;
    const bookTitle = result.rows[0].title;
    const bookCover = `${API_URL}/isbn/${isbn}-M.jpg`;

    res.render("write-review", { book_id: bookId, book_cover: bookCover, bookTitle: bookTitle });
  } catch (error) {
    res.status(500).send("An error occurred while adding the review.");
    console.log(error.stack);
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
