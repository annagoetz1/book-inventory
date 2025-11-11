const pool = require("./pool");

// Categories
async function listCategories() {
  const { rows } = await pool.query("SELECT id, name FROM categories ORDER BY name ASC");
  return rows;
}
async function getCategory(id) {
  const { rows } = await pool.query("SELECT id, name FROM categories WHERE id=$1", [id]);
  return rows[0] || null;
}
async function createCategory(name) {
  await pool.query("INSERT INTO categories(name) VALUES($1)", [name]);
}
async function updateCategory(id, name) {
  await pool.query("UPDATE categories SET name=$1 WHERE id=$2", [name, id]);
}
async function deleteCategory(id) {
  await pool.query("DELETE FROM categories WHERE id=$1", [id]); // RESTRICT will block if books exist
}

// Books
async function listBooks({ q } = {}) {
  if (q && q.trim()) {
    const { rows } = await pool.query(
      `SELECT b.*, c.name AS category_name
       FROM books b JOIN categories c ON c.id=b.category_id
       WHERE b.title ILIKE $1
       ORDER BY b.created_at DESC`,
      [`%${q}%`]
    );
    return rows;
  }
  const { rows } = await pool.query(
    `SELECT b.*, c.name AS category_name
     FROM books b JOIN categories c ON c.id=b.category_id
     ORDER BY b.created_at DESC`
  );
  return rows;
}
async function listBooksByCategory(categoryId) {
  const { rows } = await pool.query(
    "SELECT id, title, author, quantity, price_cents FROM books WHERE category_id=$1 ORDER BY title ASC",
    [categoryId]
  );
  return rows;
}
async function getBook(id) {
  const { rows } = await pool.query(
    `SELECT b.*, c.name AS category_name
     FROM books b JOIN categories c ON c.id=b.category_id
     WHERE b.id=$1`,
    [id]
  );
  return rows[0] || null;
}
async function createBook(payload) {
  const { title, author, isbn, quantity, price_cents, category_id } = payload;
  await pool.query(
    `INSERT INTO books (title, author, isbn, quantity, price_cents, category_id)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [title, author || null, isbn || null, Number(quantity), Number(price_cents), Number(category_id)]
  );
}
async function updateBook(id, payload) {
  const { title, author, isbn, quantity, price_cents, category_id } = payload;
  await pool.query(
    `UPDATE books SET title=$1, author=$2, isbn=$3, quantity=$4, price_cents=$5, category_id=$6 WHERE id=$7`,
    [title, author || null, isbn || null, Number(quantity), Number(price_cents), Number(category_id), id]
  );
}
async function deleteBook(id) {
  await pool.query("DELETE FROM books WHERE id=$1", [id]);
}
async function deleteAll() {
  await pool.query("DELETE FROM books");
  await pool.query("DELETE FROM categories");
}

module.exports = {
  listCategories, getCategory, createCategory, updateCategory, deleteCategory,
  listBooks, listBooksByCategory, getBook, createBook, updateBook, deleteBook,
  deleteAll,
};
