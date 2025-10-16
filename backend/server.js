import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs-extra";
import { v4 as uuidv4 } from "uuid";

const app = express();
app.use(cors());
app.use(express.json());

// Mock folders for S3
const UPLOAD_DIR = "./uploads";
fs.ensureDirSync(UPLOAD_DIR);

// Mock DB (DynamoDB simulation)
const DATA_FILE = "./data.json";
if (!fs.existsSync(DATA_FILE)) fs.writeJsonSync(DATA_FILE, []);

// Multer setup for file uploads (simulates S3 upload)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `${uuidv4()}-${file.originalname}`)
});
const upload = multer({ storage });

// POST → Add item to mock DynamoDB
app.post("/api/add-item", async (req, res) => {
  const { name, description } = req.body;
  const items = await fs.readJson(DATA_FILE);
  const newItem = { id: uuidv4(), name, description };
  items.push(newItem);
  await fs.writeJson(DATA_FILE, items);
  res.json({ message: "Item added!", item: newItem });
});

// GET → Fetch all items
app.get("/api/items", async (req, res) => {
  const items = await fs.readJson(DATA_FILE);
  res.json(items);
});

// POST → Upload file (simulates S3 upload)
app.post("/api/upload", upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  res.json({ message: "File uploaded successfully!", file: req.file.filename });
});


// DELETE → Delete an item
app.delete("/api/delete/:id", async (req, res) => {
  const id = req.params.id;
  const items = await fs.readJson(DATA_FILE);
  const updated = items.filter((item) => item.id !== id);
  await fs.writeJson(DATA_FILE, updated);
  res.json({ message: "Item deleted!", id });
});

app.listen(5000, () => console.log("🚀 Backend running at http://localhost:5000"));
