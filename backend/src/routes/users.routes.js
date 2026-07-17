import { Router } from "express";
import {
  register,
  login,
  addToActivity,
  getAllActivity,
} from "../controllers/user.controller.js";
const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/add_to_activity", addToActivity);
router.get("/get_all_activity", getAllActivity);

export default router;
