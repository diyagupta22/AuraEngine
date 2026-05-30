require("dotenv").config();

const app = require("./src/app");
const { PORT } = require("./src/config");
const connectDB = require("./src/config/db");

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error.message);
    process.exit(1);
  }
};

startServer();
