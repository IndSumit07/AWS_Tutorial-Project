import express from "express";
import mongoose from "mongoose";
import Todo from "../models/Todo.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: "Failed to load todos" });
  }
});

router.post("/", async (req, res) => {
  try {
    const text = String(req.body.text || "").trim();
    if (!text) {
      return res.status(400).json({ message: "Text is required" });
    }

    const todo = await Todo.create({ text });
    res.status(201).json(todo);
  } catch (error) {
    res.status(500).json({ message: "Failed to create todo" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid todo id" });
    }

    const update = {};
    if (typeof req.body.text === "string") {
      update.text = req.body.text.trim();
    }
    if (typeof req.body.done === "boolean") {
      update.done = req.body.done;
    }

    const todo = await Todo.findByIdAndUpdate(id, update, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    res.json(todo);
  } catch (error) {
    res.status(500).json({ message: "Failed to update todo" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid todo id" });
    }

    const todo = await Todo.findByIdAndDelete(id);
    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    res.status(204).end();
  } catch (error) {
    res.status(500).json({ message: "Failed to delete todo" });
  }
});

router.delete("/", async (req, res) => {
  try {
    const done = req.query.done === "true";
    if (!done) {
      return res
        .status(400)
        .json({ message: "Query parameter 'done=true' required" });
    }

    const result = await Todo.deleteMany({ done: true });
    res.json({ deleted: result.deletedCount });
  } catch (error) {
    res.status(500).json({ message: "Failed to clear completed todos" });
  }
});

export default router;
