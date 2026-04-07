const dotenv = require("dotenv");
const connectDB = require("../config/db");
const LeaveRequest = require("../models/LeaveRequest");

dotenv.config();

async function run() {
  await connectDB();
  const deletedLeaves = await LeaveRequest.deleteMany({});
  console.log(`Deleted leave requests: ${deletedLeaves.deletedCount}`);
  process.exit(0);
}

run().catch((error) => {
  console.error("Leave cleanup failed:", error.message);
  process.exit(1);
});
