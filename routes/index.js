const express = require("express");
const router = express.Router();
const cat = require("../controllers/categoryController");
const book = require("../controllers/bookController");

router.get("/", cat.home);

// Categories
router.get("/categories/new", cat.categoryNewGet);
router.post("/categories/new", cat.categoryNewPost);
router.get("/categories/:id", cat.categoryView);
router.get("/categories/:id/edit", cat.categoryEditGet);
router.post("/categories/:id/edit", cat.categoryEditPost);
router.post("/categories/:id/delete", cat.categoryDeletePost);

// Books
router.get("/books/new", book.bookNewGet);
router.post("/books/new", book.bookNewPost);
router.get("/books/:id", book.bookView);
router.get("/books/:id/edit", book.bookEditGet);
router.post("/books/:id/edit", book.bookEditPost);
router.post("/books/:id/delete", book.bookDeletePost);

// Dev helper: delete all data
router.get("/delete", async (req, res) => {
  await require("../db/queries").deleteAll();
  res.redirect("/");
});

module.exports = router;
