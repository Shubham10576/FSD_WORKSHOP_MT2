const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;
const MONGO_URI = "mongodb://127.0.0.1:27017/inventoryDB";

// Middleware to parse JSON request bodies
app.use(express.json());

// Mongoose Schema & Model
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Product category is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    quantity: {
      type: Number,
      required: [true, "Product quantity is required"],
      min: [0, "Quantity cannot be negative"],
    },
  },
  {
    collection: "products",
    versionKey: false,
  }
);

const Product = mongoose.model("Product", productSchema);

// Helper to validate request body for POST and PUT
function validateProductInput(body, isUpdate = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Request body must be a valid JSON object";
  }

  if (isUpdate && Object.keys(body).length === 0) {
    return "Request body cannot be empty";
  }

  const has = (field) => Object.prototype.hasOwnProperty.call(body, field);

  if (!isUpdate || has("name")) {
    if (typeof body.name !== "string" || body.name.trim() === "") {
      return "name is required and must be a non-empty string";
    }
  }

  if (!isUpdate || has("category")) {
    if (typeof body.category !== "string" || body.category.trim() === "") {
      return "category is required and must be a non-empty string";
    }
  }

  if (!isUpdate || has("price")) {
    if (typeof body.price !== "number" || !Number.isFinite(body.price)) {
      return "price must be a valid JSON number";
    }
    if (body.price < 0) {
      return "price cannot be negative";
    }
  }

  if (!isUpdate || has("quantity")) {
    if (typeof body.quantity !== "number" || !Number.isFinite(body.quantity)) {
      return "quantity must be a valid JSON number";
    }
    if (body.quantity < 0) {
      return "quantity cannot be negative";
    }
  }

  return null;
}

// POST /products - Create a new product
app.post("/products", async (req, res, next) => {
  try {
    const errorMessage = validateProductInput(req.body, false);
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    const product = new Product({
      name: req.body.name.trim(),
      category: req.body.category.trim(),
      price: req.body.price,
      quantity: req.body.quantity,
    });

    const savedProduct = await product.save();
    return res.status(201).json(savedProduct);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    return next(err);
  }
});

// GET /products - Return all products
app.get("/products", async (req, res, next) => {
  try {
    const products = await Product.find();
    return res.status(200).json(products);
  } catch (err) {
    return next(err);
  }
});

// PUT /products/:id - Update a product by ID
app.put("/products/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Product not found" });
    }

    const errorMessage = validateProductInput(req.body, true);
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json(updatedProduct);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(404).json({ message: "Product not found" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    return next(err);
  }
});

// DELETE /products/:id - Delete a product by ID
app.delete("/products/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Product not found" });
    }

    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({ message: "Product deleted successfully" });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(404).json({ message: "Product not found" });
    }
    return next(err);
  }
});

// Error handling middleware (handles malformed JSON and unexpected errors)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON format" });
  }
  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
});

// Connect to MongoDB first, then start the server
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
