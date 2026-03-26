import express from "express";
import {
  createNote,
  getNotes,
  getNoteById,
  addCollaborator,
  removeCollaborator,
} from "../controllers/noteController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/").post(createNote).get(getNotes);
router.get("/:id", getNoteById);
router.post("/:id/share", addCollaborator);
router.delete("/:id/collaborators/:userId", protect, removeCollaborator);

export default router;
