require("dotenv").config();

const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
const Product = require("../models/Product");
const connectDB = require("../config/db");

const TOTAL_PRODUCTS = 50000;
const BATCH_SIZE = 1000;

const CATEGORIES = ["Electronics", "Apparel", "Furniture", "Sports", "Books"];

const productNameByCategory = {
  Electronics: () =>
    `${faker.commerce.productAdjective()} ${faker.helpers.arrayElement([
      "Wireless Earbuds",
      "Smart TV",
      "Laptop",
      "Tablet",
      "Bluetooth Speaker",
      "Gaming Monitor",
      "Smartwatch",
      "USB-C Hub",
    ])}`,
  Apparel: () =>
    `${faker.commerce.productAdjective()} ${faker.helpers.arrayElement([
      "Hoodie",
      "T-Shirt",
      "Jeans",
      "Running Shoes",
      "Winter Jacket",
      "Dress Shirt",
      "Sneakers",
      "Cargo Pants",
    ])}`,
  Furniture: () =>
    `${faker.commerce.productAdjective()} ${faker.helpers.arrayElement([
      "Office Chair",
      "Dining Table",
      "Bookshelf",
      "Sofa",
      "Desk Lamp",
      "Wardrobe",
      "Coffee Table",
      "Bed Frame",
    ])}`,
  Sports: () =>
    `${faker.commerce.productAdjective()} ${faker.helpers.arrayElement([
      "Yoga Mat",
      "Dumbbell Set",
      "Tennis Racket",
      "Football",
      "Basketball",
      "Cycling Helmet",
      "Resistance Bands",
      "Camping Tent",
    ])}`,
  Books: () =>
    `${faker.helpers.arrayElement([
      "Guide to",
      "Introduction to",
      "Mastering",
      "The Art of",
      "Handbook of",
    ])} ${faker.commerce.productMaterial()} ${faker.helpers.arrayElement([
      "Programming",
      "Business",
      "Science",
      "History",
      "Design",
      "Finance",
      "Marketing",
    ])}`,
};

const generateProduct = (index) => {
  const category = faker.helpers.arrayElement(CATEGORIES);
  const price = faker.number.float({ min: 5, max: 5000, multipleOf: 0.01 });
  const cost = faker.number.float({
    min: 1,
    max: Math.max(1, price * 0.85),
    multipleOf: 0.01,
  });

  return {
    productName: productNameByCategory[category](),
    sku: `SKU-${category.slice(0, 3).toUpperCase()}-${String(index).padStart(8, "0")}`,
    category,
    price,
    cost,
    stockQuantity: faker.number.int({ min: 0, max: 500 }),
    reorderLevel: faker.number.int({ min: 5, max: 50 }),
    lastUpdated: faker.date.recent({ days: 90 }),
  };
};

const seedProducts = async () => {
  await connectDB();

  await Product.deleteMany({});
  console.log("Cleared existing products");

  for (let i = 0; i < TOTAL_PRODUCTS; i += BATCH_SIZE) {
    const batch = [];
    const end = Math.min(i + BATCH_SIZE, TOTAL_PRODUCTS);

    for (let index = i + 1; index <= end; index++) {
      batch.push(generateProduct(index));
    }

    await Product.insertMany(batch, { ordered: true });
  }

  console.log("50000 Products Inserted Successfully");
  await mongoose.connection.close();
};

seedProducts().catch(async (error) => {
  console.error("Seed failed:", error.message);
  await mongoose.connection.close();
  process.exit(1);
});
