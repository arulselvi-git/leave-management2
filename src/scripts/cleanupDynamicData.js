const dotenv = require("dotenv");
const connectDB = require("../config/db");
const User = require("../models/User");
const LeaveRequest = require("../models/LeaveRequest");

dotenv.config();

async function run() {
  await connectDB();

  const deletedLeaves = await LeaveRequest.deleteMany({});
  const deletedUsers = await User.deleteMany({
    role: { $in: ["Faculty", "HOD", "Principal"] }
  });

  console.log(`Deleted leave requests: ${deletedLeaves.deletedCount}`);
  console.log(`Deleted Faculty/HOD/Principal users: ${deletedUsers.deletedCount}`);
  process.exit(0);
}

run().catch((error) => {
  console.error("Cleanup failed:", error.message);
  process.exit(1);
});
