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
    const result = await bookData();

    res.render("index", { books: result, API_URL: API_URL });
  } catch (error) {
    res.status(500).send("An error occurred while fetching the book cover.");
    console.log(error.stack);
  }
});

// POST route to add a review to an existing book


app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
