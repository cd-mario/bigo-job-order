import express from "express";

import {
    createJobOrder,
    getAllJobOrders,
    deleteJobOrder,
    updateJobOrder,
    removeJobOrderItem,
    addItemToJobOrder
} from "../controllers/jobOrderController.js";

const router = express.Router();

// CREATE
router.post("/job-orders", createJobOrder);

// READ
router.get("/job-orders", getAllJobOrders);

// UPDATE
router.put("/job-orders/:id", updateJobOrder);

// REMOVE SPECIFIC ITEM
router.put(
    "/job-orders/:jobOrderId/remove-item/:itemIndex",
    removeJobOrderItem
);

// DELETE
router.delete("/job-orders/:id", deleteJobOrder);

router.put("/job-orders/:id/add-item", addItemToJobOrder);

export default router;