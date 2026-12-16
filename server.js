const express = require("express");
const mongoose = require("mongoose");
const TeamMember = require("./models/TeamMember");
const teamRouter = require("./routes/team");
const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false }));

app.get("/", (req, res) => {
    res.render("index");
});

app.use("/", teamRouter);

async function startServer() {
    await mongoose.connect(process.env.MONGODB_URI);
    await TeamMember.init();
    console.log("Connected to MongoDB");
    app.listen(port, (error) => {
        if (error) {
            console.error("Server could not start:", error.code);
            process.exit(1);
        }
        console.log(`Server running at http://localhost:${port}`);
    });
}

startServer().catch((error) => {
    console.error("MongoDB setup failed. Check your connection and database access.", error.name);
    process.exit(1);
});
