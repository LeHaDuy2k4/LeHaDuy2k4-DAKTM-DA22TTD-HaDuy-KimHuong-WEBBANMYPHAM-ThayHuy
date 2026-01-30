const express = require("express");
const router = express.Router();
const { sendContact, getAllContacts, markAsRead, deleteContact } = require("../controllers/other/lienheController");
const { protect, admin } = require("../middlewares/authMiddleware");

router.post("/", sendContact);
router.get("/", protect, admin, getAllContacts);
router.put("/:id/read", protect, admin, markAsRead);
router.delete("/:id", protect, admin, deleteContact);

module.exports = router;