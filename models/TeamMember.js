const mongoose = require("mongoose");

const balls = {
    "poke-ball": "Poke Ball",
    "great-ball": "Great Ball",
    "ultra-ball": "Ultra Ball",
    "master-ball": "Master Ball",
    "beast-ball": "Beast Ball",
    "cherish-ball": "Cherish Ball",
    "dive-ball": "Dive Ball",
    "dream-ball": "Dream Ball",
    "dusk-ball": "Dusk Ball",
    "fast-ball": "Fast Ball",
    "friend-ball": "Friend Ball",
    "heal-ball": "Heal Ball",
    "heavy-ball": "Heavy Ball",
    "level-ball": "Level Ball",
    "love-ball": "Love Ball",
    "lure-ball": "Lure Ball",
    "luxury-ball": "Luxury Ball",
    "moon-ball": "Moon Ball",
    "nest-ball": "Nest Ball",
    "net-ball": "Net Ball",
    "park-ball": "Park Ball",
    "premier-ball": "Premier Ball",
    "quick-ball": "Quick Ball",
    "repeat-ball": "Repeat Ball",
    "safari-ball": "Safari Ball",
    "sport-ball": "Sport Ball",
    "timer-ball": "Timer Ball"
};

const teamMemberSchema = new mongoose.Schema({
    username: { type: String, required: true, trim: true, lowercase: true },
    pokemon: { type: String, required: true, trim: true, lowercase: true },
    sprite: { type: String, required: true },
    shiny: { type: Boolean, default: false },
    ball: { type: String, enum: Object.keys(balls), default: "poke-ball" }
});

teamMemberSchema.statics.balls = balls;
teamMemberSchema.index({ username: 1, pokemon: 1 }, { unique: true });
module.exports = mongoose.model("TeamMember", teamMemberSchema, "favorites");
