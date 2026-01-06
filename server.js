const express = require("express");
const path = require("path");
const fs = require("fs").promises;

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const POSTS_FILE = path.join(__dirname, "posts.json");

// ---- Helper Functions ----
async function getPosts() {
  const data = await fs.readFile(POSTS_FILE, "utf8");
  return JSON.parse(data);
}

async function savePosts(posts) {
  await fs.writeFile(POSTS_FILE, JSON.stringify(posts, null, 2));
}

// ---- HOME ROUTE (IMPORTANT!) ----
app.get("/", async (req, res) => {
  const posts = await getPosts();
  res.render("index", { posts });
});

// ---- NEW POST FORM ----
app.get("/new", (req, res) => {
  res.render("new");
});

// ---- HANDLE NEW POST ----
app.post("/new", async (req, res) => {
  const { title, content } = req.body;

  const posts = await getPosts();

  const newPost = {
    id: posts.length + 1,
    title,
    content,
    createdAt: Date.now()
  };

  posts.push(newPost);
  await savePosts(posts);

  res.redirect("/");
});

app.get("/posts/:id", async (req, res) => {
  const id = parseInt(req.params.id);

  const posts = await getPosts();
  const post = posts.find(p => p.id === id);

  if (!post) {
    return res.status(404).send("Post not found");
  }

  res.render("post", { post });
});

app.get("/posts/:id/edit", async (req, res) => {
  const id = parseInt(req.params.id);

  const posts = await getPosts();
  const post = posts.find(p => p.id === id);

  if (!post) {
    return res.status(404).send("Post not found");
  }

  res.render("edit", { post });
});

app.post("/posts/:id/edit", async (req, res) => {
  const id = parseInt(req.params.id);
  const { title, content } = req.body;

  let posts = await getPosts();

  const index = posts.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).send("Post not found");
  }

  // Update values
  posts[index].title = title;
  posts[index].content = content;

  await savePosts(posts);

  res.redirect(`/posts/${id}`);
});

app.post("/posts/:id/delete", async (req, res) => {
  const id = parseInt(req.params.id);

  let posts = await getPosts();

  // Filter out the post with this ID
  posts = posts.filter(p => p.id !== id);

  await savePosts(posts);

  res.redirect("/");
});



// ---- START SERVER ----
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
