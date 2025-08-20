const express = require("express");
const router = express.Router();
const movieController = require("../controllers/movie");
const auth = require("../auth");
const { verify, verifyAdmin } = auth;

router.get("/getMovies", movieController.getAllMovies);
router.get("/getMovie/:id", movieController.getMovieById);
router.get("/getComments/:id", movieController.getComments);

router.patch("/addComment/:id", verify, movieController.addComment);

router.post("/addMovie", verify, verifyAdmin, movieController.addMovie);
router.patch(
    "/updateMovie/:id",
    verify,
    verifyAdmin,
    movieController.updateMovie
);

router.delete(
    "/deleteMovie/:id",
    verify,
    verifyAdmin,
    movieController.deleteMovie
);

module.exports = router;
