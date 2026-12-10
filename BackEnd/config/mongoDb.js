const mongoose = require("mongoose");

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing. Add it to BackEnd/.env or Render environment variables.");
    return false;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("MongoDB connected..");
    return true;
  } catch (error) {
    // Keep the web server alive so the health route and logs still work.
    console.error("MongoDB connection failed. Check MONGO_URI and Atlas network access.");
    console.error(error.message);
    return false;
  }
};

module.exports = connectDB;
