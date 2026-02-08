import mongoose from "mongoose";

const MAX_RETRIES = 5;
const RETRY_MS = 5000;

function connect(retries = 0) {
  const uri = (process.env.MONGODB_URI || "").trim();
  if (!uri) {
    console.error("MongoDB connection error: MONGODB_URI is missing. Check backend/.env");
    return;
  }
  const hostMatch = uri.match(/@([^/]+)/);
  if (hostMatch) console.log("MongoDB host (should match Compass):", hostMatch[1]);
  // family: 4 = use IPv4 (often fixes "Compass works, Node doesn't" on Windows)
  mongoose
    .connect(uri, { serverSelectionTimeoutMS: 15000, family: 4 })
    .then(() => {
      console.log("Connected to MongoDB");
    })
    .catch((err) => {
      const msg = err.message || "";
      const isAtlas = msg.includes("whitelist") || msg.includes("Atlas");
      console.error(
        "MongoDB connection error:",
        isAtlas
          ? "Cannot reach Atlas (check Network Access 0.0.0.0/0, DB user, and connection string)."
          : msg
      );
      if (retries < MAX_RETRIES) {
        console.log(`Retrying in ${RETRY_MS / 1000}s (${retries + 1}/${MAX_RETRIES})...`);
        setTimeout(() => connect(retries + 1), RETRY_MS);
      }
    });
}

export default connect;
