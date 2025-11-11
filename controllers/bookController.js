const db = require("../db/queries");
const esc = s => String(s||"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");

exports.bookView = async (req, res) => {
  const b = await db.getBook(req.params.id);
  if (!b) return res.status(404).send("Book not found");
  res.send(`
    <h1>${esc(b.title)}</h1>
    <p>Author: ${esc(b.author||"—")} | Category: ${esc(b.category_name||"—")}</p>
    <p>Qty: ${b.quantity} | Price: $${(b.price_cents/100).toFixed(2)} | ISBN: ${esc(b.isbn||"—")}</p>
    <p><a href="/">Home</a> | <a href="/books/${b.id}/edit">Edit</a></p>
    <form method="POST" action="/books/${b.id}/delete" onsubmit="return confirm('Delete book?')">
      <button>Delete Book</button>
    </form>
  `);
};

exports.bookNewGet = async (req, res) => {
  const cats = await db.listCategories();
  const selected = Number(req.query.category_id||0);
  res.send(`
    <h1>New Book</h1>
    <form method="POST" action="/books/new">
      <label>Title <input name="title" required></label><br/>
      <label>Author <input name="author"></label><br/>
      <label>ISBN <input name="isbn"></label><br/>
      <label>Quantity <input type="number" name="quantity" value="1" min="0" required></label><br/>
      <label>Price (cents) <input type="number" name="price_cents" value="0" min="0" required></label><br/>
      <label>Category
        <select name="category_id" required>
          ${cats.map(c=>`<option value="${c.id}" ${selected===c.id?"selected":""}>${esc(c.name)}</option>`).join("")}
        </select>
      </label><br/>
      <button>Create</button>
    </form>
  `);
};

exports.bookNewPost = async (req, res) => {
  await db.createBook({
    title: req.body.title,
    author: req.body.author || null,
    isbn: req.body.isbn || null,
    quantity: Number(req.body.quantity||0),
    price_cents: Number(req.body.price_cents||0),
    category_id: Number(req.body.category_id),
  });
  res.redirect("/");
};

exports.bookEditGet = async (req, res) => {
  const b = await db.getBook(req.params.id);
  if (!b) return res.status(404).send("Not found");
  const cats = await db.listCategories();
  res.send(`
    <h1>Edit Book</h1>
    <form method="POST" action="/books/${b.id}/edit">
      <label>Title <input name="title" value="${esc(b.title)}" required></label><br/>
      <label>Author <input name="author" value="${esc(b.author||"")}"></label><br/>
      <label>ISBN <input name="isbn" value="${esc(b.isbn||"")}"></label><br/>
      <label>Quantity <input type="number" name="quantity" value="${b.quantity}" min="0" required></label><br/>
      <label>Price (cents) <input type="number" name="price_cents" value="${b.price_cents}" min="0" required></label><br/>
      <label>Category
        <select name="category_id" required>
          ${cats.map(c=>`<option value="${c.id}" ${b.category_id===c.id?"selected":""}>${esc(c.name)}</option>`).join("")}
        </select>
      </label><br/>
      <button>Save</button>
    </form>
  `);
};

exports.bookEditPost = async (req, res) => {
  await db.updateBook(req.params.id, {
    title: req.body.title,
    author: req.body.author || null,
    isbn: req.body.isbn || null,
    quantity: Number(req.body.quantity||0),
    price_cents: Number(req.body.price_cents||0),
    category_id: Number(req.body.category_id),
  });
  res.redirect(`/books/${req.params.id}`);
};

exports.bookDeletePost = async (req, res) => {
  await db.deleteBook(req.params.id);
  res.redirect("/");
};
