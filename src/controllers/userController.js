const User = require("../models/User");

function serializeUser(user) {
  return {
    id: user._id,
    username: user.username,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

async function updateProfile(req, res, next) {
  try {
    const { name, email } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, email },
      { new: true, runValidators: true }
    ).select("-password");

    res.json({
      success: true,
      message: "Profile updated successfully.",
      user: serializeUser(user)
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  updateProfile
};
