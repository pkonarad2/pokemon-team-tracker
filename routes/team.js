const express = require("express");
const TeamMember = require("../models/TeamMember");
const router = express.Router();
const teamLimit = 6;

router.use((req, res, next) => {
    res.locals.balls = TeamMember.balls;
    res.locals.displayName = displayName;
    res.locals.teamLimit = teamLimit;
    next();
});

// some pokemon have their names changed in the database from some special characters os i changed them manually
const exceptions = {
    "mr-mime": "Mr. Mime",
    "mr-rime": "Mr. Rime",
    "mime-jr": "Mime Jr.",
    "farfetchd": "Farfetch'd",
    "sirfetchd": "Sirfetch'd",
    "type-null": "Type: Null",
    "porygon-z": "Porygon-Z",
    "ho-oh": "Ho-Oh",
    "jangmo-o": "Jangmo-o",
    "hakamo-o": "Hakamo-o",
    "kommo-o": "Kommo-o",
    "chi-yu": "Chi-Yu",
    "chien-pao": "Chien-Pao",
    "ting-lu": "Ting-Lu",
    "wo-chien": "Wo-Chien"
};

function displayName(name) {
    return exceptions[name] || name.split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

function normalize(value) {
    return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function getTeam(username) {
    return TeamMember.find({ username }).sort({ pokemon: 1 });
}

async function fetchPokemon(path) {
    try {
        const response = await fetch("https://pokeapi.co/api/v2/pokemon" + path, {
            signal: AbortSignal.timeout(10000)
        });
        if (!response.ok) return null;
        return await response.json();
    }
    catch (error) {
        return null;
    }
}

let names = [];
router.use("/add", async (req, res, next) => {
    if (names.length === 0) {
        const data = await fetchPokemon("?limit=10000");
        if (!data?.results?.length) {
            return res.status(502).render("add", { names: [] });
        }
        names = data.results
            .filter(({ name }) => !(name.startsWith("koraidon-") && name.endsWith("-build")))
            .filter(({ name }) => !(name.startsWith("miraidon-") && name.endsWith("-mode")))
            .map(({ name }) => ({ id: name, label: displayName(name) }));
        names.sort((a, b) => a.label.localeCompare(b.label, "en"));
    }
    res.locals.names = names;
    next();
});

router.get("/add", (req, res) => {
    res.render("add", { error: "", username: "", input: "", shiny: false, ball: "poke-ball" });
});

router.post("/add", async (req, res) => {
    const body = req.body || {};
    const username = normalize(body.username);
    const input = normalize(body.pokemon);
    const shiny = body.shiny === "on";
    const ball = body.ball;

    function showError(status, error) {
        return res.status(status).render("add", { username, error, input, shiny, ball });
    }
    const choice = names.find(item => item.label.toLowerCase() === input || item.id === input);
    if (!username || !choice) {
        return showError(400, "Enter a username and choose a Pokemon from the list.");
    }
    const pokemon = choice.id;
    try {
        if (await TeamMember.countDocuments({ username }) >= teamLimit) {
            return showError(409, "This team is full. Remove a Pokemon before adding another.");
        }

        const data = await fetchPokemon("/" + pokemon);
        if (!data) {
            return showError(502, "Could not load Pokemon details. Please try again.");
        }
        const sprite = shiny ? data.sprites?.front_shiny : data.sprites?.front_default;
        const added = await TeamMember.create({ username, pokemon: data.name, sprite, shiny, ball });
        const team = await getTeam(username);
        res.render("added", { username, added, team });
    }
    catch (error) {
        if (error.errors?.ball) {
            return showError(400, "Choose a Poke Ball from the list.");
        }
        if (error.code === 11000) {
            return showError(409, choice.label + " is already on " + username + "’s team.");
        }
        return showError(503, "Could not add this Pokemon to your team. Please try again.");
    }
});

router.get("/check", (req, res) => showTeam(req, res, "check"));
router.get("/remove", (req, res) => showTeam(req, res, "remove"));

async function showTeam(req, res, view) {
    const username = normalize(req.query.username);
    if (req.query.username === undefined) {
        return res.render(view, { username, team: null, error: "" });
    }
    if (!username) {
        return res.status(400).render(view, { username, team: null, error: "Enter a username." });
    }
    try {
        const team = await getTeam(username);
        res.render(view, { username, team, error: "" });
    }
    catch (error) {
        res.status(503).render(view, {
            username, team: null, error: "Could not load the team. Please try again."
        });
    }
}

router.post("/remove", async (req, res) => {
    const body = req.body || {};
    const username = normalize(body.username);
    const pokemon = normalize(body.pokemon);
    function showError(status, error) {
        return res.status(status).render("remove", { username, team: null, error });
    }
    if (!username || !pokemon) {
        return showError(400, "Enter a username and select a Pokemon.");
    }
    try {
        const removed = await TeamMember.findOneAndDelete({ username, pokemon });
        const team = await getTeam(username);
        res.render(removed ? "removed" : "remove", { username, removed, team, error: "" });
    }
    catch (error) {
        return showError(503, "Could not remove this Pokemon. Please try again.");
    }
});

module.exports = router;
