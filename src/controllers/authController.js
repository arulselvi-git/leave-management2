const jwt = require("jsonwebtoken");
const User = require("../models/User");

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function serializeUser(user) {
  return {
    id: user._id,
    username: user.username,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

async function login(req, res, next) {
  try {
    const { username, password, role } = req.body;

    const user = await User.findOne({ username, role });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid username, password, or role." });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid username, password, or role." });
    }

    const token = signToken(user._id);

    res.json({
      success: true,
      token,
      user: serializeUser(user)
    });
  } catch (error) {
    next(error);
  }
}

async function registerStudent(req, res, next) {
  try {
    const { username, password, name, email } = req.body;

    const existingUser = await User.findOne({
      $or: [{ username }, { email }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Username or email already exists."
      });
    }

    const user = await User.create({
      username,
      password,
      name,
      email,
      role: "Student"
    });

    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      message: "Student account created successfully.",
      token,
      user: serializeUser(user)
    });
  } catch (error) {
    next(error);
  }
}

async function me(req, res) {
  res.json({
    success: true,
    user: serializeUser(req.user)
  });
}

module.exports = {
  login,
  registerStudent,
  me
};
