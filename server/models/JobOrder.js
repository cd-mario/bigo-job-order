import mongoose from "mongoose";

const itemSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  size: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  }
});


const jobOrderSchema = new mongoose.Schema(
  {
    jobOrderId: {
      type: String,
      required: true,
      unique: true
    },
    customerName: {
      type: String,
      required: true
    },
    paymentMethod: {
      type: String,
      required: true
    },
    preparedBy: {
      type: String,
      required: true,
      default: "Unknown"
    },
    status: {
      type: String,
      required: true
    },
    items: [itemSchema],
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
  },
  {
    timestamps: true
  }
);

jobOrderSchema.pre("save", async function () {
  this.items.forEach(item => {
    item.subtotal = item.quantity * item.price;
  });

  this.totalAmount = this.items.reduce(
    (sum, item) => sum + item.subtotal,
    0
  );
});

const JobOrder = mongoose.model("JobOrder", jobOrderSchema);

export default JobOrder;