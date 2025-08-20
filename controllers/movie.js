const Movie = require("../models/Movie");
const { errorHandler } = require("../auth");

module.exports.getAllMovies = (req, res) => {
    return Movie.find({ isActive: true })
        .then((result) => {
            if (result.length > 0) {
                res.status(200).send({ movies: result });
            } else {
                res.status(404).send({ movies: [] });
            }
        })
        .catch((error) => errorHandler(error, req, res));
};

module.exports.getMovieById = (req, res) => {
    return Movie.findOne({ _id: req.params.id })
        .then((movie) => {
            if (movie) {
                res.status(200).send(movie);
            } else {
                res.status(404).send({ message: "Movie not found" });
            }
        })
        .catch((error) => errorHandler(error, req, res));
};

module.exports.addMovie = (req, res) => {
    Movie.findOne({ title: req.body.title })
        .then((existingMovie) => {
            if (existingMovie) {
                return res
                    .status(409)
                    .send({ message: "Movie already exists" });
            } else {
                const newMovie = new Movie({
                    title: req.body.title,
                    director: req.body.director,
                    year: req.body.year,
                    description: req.body.description,
                    genre: req.body.genre,
                });

                return newMovie
                    .save()
                    .then((savedMovie) => {
                        return res.status(201).json(savedMovie);
                    })
                    .catch((error) => errorHandler(error, req, res));
            }
        })
        .catch((error) => errorHandler(error, req, res));
};

module.exports.updateMovie = (req, res) => {
    const updateData = {
        title: req.body.title,
        director: req.body.director,
        year: req.body.year,
        description: req.body.description,
        genre: req.body.genre,
    };

    return Movie.findByIdAndUpdate(req.params.id, updateData, { new: true })
        .then((updatedMovie) => {
            if (updatedMovie) {
                res.status(200).send({
                    message: "Movie updated successfully",
                    updatedMovie: updatedMovie,
                });
            } else {
                res.status(404).send({ message: "Movie not found" });
            }
        })
        .catch((error) => errorHandler(error, req, res));
};

module.exports.deleteMovie = (req, res) => {
    return Movie.findByIdAndUpdate(
        req.params.id,
        { isActive: false },
        { new: true }
    )
        .then((result) => {
            if (result) {
                res.status(200).send({
                    message: "Movie deleted successfully",
                });
            } else {
                res.status(404).send({ message: "Movie not found" });
            }
        })
        .catch((error) => errorHandler(error, req, res));
};

module.exports.addComment = (req, res) => {
    const newComment = {
        userId: req.user.id,
        comment: req.body.comment,
    };

    return Movie.findByIdAndUpdate(
        req.params.id,
        { $push: { comments: newComment } },
        { new: true }
    )
        .then((updatedMovie) => {
            if (updatedMovie) {
                res.status(201).send({
                    message: "Comment added successfully",
                    updatedMovie: updatedMovie,
                });
            } else {
                res.status(404).send({ message: "Movie not found" });
            }
        })
        .catch((error) => errorHandler(error, req, res));
};

module.exports.getComments = (req, res) => {
    return Movie.findById(req.params.id)
        .select("comments")
        .then((movie) => {
            if (movie) {
                const formattedComments = movie.comments.map((comment) => ({
                    userId: comment.userId,
                    comment: comment.comment,
                    _id: comment._id,
                }));

                res.status(200).send({ comments: formattedComments });
            } else {
                res.status(404).send({ message: "Movie not found" });
            }
        })
        .catch((error) => errorHandler(error, req, res));
};
