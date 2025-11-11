const db = require("../db/queries");
const esc = s => String(s||"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");

exports.home = async (req, res) => {
  const q = req.query.q || "";
  const [cats, books] = await Promise.all([db.listCategories(), db.listBooks({ q })]);
  res.send(`
    <h1>Book Inventory</h1>
    <form method="GET" action="/">
      <input name="q" placeholder="Search titles..." value="${esc(q)}" />
      <button>Search</button> <a href="/">Clear</a>
    </form>

    <h2>Categories</h2>
    <ul>${cats.map(c=>`<li><a href="/categories/${c.id}">${esc(c.name)}</a></li>`).join("") || "<li><em>None</em></li>"}</ul>
    <p><a href="/categories/new">+ New Category</a> | <a href="/books/new">+ New Book</a> | <a href="/delete" onclick="return confirm('Delete ALL?')">Delete ALL</a></p>

    <h2>${q ? `Results for “${esc(q)}”` : "Latest Books"}</h2>
    <ul>${books.map(b=>`<li><a href="/books/${b.id}">${esc(b.title)}</a> — ${esc(b.category_name||"")}</li>`).join("") || "<li><em>No books</em></li>"}</ul>
  `);
};

exports.categoryView = async (req, res) => {
  const cat = await db.getCategory(req.params.id);
  if (!cat) return res.status(404).send("Category not found");
  const books = await db.listBooksByCategory(cat.id);
  res.send(`
    <h1>${esc(cat.name)}</h1>
    <p><a href="/">Home</a></p>
    <ul>${books.map(b=>`<li><a href="/books/${b.id}">${esc(b.title)}</a> (${b.quantity})</li>`).join("") || "<li><em>No books</em></li>"}</ul>
    <p><a href="/books/new?category_id=${cat.id}">+ Add Book</a> | <a href="/categories/${cat.id}/edit">Edit</a></p>
    <form method="POST" action="/categories/${cat.id}/delete" onsubmit="return confirm('Delete category? (blocked if it has books)')">
      <button>Delete Category</button>
    </form>
  `);
};

exports.categoryNewGet = (req, res) => {
  res.send(`<h1>New Category</h1>
    <form method="POST" action="/categories/new"><input name="name" required placeholder="e.g., Fantasy" /><button>Create</button></form>`);
};
exports.categoryNewPost = async (req, res) => { await db.createCategory(req.body.name); res.redirect("/"); };

exports.categoryEditGet = async (req, res) => {
  const cat = await db.getCategory(req.params.id);
  if (!cat) return res.status(404).send("Not found");
  res.send(`<h1>Edit Category</h1>
    <form method="POST" action="/categories/${cat.id}/edit"><input name="name" value="${esc(cat.name)}" required /><button>Save</button></form>`);
};
exports.categoryEditPost = async (req, res) => { await db.updateCategory(req.params.id, req.body.name); res.redirect(`/categories/${req.params.id}`); };

exports.categoryDeletePost = async (req, res) => {
  try { await db.deleteCategory(req.params.id); res.redirect("/"); }
  catch { res.status(400).send("Cannot delete: category has books. Remove/move books first."); }
};
