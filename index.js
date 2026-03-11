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

// Function to fetch book data by category
async function bookData(sortColumn) {
  const columns = ["title", "rating", "published_year"];

  let category = "id";
  let order = "ASC";

  if (columns.includes(sortColumn)) {
    category = sortColumn;
  }

  if (category === "rating" || category === "published_year") {
    order = "DESC";
  }

  const result = await db.query(
    `SELECT * FROM books_list ORDER BY ${category} ${order}`,
  );

  return result.rows;
}

// GET route to render the home page
app.get("/", async (req, res) => {
  const sort = req.query.sort || "id";

  try {
    const dbResult = await bookData(sort);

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
    const bookData = result.rows[0];
    const isbn = bookData.isbn;
    const bookCover = `${API_URL}/isbn/${isbn}-M.jpg`;

    res.render("write-review", {
      book_id: bookId,
      book_cover: bookCover,
      book_title: bookData.title,
      book_review: null,
      book_rating: null
    });
  } catch (error) {
    res.status(500).send("An error occurred while adding the review.");
    console.log(error.stack);
  }
});

// POST route to receive the user's review of a book
app.post("/submit-review", async (req, res) => {
  const bookId = req.body.id;
  const bookRating = req.body["book-rating"];
  const bookReview = req.body.reviewContent;

  try {
    await db.query(
      "UPDATE books_list SET review = $1, rating = $2 WHERE id = $3",
      [bookReview, bookRating, bookId],
    );
    res.redirect("/");
  } catch (error) {
    res.status(500).send("An error occurred while adding the review.");
    console.log(error.stack);
  }
});

// POST route to edit the user's existing book review
app.post("/edit-review", async (req, res) => {
  const bookId = req.body.id;

  try {
    const result = await db.query("SELECT * FROM books_list WHERE id = $1", [
      bookId,
    ]);
    const bookData = result.rows[0];
    const isbn = result.rows[0].isbn;
    const bookCover = `${API_URL}/isbn/${isbn}-M.jpg`;
    const bookReview = bookData.review;

    res.render("write-review", {
      book_rating: bookData.rating,
      book_title: bookData.title,
      book_cover: bookCover,
      book_review: bookReview,
      book_id: bookData.id,
    });
  } catch (error) {
    res.status(500).send("An error occurred while editing the review.");
    console.log(error.stack);
  }
});

// POST route to delete the review of a specified book
app.post("/delete-review", async (req, res) => {
  const bookId = req.body.id;

  try {
    await db.query("UPDATE books_list SET review = NULL WHERE id = $1", [
      bookId,
    ]);
    res.redirect("/");
  } catch (error) {
    res.status(500).send("An error occured while deleting the review.");
    console.log(error.stack);
  }
});

// Starting the server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
