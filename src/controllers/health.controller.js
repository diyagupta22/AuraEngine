const getHealth = (req, res) => {
  res.json({ message: "Inventory API Running" });
};

module.exports = { getHealth };
