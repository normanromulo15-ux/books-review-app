import express from "express";
import axios from "axios";
import pg from "pg";

const app = express();
const port = 3000;
const size = "M";
const key = "isbn";

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "books",
  password: "Neruda311209",
  port: 5432,
});

db.connect();

// Function to fetch book data
async function bookData() {
  const result = await db.query("SELECT * FROM books_list");
  const data = result.rows;

  // Format the ISBNs by removing hyphens
  const formattedISBNs = data.map((row) => row.isbn.replaceAll("-", ""));

  // Extract the titles, authors, published year, and ratings
  const titles = data.map((row) => row.title);
  const authors = data.map((row) => row.author);
  const publishedYears = data.map((row) => row.published_year);
  const ratings = data.map((row) => row.rating);

  return [formattedISBNs, titles, authors, publishedYears, ratings];
}

const bookISBNs = (await bookData())[0];
const bookTitles = (await bookData())[1];
const bookAuthors = (await bookData())[2];
const bookPublishedYears = (await bookData())[3];
const bookRatings = (await bookData())[4];

// Middlewares to be used in the app
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");

// Route to render the home page
app.get("/", async (req, res) => {
  try {
    const i = Math.floor(Math.random() * bookISBNs.length);
    const randomBookISBN = await bookISBNs[i];
    const randomBookTitle = await bookTitles[i];
    const randomBookAuthor = await bookAuthors[i];
    const randomBookPublishedYear = await bookPublishedYears[i];
    const randomBookRating = await bookRatings[i];
    const API_URL = `https://covers.openlibrary.org/b/${key}/${randomBookISBN}-${size}.jpg?default=false`;

    res.render("index", { image_URL: API_URL,
      book_title: randomBookTitle,
      book_author: randomBookAuthor,
      published_year: randomBookPublishedYear,
      rating: randomBookRating
     });
  } catch (error) {
    res.status(500).send("An error occurred while fetching the book cover.");
    console.log(error.message);
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
