import JobOrder from "../models/JobOrder.js";

export const createJobOrder = async (req, res) => {
  try {
    const { customerName, paymentMethod, preparedBy, status, items } = req.body;

    // Basic validation
    if (!customerName || !paymentMethod || !status || !items || items.length === 0) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    // Recalculate subtotals
    const processedItems = items.map(item => {
      const subtotal = item.quantity * item.price;

      return {
        description: item.description,
        quantity: item.quantity,
        size: item.size,
        price: item.price,
        subtotal
      };
    });

    // Calculate total
    const totalAmount = processedItems.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    // 🏷️ Generate Job Order ID (simple version)
    const count = await JobOrder.countDocuments();
    const jobOrderId = `JO-${String(count + 1).padStart(7, "0")}`;

    // 💾 Create new job order
    const newJobOrder = new JobOrder({
      jobOrderId,
      customerName,
      paymentMethod,
      preparedBy,
      status,
      items: processedItems,    
      totalAmount
    });

    // 💾 Save to database
    await newJobOrder.save();

    // ✅ Response
    res.status(201).json({
      message: "Job order saved",
      data: newJobOrder
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

export const getAllJobOrders = async (req, res) => {
  try {
    const jobOrders = await JobOrder.find()
      .sort({ createdAt: -1 }); // newest first

    res.status(200).json({
      success: true,
      count: jobOrders.length,
      data: jobOrders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch job orders",
      error: error.message
    });
  }
};

export const deleteJobOrder = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedJobOrder = await JobOrder.findByIdAndDelete(id);

        // If not found
        if (!deletedJobOrder) {
            return res.status(404).json({
                success: false,
                message: "Job order not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Job order deleted successfully"
        });

    } catch (error) {
        console.error("Delete error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while deleting job order"
        });
    }
};

export const updateJobOrder = async (req, res) => {
    try {
        const updated = await JobOrder.findByIdAndUpdate(
            req.params.id,
            req.body,
            { returnDocument: "after" }
        );

        res.json({
            success: true,
            data: updated
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const removeJobOrderItem = async (req, res) => {
    try {
        const { jobOrderId, itemIndex } = req.params;

        const jobOrder = await JobOrder.findById(jobOrderId);

        // check if exists
        if (!jobOrder) {
            return res.status(404).json({
                success: false,
                message: "Job order not found"
            });
        }

        // prevent removing last item
        if (jobOrder.items.length <= 1) {
            return res.status(400).json({
                success: false,
                message: "At least one item must remain"
            });
        }

        // remove specific item
        jobOrder.items.splice(Number(itemIndex), 1);

        // recompute subtotals
        jobOrder.items = jobOrder.items.map(item => ({
            ...item.toObject(),
            subtotal: Number(item.quantity) * Number(item.price)
        }));

        // recompute total
        jobOrder.totalAmount = jobOrder.items.reduce(
            (sum, item) => sum + item.subtotal,
            0
        );

        // save
        await jobOrder.save();

        res.status(200).json({
            success: true,
            message: "Item removed successfully",
            data: jobOrder
        });

    } catch (error) {
        console.error("Remove item error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while removing item",
            error: error.message
        });
    }
}

// controllers/jobOrderController.js

// controllers/jobOrderController.js

export const addItemToJobOrder = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            description,
            quantity,
            size,
            price,
        } = req.body;

        const jobOrder = await JobOrder.findById(id);

        if (!jobOrder) {
            return res.status(404).json({
                message: "Job order not found",
            });
        }

        const subtotal =
            Number(quantity) * Number(price);

        const newItem = {
            description,
            quantity: Number(quantity),
            size,
            price: Number(price),
            subtotal,
        };

        jobOrder.items.push(newItem);

        jobOrder.totalAmount = jobOrder.items.reduce(
            (acc, item) =>
                acc + Number(item.subtotal),
            0
        );

        await jobOrder.save();

        res.status(200).json({
            message: "Item added successfully",
            jobOrder,
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};