require("dotenv").config();        

const { faker } = require("@faker-js/faker");
const mysql = require("mysql2");
const express = require("express");
const app = express();
const path = require("path");
const methodOverride = require("method-override");

// SINGLE database connection (using .env variables)
const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
});

// Middleware
app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


// Home Route
app.get("/", (req, res) => {
  const q1 = "SELECT COUNT(*) AS count FROM user";
  const q2 = "SELECT * FROM user";

  connection.query(q1, (err, countResult) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Database error");
    }

    const count = countResult[0].count;

    connection.query(q2, (err, users) => {
      if (err) {
        console.error(err);
        return res.status(500).send("Database error");
      }

      res.render("home", { count, users });
    });
  });
});


// Show All User
app.get("/user", (req, res) => {
  const q = "SELECT * FROM user";

  connection.query(q, (err, users) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Database error");
    }

    res.render("show.ejs", { users });
  });
});


// Edit Page
app.get("/user/:id/edit", (req, res) => {
  const { id } = req.params;
  const q = "SELECT * FROM user WHERE id = ?";

  connection.query(q, [id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Database error");
    }

    if (result.length === 0) {
      return res.send("User not found");
    }

    const user = result[0];
    res.render("edit.ejs", { user });
  });
});


// Update User Patch
app.patch("/user/:id", (req, res) => {
  const { id } = req.params;
  const { password: formPass, username: newUsername } = req.body;

  const q = "SELECT * FROM user WHERE id = ?";

  connection.query(q, [id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Database error");
    }

    if (result.length === 0) {
      return res.send("User not found");
    }

    const user = result[0];

    if (formPass !== user.password) {
      return res.send("Wrong Password");
    }

    const updateQ = "UPDATE user SET username = ? WHERE id = ?";

    connection.query(updateQ, [newUsername, id], (err, updateResult) => {
      if (err) {
        console.log(err);
        return res.status(500).send("Database error during update");
      }

      res.redirect("/user");
    });
  });
});


// New User From
app.get("/user/new", (req, res) => {
  res.render("new.ejs");
});


// Create New User
app.post("/user", (req, res) => {
  const { username, email, password } = req.body;
  const id = faker.string.uuid();

  const q = "INSERT INTO user (id, username, email, password) VALUES (?, ?, ?, ?)";

  connection.query(q, [id, username, email, password], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Database Error");
    }
    res.redirect("/user");
  });
});


// Delete User
app.delete("/user/:id", (req, res) => {
  const { id } = req.params;

  const q = "DELETE FROM user WHERE id = ?";

  connection.query(q, [id], (err, result) => {
    if (err) {
      console.log("Error Deleting User:", err);
      return res.status(500).send("Database Error during delete");
    }

    res.redirect("/");
  });
});


// Start the Server
app.listen(8080, () => {
  console.log("Server is listening on port 8080");
});
