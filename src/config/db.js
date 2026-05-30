const dns = require("dns");
const mongoose = require("mongoose");

const connectDB = async () => {
  // Use public DNS so mongodb+srv SRV lookups work (fixes querySrv ECONNREFUSED on some ISPs)
  dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);

  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB Connected Successfully");
};

module.exports = connectDB;
