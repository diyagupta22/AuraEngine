const Product = require("../models/Product");

const getAnalytics = async (req, res) => {
  const [result] = await Product.aggregate([
    {
      $facet: {
        summary: [
          {
            $group: {
              _id: null,
              totalSKUs: { $sum: 1 },
              totalInventoryValue: {
                $sum: { $multiply: ["$price", "$stockQuantity"] },
              },
              outOfStockItems: {
                $sum: {
                  $cond: [{ $eq: ["$stockQuantity", 0] }, 1, 0],
                },
              },
            },
          },
          {
            $project: {
              _id: 0,
              totalSKUs: 1,
              totalInventoryValue: 1,
              outOfStockItems: 1,
            },
          },
        ],
        categoryValuation: [
          {
            $group: {
              _id: "$category",
              totalValue: {
                $sum: { $multiply: ["$price", "$stockQuantity"] },
              },
            },
          },
          {
            $project: {
              _id: 0,
              category: "$_id",
              totalValue: 1,
            },
          },
          { $sort: { totalValue: -1 } },
        ],
        lowStockProducts: [
          { $sort: { stockQuantity: 1 } },
          { $limit: 10 },
          {
            $project: {
              _id: 1,
              productName: 1,
              sku: 1,
              category: 1,
              price: 1,
              cost: 1,
              stockQuantity: 1,
              reorderLevel: 1,
              lastUpdated: 1,
            },
          },
        ],
      },
    },
    {
      $project: {
        summary: { $arrayElemAt: ["$summary", 0] },
        categoryValuation: 1,
        lowStockProducts: 1,
      },
    },
  ]);

  const summary = result?.summary ?? {
    totalSKUs: 0,
    totalInventoryValue: 0,
    outOfStockItems: 0,
  };

  res.json({
    success: true,
    totalSKUs: summary.totalSKUs,
    totalInventoryValue: summary.totalInventoryValue,
    outOfStockItems: summary.outOfStockItems,
    categoryValuation: result?.categoryValuation ?? [],
    lowStockProducts: result?.lowStockProducts ?? [],
  });
};

module.exports = { getAnalytics };
