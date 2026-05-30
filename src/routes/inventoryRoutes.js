const express = require("express");
const {
  getInventory,
  createProduct,
  updateProduct,
} = require("../controllers/inventoryController");
const {
  validate,
  inventorySchema,
} = require("../middleware/validationMiddleware");

const router = express.Router();

router.get("/", getInventory);
router.post("/", validate(inventorySchema), createProduct);
router.put("/:id", validate(inventorySchema), updateProduct);

module.exports = router;
