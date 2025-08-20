const User = require("../models/User");

const bcrypt = require("bcrypt");
const auth = require("../auth");
const { errorHandler } = require("../auth");

module.exports.checkEmailExists = (req, res) => {
    if (req.body.email.includes("@")) {
        return User.find({ email: req.body.email })
            .then((result) => {
                if (result.length > 0) {
                    return res
                        .status(409)
                        .send({ message: "Duplicate email found" });
                } else {
                    return res
                        .status(404)
                        .send({ message: "No duplicate email found" });
                }
            })
            .catch((error) => errorHandler(error, req, res));
    } else {
        res.status(400).send({ message: "Invalid email format" });
    }
};

const checkEmailExistHelper = (email) => {
    return User.find({ email: email })
        .then((result) => {
            if (result.length > 0) {
                return true;
            } else {
                return false;
            }
        })
        .catch((error) => errorHandler(error, req, res));
};

module.exports.registerUser = async (req, res) => {
    if (!req.body.email.includes("@")) {
        return res.status(400).send({ message: "Invalid email format" });
    }

    const emailExist = await checkEmailExistHelper(req.body.email);

    if (!emailExist) {
        const newUser = new User({
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            email: req.body.email,
            password: bcrypt.hashSync(req.body.password, 10),
            mobileNo: req.body.mobileNo,
        });

        return newUser
            .save()
            .then(() => {
                return res.send({ message: "Registered Successfully" });
            })
            .catch((error) => errorHandler(error, req, res));
    } else {
        return res.status(409).send({ message: "Email already exist" });
    }
};

module.exports.loginUser = (req, res) => {
    if (req.body.email.includes("@")) {
        return User.findOne({ email: req.body.email })
            .then((result) => {
                if (result == null) {
                    return { message: "User not found" };
                } else {
                    // bcrypt.compareSync(userInput, hashedPasswordFromDB) - to compare original data to hashed data having a boolean output of true if matching, else false.
                    const isPasswordCorrect = bcrypt.compareSync(
                        req.body.password,
                        result.password
                    ); // true // <<

                    if (isPasswordCorrect) {
                        // truea
                        return res.send({
                            access: auth.createAccessToken(result),
                        }); // <<
                    } else {
                        // false
                        return res.send({
                            message: "Incorrect email or password",
                        });
                    }
                }
            })
            .catch((error) => errorHandler(error, req, res));
    } else {
        return res.status(400).send(false);
    }
};

module.exports.getProfile = (req, res) => {
    return User.findById(req.user.id)
        .then((user) => {
            user.password = "";
            return res.status(200).send(user);
        })
        .catch((error) => errorHandler(error, req, res));
};

module.exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const { firstName, lastName, mobileNo } = req.body;

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { firstName, lastName, mobileNo },
            { new: true }
        );

        res.json(updatedUser);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to update profile" });
    }
};
