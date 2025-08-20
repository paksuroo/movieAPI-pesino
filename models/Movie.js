const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    comment: {
        type: String,
        required: true,
    },
});

const movieSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Movie title is required"],
    },
    director: {
        type: String,
        required: [true, "Director name is required"],
    },
    year: {
        type: Number,
        required: [true, "Release year is required"],
    },
    description: {
        type: String,
        required: [true, "Description is required"],
    },
    genre: {
        type: String,
        required: [true, "Genre is required"],
    },
    comments: {
        type: [commentSchema],
        default: [],
    },
});

module.exports = mongoose.model("Movie", movieSchema);
