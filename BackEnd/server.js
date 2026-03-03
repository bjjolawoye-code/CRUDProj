const express = require('express');
const app = express();
const port = 4000;
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.use(express.static(path.join(__dirname, '/../build')));
app.use('/static', express.static(path.join(__dirname, 'build//static')));

// ✅ Create / Connect to SQLite DB
const db = new sqlite3.Database('./movies.db', (err) => {
    if (err) {
        console.error(err.message);
    }
    console.log('Connected to SQLite database.');
});

// ✅ Create table if it doesn’t exist
db.run(`
    CREATE TABLE IF NOT EXISTS movies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        Title TEXT,
        Year TEXT,
        Poster TEXT
    )
`);

// Routes
app.get('/', (req, res) => {
    res.send('Hello World!');
});

// Get all movies
app.get('/api/movies', (req, res) => {
    db.all("SELECT * FROM movies", [], (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows);
    });
});

// Get movie by id
app.get('/api/movies/:id', (req, res) => {
    db.get("SELECT * FROM movies WHERE id = ?", [req.params.id], (err, row) => {
        if (err) return res.status(500).json(err);
        res.json(row);
    });
});

// Create movie
app.post('/api/movies', (req, res) => {
    const { Title, Year, Poster } = req.body;

    db.run(
        "INSERT INTO movies (Title, Year, Poster) VALUES (?, ?, ?)",
        [Title, Year, Poster],
        function (err) {
            if (err) return res.status(500).json(err);
            res.json({ id: this.lastID });
        }
    );
});

// Update movie
app.put('/api/movies/:id', (req, res) => {
    const { Title, Year, Poster } = req.body;

    db.run(
        "UPDATE movies SET Title = ?, Year = ?, Poster = ? WHERE id = ?",
        [Title, Year, Poster, req.params.id],
        function (err) {
            if (err) return res.status(500).json(err);
            res.json({ updated: this.changes });
        }
    );
});

// Delete movie
app.delete('/api/movies/:id', (req, res) => {
    db.run("DELETE FROM movies WHERE id = ?", req.params.id, function (err) {
        if (err) return res.status(500).json(err);
        res.json({ deleted: this.changes });
    });
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname + '/../build/index.html'));
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});