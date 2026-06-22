import logo from "../assets/images/logoo.png"
import axios from 'axios';
import { useState, useEffect } from 'react';
import {toast } from "react-hot-toast"
import { PDFDocument } from 'pdf-lib';
import { FaPlus } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import logo2 from "../assets/images/logoo.png"
import bigo from "../assets/images/bigo.png"

const JobOrder = () => {

    const [showPrintConfirmModal, setShowPrintConfirmModal] = useState(false);
    const [jobOrderToPrint, setJobOrderToPrint] = useState(null);

    const [showAddItemConfirmModal, setShowAddItemConfirmModal] = useState(false);
    const [showAddItemModal, setShowAddItemModal] = useState(false);

    const [newItem, setNewItem] = useState({
        description: "",
        quantity: 1,
        size: "",
        price: 0,
    });

    const [showSaveConfirmModal, setShowSaveConfirmModal] = useState(false);
    const [showCancelEditModal, setShowCancelEditModal] = useState(false);

    const [showRemoveItemModal, setShowRemoveItemModal] = useState(false);
    const [itemToRemoveIndex, setItemToRemoveIndex] = useState(null);
    const [removingItem, setRemovingItem] = useState(false);

    


    const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
    const [itemToDeleteIndex, setItemToDeleteIndex] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [showReceiptModal, setShowReceiptModal] = useState(false);
    const [jobOrders, setJobOrders] = useState([]);
    const [showDeleteJobOrderModal, setShowDeleteJobOrderModal] = useState(false);
    const [jobOrderToDelete, setJobOrderToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const recordsPerPage = 10;

    const [isEditing, setIsEditing] = useState(false);
    const [editableJobOrder, setEditableJobOrder] = useState(null);

    // NEW: View Modal
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedJobOrder, setSelectedJobOrder] = useState(null);

    const [jobOrderItems, setJobOrderItems] = useState([
        {
            description: '',
            quantity: '',
            size: '',
            price: '',
            subtotal: '',
        },
    ]);

    useEffect(() => {
        fetchJobOrders();
    }, []);

const fetchJobOrders = async () => {
    try {
        const res = await axios.get("http://localhost:8000/api/job-orders");
        setJobOrders(res.data.data);
        setCurrentPage(1); // ✅ reset to first page
    } catch (error) {
        console.error("Error fetching job orders:", error);
    }
};

    const handleRemoveItem = (index) => {
    if (jobOrderItems.length === 1) {
        toast.error("At least one item must remain.")
        return;
    }
    const updatedItems = jobOrderItems.filter((_, i) => i !== index);
    setJobOrderItems(updatedItems);
};

    const [customerInfo, setCustomerInfo] = useState({
        name: '',
        paymentMode: '',
        preparedBy: '',
        status: "pending"
    });


    const handleCancelJobOrder = async () => {
        try {
            await axios.put(
                `http://localhost:8000/api/job-orders/${jobOrderToDelete}`,
                {
                    status: "cancelled"
                }
            );

            await fetchJobOrders();

            toast.success("Job order cancelled successfully!");

        } catch (error) {
            console.error(error.response?.data || error.message);
            toast.error("Failed to cancel job order");
        } finally {
            setShowDeleteJobOrderModal(false);
            setJobOrderToDelete(null);
        }
    };


    const handleOpenModal = () => {
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setShowCustomerModal(false);
        setShowReceiptModal(false);

        setJobOrderItems([
            {
                description: '',
                quantity: '',
                size: '',
                price: '',
                status: 'Pending',
            },
        ]);

        setCustomerInfo({
            name: '',
            paymentMode: '',
            preparedBy: '',
            status: 'Pending',
        });
    };

    const handleInputChange = (index, field, value) => {
        const updatedItems = [...jobOrderItems];
        updatedItems[index][field] = value;
        setJobOrderItems(updatedItems);
    };

    const handleAddMore = () => {
        if (jobOrderItems.length >= 7) return;

        setJobOrderItems([
            ...jobOrderItems,
            {
                description: "",
                quantity: 1,
                size: "",
                price: 0,
            },
        ]);
    };

    const handleSave = () => {
        const hasEmptyFields = jobOrderItems.some(
            (item) =>
                !item.description ||
                !item.quantity ||
                !item.size ||
                !item.price
        );

        if (hasEmptyFields) {
            toast.error('Fields are required.');
            return;
        }

        setShowModal(false);
        setShowCustomerModal(true);
    };

    const handleCustomerInfoChange = (field, value) => {
        setCustomerInfo((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleProceedToReceipt = () => {
        if (!customerInfo.name || !customerInfo.paymentMode) {
            toast.error('Enter customer name and mode of payment.');
            return;
        }

        setShowCustomerModal(false);
        setShowReceiptModal(true);
    };

    const getItemSubtotal = (item) => {
        const quantity = Number(item.quantity) || 0;
        const price = Number(item.price) || 0;
        return quantity * price;
    };

    const getGrandTotal = () => {
        return jobOrderItems.reduce((total, item) => total + getItemSubtotal(item), 0);
    };

    // #1
    const handleFinishTransaction = async () => {
        try {
            setLoading(true); // 🔹 START loading

            const formattedItems = jobOrderItems.map(item => ({
                description: item.description,
                quantity: Number(item.quantity),
                size: item.size,
                price: Number(item.price)
            }));

            const payload = {
                customerName: customerInfo.name,
                paymentMethod: customerInfo.paymentMode,
                preparedBy: customerInfo.preparedBy,
                status: customerInfo.status,
                items: formattedItems
            };

            const res = await axios.post(
                "http://localhost:8000/api/job-orders",
                payload
            );

            await fetchJobOrders(); // 🔥 ADD THIS

            console.log("Saved:", res.data);

            toast.success("Transaction saved successfully!");
            handleCloseModal();

        } catch (error) {
            console.error(error.response?.data || error.message);
            toast.error("Failed to save transaction");
        } finally {
            setLoading(false); // 🔹 STOP loading (always runs)
        }
    };

    // =========================//
    // VIEW MODAL FUNCTIONS     //
    // =========================//
    const handleViewJobOrder = (order) => {
        setSelectedJobOrder(order);
        setEditableJobOrder(JSON.parse(JSON.stringify(order))); // deep copy
        setIsEditing(false);
        setShowViewModal(true);
    };

    const handleCloseViewModal = () => {
            setShowViewModal(false);
            setSelectedJobOrder(null);
        };

        const handleEditChange = (field, value) => {
        setEditableJobOrder(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleItemChange = (index, field, value) => {
        const updatedItems = [...editableJobOrder.items];
        updatedItems[index][field] = value;
        
        setEditableJobOrder(prev => ({
            ...prev,
            items: updatedItems
        }));
    };

    const handleUpdateJobOrder = async () => {
        try {
            await axios.put(
                `http://localhost:8000/api/job-orders/${editableJobOrder._id}`,
                editableJobOrder
            );

            await fetchJobOrders();

            setSelectedJobOrder(editableJobOrder);
            setIsEditing(false);

            toast.success("Updated successfully");

        } catch (error) {
            console.error(error.response?.data || error.message);
            toast.error("Update failed");
        }
    };
    
    const handleRemoveExistingItem = async () => {
    try {
        setRemovingItem(true);

        const updatedItems = selectedJobOrder.items.filter(
            (_, index) => index !== itemToRemoveIndex
        );

        // prevent removing last item
        if (updatedItems.length === 0) {
            toast.error("At least one item must remain.");
            return;
        }

        const updatedTotal = updatedItems.reduce(
            (acc, item) =>
                acc + Number(item.quantity) * Number(item.price),
            0
        );

        const updatedPayload = {
            ...selectedJobOrder,
            items: updatedItems,
            totalAmount: updatedTotal,
        };

        await axios.put(
            `http://localhost:8000/api/job-orders/${selectedJobOrder._id}`,
            updatedPayload
        );

        // update local states
        setSelectedJobOrder(updatedPayload);

        setEditableJobOrder((prev) => ({
            ...prev,
            items: updatedItems,
            totalAmount: updatedTotal,
        }));

        await fetchJobOrders();

        toast.success("Item removed successfully");

    } catch (error) {
        console.error(error.response?.data || error.message);
        toast.error("Failed to remove item");
    } finally {
        setRemovingItem(false);
        setShowRemoveItemModal(false);
        setItemToRemoveIndex(null);
    }
};

    const formatDate = (date) => {
        if (!date) return "";
        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    };

    const getTotalAmounts = () => {
        return jobOrders.reduce((total, order) => {
            return total + Number(order.totalAmount || 0);
        }, 0);
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case "pending":
                return "bg-secondary";
            case "printed":
                return "bg-warning text-dark";
            case "cancelled":
                return "bg-danger";
            default:
                return "bg-secondary";
        }
    };

    const getStatusClass = (status) => {
        switch (status?.toLowerCase()) {
            case "pending":
                return "bg-secondary text-light";
            case "in progress":
                return "bg-warning text-dark";
            case "printed":
                return "bg-warning text-dark";
            case "cancelled":   
                return "bg-danger text-light";
            default:
                return "bg-secondary text-light";
        }
    };

    // 🔹 FILTER FIRST (fixes the error)
const filteredJobOrders = jobOrders.filter((order) => {
    const search = searchTerm.toLowerCase().trim();

    // Format full date
    const formattedDate = new Date(order.createdAt)
        .toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        })
        .toLowerCase();

    // Format short date
    const shortDate = new Date(order.createdAt)
        .toLocaleDateString("en-US")
        .toLowerCase();

    // Format month only
    const monthOnly = new Date(order.createdAt)
        .toLocaleDateString("en-US", {
            month: "long",
        })
        .toLowerCase();

    return (
        order.jobOrderId?.toLowerCase().includes(search) ||
        order.customerName?.toLowerCase().includes(search) ||
        order.status?.toLowerCase().includes(search) ||
        formattedDate.includes(search) ||
        shortDate.includes(search) ||
        monthOnly.includes(search)
    );
});

    // 🔹 PAGINATION AFTER FILTERING
    const indexOfLastRecord = currentPage * recordsPerPage;
    const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

    const currentRecords = filteredJobOrders.slice(indexOfFirstRecord, indexOfLastRecord);
    const totalPages = Math.ceil(filteredJobOrders.length / recordsPerPage);


const handlePrintJobOrder = async () => {
    try {
        if (!selectedJobOrder) {
            toast.success("Job order loading, try again.");
            return;
        }

        const existingPdfBytes = await fetch("/job-order-template.pdf")
            .then(res => res.arrayBuffer());

        const pdfDoc = await PDFDocument.load(existingPdfBytes);
        const page = pdfDoc.getPages()[0];

        const { height } = page.getSize();

        // ✅ SAFE TEXT
        //jo 1 customer name    
        page.drawText(selectedJobOrder.customerName || "", {
            x: 40,
            y: height - 190,
            size: 12,
        });

        //jo 2 customer name
        page.drawText(selectedJobOrder.customerName || "", {
            x: 460,
            y: height - 190,
            size: 12,
        });

        // jo 2 uppercase namee
        page.drawText(
            (selectedJobOrder.customerName || "").toUpperCase(),
            {
                x: 40,
                y: 60,
                size: 10,
            }
        );
        // jo 2 uppercase namee
        page.drawText(
            (selectedJobOrder.customerName || "").toUpperCase(),
            {
                x: 460,
                y: 60,
                size: 10,
            }
        );
        //jo 1 payment method
        page.drawText(selectedJobOrder.paymentMethod || "", {
            x: 40,
            y: height - 228,
            size: 12,
        });
        //jo 2 payment method
        page.drawText(selectedJobOrder.paymentMethod || "", {
            x: 460,
            y: height - 228,
            size: 12,
        });
        // jo 1 job order ID
        page.drawText(selectedJobOrder.jobOrderId || "", {
            x: 345,
            y: height - 130,
            size: 9,
        });
        // jo 2 job order ID
        page.drawText(selectedJobOrder.jobOrderId || "", {
            x: 765,
            y: height - 130,
            size: 9,
        });
        // jo 1
        page.drawText(formatDate(selectedJobOrder?.createdAt), {    
            x: 335,
            y: height - 147,
            size: 9,
        });
        // jo 2
        page.drawText(formatDate(selectedJobOrder?.createdAt), {    
            x: 755,
            y: height - 147,
            size: 9,
        });
        //jo 1  
        page.drawText((selectedJobOrder.preparedBy || "").toUpperCase(), 
            {
            x: 305,
            y: 64,
            size: 8,
        });
        //jo 2
        page.drawText((selectedJobOrder.preparedBy || "").toUpperCase(), 
        {
            x: 726,
            y: 64,
            size: 8,
        });

        let y = height - 160;

// ===============================
// JO COPY #1 ITEMS
// ===============================

let y1 = height - 266; // starting row position
const rowSpacing = 20; // space between rows

selectedJobOrder.items?.forEach((item) => {

    page.drawText(String(item.quantity || ""), {
        x: 40,
        y: y1,
        size: 10,
    });

    page.drawText(item.description || "", {
        x: 90,
        y: y1,
        size: 10,
    });

    page.drawText(item.size || "", {
        x: 235,
        y: y1,
        size: 10,
    });

    page.drawText(`${item.price || 0}`, {
        x: 320,
        y: y1,
        size: 9,
    });

    page.drawText(`${item.subtotal || 0}`, {
        x: 350,
        y: y1,
        size: 9,
    });

    // move NEXT ITEM downward
    y1 -= rowSpacing;
});


// ===============================
// JO COPY #2 ITEMS
// ===============================

let y2 = height - 266;

selectedJobOrder.items?.forEach((item) => {

    page.drawText(String(item.quantity || ""), {
        x: 460,
        y: y2,
        size: 10,
    });

    page.drawText(item.description || "", {
        x: 510,
        y: y2,
        size: 10,
    });

    page.drawText(item.size || "", {
        x: 660,
        y: y2,
        size: 10,
    });

    page.drawText(`${item.price || 0}`, {
        x: 740,
        y: y2,
        size: 9,
    });

    page.drawText(`${item.subtotal || 0}`, {
        x: 770,
        y: y2,
        size: 9,
    });

    // move NEXT ITEM downward
    y2 -= rowSpacing;
});
        //jo 1
        page.drawText(`${selectedJobOrder.totalAmount || 0}`, {
            x: 355,
            y: 170,
            size: 12,
        });
        //jo 2
        page.drawText(`${selectedJobOrder.totalAmount || 0}`, {
            x: 775,
            y: 170,
            size: 12,
        });

        const pdfBytes = await pdfDoc.save();

        const blob = new Blob([pdfBytes], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);

        window.open(url);

    } catch (err) {
        console.error("PRINT ERROR:", err);
    }
};

    const handleAddNewItem = async () => {
        try {
            setLoading(true);

            if (
                !newItem.description ||
                !newItem.quantity ||
                !newItem.price
            ) {
                toast.error("Please complete the item details.");
                return;
            }

            const payload = {
                description: newItem.description,
                quantity: Number(newItem.quantity),
                size: newItem.size,
                price: Number(newItem.price),
            };

            const res = await axios.put(
                `http://localhost:8000/api/job-orders/${selectedJobOrder._id}/add-item`,
                payload
            );

            console.log("Item Added:", res.data);

            await fetchJobOrders();

            setSelectedJobOrder(res.data.jobOrder);
            setEditableJobOrder(res.data.jobOrder);

            setNewItem({
                description: "",
                quantity: 1,
                size: "",
                price: 0,
            });

            setShowAddItemModal(false);

            toast.success("Item added successfully!");

        } catch (error) {
            console.error(error.response?.data || error.message);
            toast.error("Failed to add item");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div id="grid">
            <div className="navbar">
                <img className="lnu" src={logo2} width={50} />
            </div>
            <div className="sidebar">
                <img src={bigo} width={200}/>
                <hr />
                <ul className="flex">
                    <li><NavLink to="/">Job order</NavLink></li>
                    <li><NavLink to="/reports">Reports</NavLink></li>
                </ul>
            </div>

            <div className="wrapper">
                <div className="title-flex align-items-start">
                    
                    <div>
                        <h1 className="display-6 fw-bold mb-1">
                            JOB ORDER
                        </h1>

                        <p className="text-muted mb-0">
                            Manage and track customer printing job orders and transactions. 
                        </p>
                    </div>

                </div>
                <hr />
                <div className="table-container">
                    <div className="info-flex">
                        <div className="search-wrapper">
                            <input
                                type="search"
                                className="search-input-lg"
                                placeholder="Search orders..."
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(1); // reset page when searching
                                }}
                            />
                            <svg
                                className="search-icon"
                                xmlns="http://www.w3.org/2000/svg"
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                        </div>
                        <div className="metadata">
                            <p className="btn btn-outline-success btn-sm rounded-pill px-2" style={{fontSize: "12px"}}>
                                Total Job Orders:{" "}
                                <span className="fw-bold" style={{fontSize: "12px"}}>
                                    {filteredJobOrders.length}  
                                </span>
                            </p>
                            <p className="btn btn-outline-success btn-sm rounded-pill px-2" style={{fontSize: "12px"}}>
                                Job Orders Amount:{" "}
                                <span className="fw-bold" style={{fontSize: "12px"}}>
                                  ₱{getTotalAmounts().toLocaleString()}
                                </span>
                            </p>
                        </div>
                                                    <button
                                className="btn btn-primary px-4 py-2"
                                onClick={handleOpenModal}
                            >
                                + New job Order
                            </button>
                    </div>

                    <table className="table custom-joborder-table mt-5 align-middle">
                        <thead className="table-primary">
                            <tr>
                                <th className="fw-bold" scope="col">JO #</th>
                                <th className="fw-bold" scope="col">Name</th>
                                <th className="fw-bold" scope="col">Date & Time</th>
                                <th className="fw-bold" scope="col">Amount (₱)</th>
                                <th className="fw-bold" scope="col">Item</th>
                                <th className="fw-bold" scope="col">Status</th>
                                <th className="fw-bold" scope="col">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {currentRecords.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-4">
                                        No job orders found.
                                    </td>
                                </tr>
                            ) : (
                                currentRecords.map((order) => (
                                    <tr key={order._id}>
                                        <th scope="row">{order.jobOrderId}</th>

                                        <td>{order.customerName}</td>

                                        <td>
                                            {new Date(order.createdAt).toLocaleString()}
                                        </td>

                                        <td>
                                            ₱{Number(order.totalAmount).toLocaleString()}
                                        </td>

                                        <td>
                                            {order.items.length} item(s)
                                        </td>

                                        <td>
                                            <span
                                                className={`badge rounded-pill px-2 ${getStatusColor(order.status)}`}
                                                style={{ fontSize: "0.85rem" }}
                                            >
                                                {order.status || "Pending"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="d-flex align-items-center gap-2">
                                                {/* View */}
                                                <button
                                                    className="icon-action-btn"
                                                    onClick={() => handleViewJobOrder(order)}
                                                    title="View Job Order"
                                                >
                                                    <i
                                                        className="bi bi-eye text-primary"
                                                        style={{ fontSize: "1.3rem" }}
                                                    ></i>
                                                </button>

                                                {/* Print */}
                                                {order.status?.toLowerCase() !== "printed" &&
                                                    order.status?.toLowerCase() !== "cancelled" && (
                                                        <>
                                                            <button
                                                                className="icon-action-btn"
                                                                title="Print Job Order"
                                                                onClick={() => {
                                                                    setJobOrderToPrint(order);
                                                                    setShowPrintConfirmModal(true);
                                                                }}
                                                            >
                                                                <i
                                                                    className="bi bi-printer text-dark"
                                                                    style={{ fontSize: "1.3rem" }}
                                                                ></i>
                                                            </button>

                                                            {/* Cancel */}
                                                            <button
                                                                className="icon-action-btn"
                                                                title="Cancel Job Order"
                                                                onClick={() => {
                                                                    setJobOrderToDelete(order._id);
                                                                    setShowDeleteJobOrderModal(true);
                                                                }}
                                                            >
                                                                <i
                                                                    className="bi bi-x-circle text-danger"
                                                                    style={{ fontSize: "1.3rem" }}
                                                                ></i>
                                                            </button>
                                                        </>
                                                    )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                    <div className="d-flex justify-content-between align-items-center mt-3">

                        <span className="text-muted">
                            Page {currentPage} of {totalPages || 1}
                        </span>

                        <ul className="pagination pagination-sm mb-0">

                            {/* Previous */}
                            <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() => setCurrentPage(prev => prev - 1)}
                                >
                                    Previous
                                </button>
                            </li>

                            {/* Page Numbers */}
                            
                            {[...Array(totalPages)].map((_, index) => (
                                <li
                                    key={index}
                                    className={`page-item ${currentPage === index + 1 ? "active" : ""}`}
                                >
                                    <button
                                        className="page-link"
                                        onClick={() => setCurrentPage(index + 1)}
                                    >
                                        {index + 1}
                                    </button>
                                </li>
                            ))}

                            {/* Next */}
                            <li className={`page-item ${currentPage === totalPages || totalPages === 0 ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() => setCurrentPage(prev => prev + 1)}
                                >
                                    Next
                                </button>
                            </li>

                        </ul>
                    </div>
                </div>

            </div>

            {/* 1st Modal - Job Order Items */}
            {showModal && (
                <div className="custom-modal-overlay">
                    <div className="custom-modal">
                        <div className="custom-modal-header">
                <div className="d-flex align-items-center gap-3">
                    <img src={logo} width={50} alt="Logo" />
                    
                <div>
                        <h4 className="mb-1 fw-bold">New Job Order</h4>
                        <p className="text-muted mb-0 small">Fill in the order details below.</p>
                    </div>
                </div>
                            <button className="btn-close" onClick={handleCloseModal}></button>
                        </div>

                        <div className="custom-modal-body"> 
                            {jobOrderItems.map((item, index) => (
                                <div key={index} className="job-order-card mb-4">
                                    <div className="d-flex justify-content-between align-items-center mb-4">
                                        <h6 className="fw-bold mb-0">Order Item #{index + 1} (Printing press)</h6>
                                    </div>
                                    <hr />
                                    <div className="mb-3">
                                        <label className="form-label">Description</label>
                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            placeholder="Enter order description"
                                            value={item.description}
                                            onChange={(e) =>    
                                                handleInputChange(index, 'description', e.target.value)
                                            }
                                        ></textarea>
                                    </div>

                                    <div className="row g-3">
                                        <div className="col-md-4">
                                            <label className="form-label">Quantity</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                placeholder="Enter quantity"
                                                value={item.quantity}
                                                onChange={(e) =>
                                                    handleInputChange(index, 'quantity', Number(e.target.value))
                                                }   
                                            />
                                        </div>

                                        <div className="col-md-4">
                                            <label className="form-label">Size</label>

                                            <select
                                                className="form-select"
                                                value={item.selectedSize || ""}
                                                onChange={(e) => {
                                                    const value = e.target.value;

                                                    handleInputChange(index, "selectedSize", value);

                                                    if (value !== "Others") {
                                                        handleInputChange(index, "size", value);
                                                    } else {
                                                        handleInputChange(index, "size", "");
                                                    }
                                                }}
                                            >
                                                <option value="">Select size</option>
                                                <option value="A4">A4 (8.27 x 11.69)</option>
                                                <option value="Short">Short (8.5 x 11)</option>
                                                <option value="Long">Long (8.5 x 13)</option>
                                                <option value="Legal">Legal (8.5 x 14)</option>
                                                <option value="A3">A3 (11.69 x 16.54)</option>
                                                <option value="A3+">A3+ (13 x 19)</option>
                                                <option value="A5">A5 (5.83 x 8.27)</option>
                                                <option value="A6">A6 (4.13 x 5.83)</option>
                                                <option value="Others">Others</option>
                                            </select>

                                            {item.selectedSize === "Others" && (
                                                <input
                                                    type="text"
                                                    className="form-control mt-2"
                                                    placeholder="Specify size"
                                                    value={item.size}
                                                    onChange={(e) =>
                                                        handleInputChange(index, "size", e.target.value)
                                                    }
                                                />
                                            )}
                                        </div>

                                        <div className="col-md-4">
                                            <label className="form-label">Price</label>
                                            <div className="input-group">
                                                <span className="input-group-text">₱</span>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    placeholder="Enter price"
                                                    value={item.price}
                                                    onChange={(e) =>
                                                        handleInputChange(index, 'price', Number(e.target.value))
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </div>

                                <div className="mt-3 d-flex justify-content-between align-items-center">
                                    <span className="badge bg-light text-dark border px-3 py-2">
                                        Subtotal: ₱{getItemSubtotal(item).toLocaleString()}
                                    </span>
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => {
                                            setItemToDeleteIndex(index);
                                            setShowDeleteConfirmModal(true);
                                        }}
                                    >
                                        Remove
                                    </button>

                                </div>
                                </div>
                            ))}
                        </div>

                        {jobOrderItems.length >= 7 && (
                            <div className="px-4 pb-2">
                                <small className="text-danger fw-bold">
                                    MAXIMUM OF 7 ITEMS ALLOWED PER JOB ORDER
                                </small>
                            </div>
                        )}
                        <div className="custom-modal-footer">
                            <button
                                className="btn btn-outline-secondary px-4"
                                onClick={handleCloseModal}
                            >
                                Cancel
                            </button>

                            <button
                                className="btn btn-outline-dark px-4"
                                onClick={handleAddMore}
                                disabled={jobOrderItems.length >= 7}
                            >
                                {jobOrderItems.length >= 7
                                    ? "Maximum Items Reached"
                                    : "Add item"}
                            </button>

                            <button
                                className="btn btn-primary px-4"
                                onClick={handleSave}
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 2nd Modal - Customer Info */}
            {showCustomerModal && (
                <div className="custom-modal-overlay">
                    <div className="custom-modal customer-modal-sm">  
                        <div className="custom-modal-header"> 
                            <div className="d-flex align-items-center gap-3">
                                <img src={logo} width={50} alt="Logo" className="rounded" />

                                <div className="lh-sm">
                                    <h4 className="mb-1 fw-bold">Customer Information</h4>
                                    <p className="text-muted mb-0 small">Enter customer and payment details.</p>
                                </div>
                            </div>
                            <button className="btn-close" onClick={handleCloseModal}></button>
                        </div>

                        <div className="custom-modal-body">
                            <div className="mb-4">
                                <label className="form-label fw-semibold">Customer Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter customer name"
                                    value={customerInfo.name}
                                    onChange={(e) => handleCustomerInfoChange('name', e.target.value)}
                                />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Mode of Payment</label>
                                <select
                                    className="form-select"
                                    value={customerInfo.paymentMode}
                                    onChange={(e) => handleCustomerInfoChange('paymentMode', e.target.value)}
                                >
                                    <option value="">Select payment mode</option>
                                    <option value="Cash">Cash</option>
                                    <option value="PPMP">PPMP</option>
                                    <option value="Charge to admin">Charge to admin</option>
                                </select>
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Prepared by</label>
                                <select
                                    className="form-select"
                                    value={customerInfo.preparedBy}
                                    onChange={(e) => handleCustomerInfoChange('preparedBy', e.target.value)}
                                >
                                    <option value="">JO prepared by</option>
                                    <option value="Macoi Estolano">Macoi Estolano</option>
                                    <option value="Edsel Cadavis">Edsel Cadavis</option>
                                    <option value="Jovert Espino">Jovert Espino</option>
                                    <option value="Maureen Alfonso">Maureen Kaye Alfonso</option>
                                    <option value="Wendel">Wendel Palencia</option>
                                </select>
                            </div>
                        </div>

                        <div className="custom-modal-footer">
                            <button
                                className="btn btn-outline-secondary px-4"
                                onClick={() => {
                                    setShowCustomerModal(false);
                                    setShowModal(true);
                                }}
                            >
                                Back
                            </button>
                            <button className="btn btn-dark px-4" onClick={handleProceedToReceipt}>
                                Continue
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 3rd Modal - Receipt */}
            {showReceiptModal && (
                <div className="custom-modal-overlay">
                    <div className="custom-modal">
                        <div className="custom-modal-header">
                            <div className="d-flex align-items-center gap-3">
                                <img src={logo} width={50} alt="Logo" className="rounded" />

                                <div className="lh-sm">
                                    <h4 className="mb-1 fw-bold">Receipt Preview</h4>
                                    <p className="text-muted mb-0 small">Review the transaction before finalizing.</p>
                                </div>
                            </div>
                            <button className="btn-close" onClick={handleCloseModal}></button>
                        </div>

                        <div className="custom-modal-body">
                            <div className="receipt-box">
                                <div className="receipt-top text-center mb-4">
                                    <h5 className="fw-bold mb-1">Job Order Receipt</h5>
                                    <p className="mb-1 text-muted">
                                        Customer: <span className="fw-semibold text-dark">{customerInfo.name}</span>
                                    </p>
                                    <p className="mb-0 text-muted">
                                        Payment Mode: <span className="fw-semibold text-dark">{customerInfo.paymentMode}</span>
                                    </p>
                                </div>

                                <div className="table-responsive">
                                    <table
                                        className="table table-bordered align-middle"
                                        style={{
                                            border: "2px solid #212529",
                                        }}
                                    >
                                        <thead className="table-dark">
                                            <tr>
                                                <th className="border border-dark">Description</th>
                                                <th className="border border-dark">Size</th>
                                                <th className="border border-dark">Qty</th>
                                                <th className="border border-dark">Price</th>
                                                <th className="border border-dark">Subtotal</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {jobOrderItems.map((item, index) => (
                                                <tr key={index}>
                                                    <td className="border border-dark">{item.description}</td>

                                                    <td className="border border-dark">
                                                        {item.size}
                                                    </td>

                                                    <td className="border border-dark">
                                                        {item.quantity}
                                                    </td>

                                                    <td className="border border-dark">
                                                        ₱{Number(item.price).toLocaleString()}
                                                    </td>

                                                    <td className="fw-semibold border border-dark">
                                                        ₱{getItemSubtotal(item).toLocaleString()}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="receipt-total-box mt-4">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <span className="fw-semibold fs-5">Total Amount:</span>
                                        <span className="fw-bold fs-4">₱{getGrandTotal().toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>  

                        <div className="custom-modal-footer">
                            <button
                                className="btn btn-outline-secondary px-4"
                                onClick={() => {
                                    setShowReceiptModal(false);
                                    setShowCustomerModal(true);
                                }}
                            >
                                Back
                            </button>
                            <button
                                className="btn btn-dark px-4"
                                onClick={handleFinishTransaction}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Saving...
                                    </>
                                ) : (
                                    "Confirm & Finish"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}


            {/* 4th Modal - View Job Order */}
            {/* {showViewModal && selectedJobOrder && (
                <div className="custom-modal-overlay">
                    <div className="custom-modal">
                        <div className="custom-modal-header">
                            <div className="d-flex align-items-center gap-3">
                                <img src={logo} width={50} alt="Logo" className="rounded" />

                                <div className="lh-sm">
                                    <h4 className="mb-1 fw-bold">Job Order Details</h4>
                                    <p className="text-muted mb-0 small">
                                        Review the selected job order information.
                                    </p>
                                </div>
                            </div>

                            <button className="btn-close" onClick={handleCloseViewModal}></button>
                        </div>

                        <div className="custom-modal-body">
                            <div className="receipt-box">
                                <div className="row g-3 mb-4">
                                    <div className="col-md-6">
                                        <div className="border rounded-3 p-3 bg-light">
                                            <small className="text-muted d-block">Job Order No.</small>
                                            <span className="fw-semibold">{selectedJobOrder.jobOrderId}</span>
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="border rounded-3 p-3 bg-light">
                                            <small className="text-muted d-block">Date</small>
                                            <span className="fw-semibold">
                                                {new Date(selectedJobOrder.createdAt).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="border rounded-3 p-3 bg-light">
                                            <small className="text-muted d-block">Customer Name</small>
                                            {isEditing ? (
                                                <input
                                                    className="form-control"
                                                    value={editableJobOrder.customerName}
                                                    onChange={(e) =>
                                                        handleEditChange("customerName", e.target.value)
                                                    }
                                                />
                                            ) : (
                                                <span className="fw-semibold">
                                                    {selectedJobOrder.customerName}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="border rounded-3 p-3 bg-light">
                                            <small className="text-muted d-block">Mode of Payment</small>
                                            {isEditing ? (
                                                <select
                                                    className="form-select"
                                                    value={editableJobOrder.paymentMethod}
                                                    onChange={(e) =>
                                                        handleEditChange("paymentMethod", e.target.value)
                                                    }
                                                >
                                                    <option value="Cash">Cash</option>
                                                    <option value="PPMP">PPMP</option>
                                                    <option value="Charge to admin">Charge to admin</option>
                                                </select>
                                            ) : (
                                                <span className="fw-semibold">
                                                    {selectedJobOrder.paymentMethod}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                    <div className="border rounded-3 p-3 border-primary">
                                        <small className="text-muted d-block">Prepared By</small>

                                        {isEditing ? (
                                            <select
                                                className="form-select"
                                                value={editableJobOrder.preparedBy || ""}
                                                onChange={(e) =>
                                                    handleEditChange("preparedBy", e.target.value)
                                                }
                                            >
                                                <option value="">Select preparer</option>
                                                <option value="Macoi">Macoi</option>
                                                <option value="Eds">Eds</option>
                                                <option value="Jobert">Jobert</option>
                                                <option value="Mau">Mau</option>
                                                <option value="Wendel">Wendel</option>
                                            </select>
                                        ) : (
                                            <span className="fw-semibold">
                                                {selectedJobOrder.preparedBy || "—"}
                                            </span>
                                        )}
                                    </div>
                                    </div>
                                    <div className="col-md-6">
                                    <div className="border rounded-3 p-3 bg-light">
                                        <small className="text-muted d-block">Status</small>

                                        {isEditing ? (
                                            <select
                                                className="form-select"
                                                value={editableJobOrder.status || "pending"}
                                                onChange={(e) =>
                                                    handleEditChange("status", e.target.value)
                                                }
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="printed">Printed</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        ) : (
                                            <span
                                                className={`badge px-3 py-2 ${getStatusClass(
                                                    selectedJobOrder.status
                                                )}`}
                                                style={{ fontSize: "0.9rem", width: "fit-content" }}
                                            >
                                                {selectedJobOrder.status || "pending"}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                </div>

                                <div className="table-responsive">
                                    <table className="table table-bordered align-middle">
                                        <thead className="table-light">
                                            <tr>
                                                <th>Description</th>
                                                <th>Quantity</th>
                                                <th>Size</th>
                                                <th>Price</th>
                                                <th>Subtotal</th>
                                                <th width="120">Remove Item</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {(isEditing
                                                ? editableJobOrder.items
                                                : selectedJobOrder.items
                                            ).map((item, index) => (
                                                <tr key={index}>
                                                    <td>
                                                        {isEditing ? (
                                                            <input
                                                                className="form-control"
                                                                value={item.description}
                                                                onChange={(e) =>
                                                                    handleItemChange(
                                                                        index,
                                                                        "description",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            item.description
                                                        )}
                                                    </td>

                                                    <td>
                                                        {isEditing ? (
                                                            <input
                                                                type="number"
                                                                className="form-control"
                                                                value={item.quantity}
                                                                onChange={(e) =>
                                                                    handleItemChange(
                                                                        index,
                                                                        "quantity",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            item.quantity
                                                        )}
                                                    </td>

                                                    <td>
                                                        {isEditing ? (
                                                            <input
                                                                className="form-control"
                                                                value={item.size}
                                                                onChange={(e) =>
                                                                    handleItemChange(
                                                                        index,
                                                                        "size",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            item.size
                                                        )}
                                                    </td>

                                                    <td>
                                                        {isEditing ? (
                                                            <input
                                                                type="number"
                                                                className="form-control"
                                                                value={item.price}
                                                                onChange={(e) =>
                                                                    handleItemChange(
                                                                        index,
                                                                        "price",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            `₱${Number(item.price).toLocaleString()}`
                                                        )}
                                                    </td>

                                                    <td className="fw-semibold">
                                                        ₱{Number(item.quantity * item.price).toLocaleString()}
                                                    </td>

                                                    <td className="text-center">
                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            disabled={selectedJobOrder.items.length <= 1}
                                                            onClick={() => {
                                                                setItemToRemoveIndex(index);
                                                                setShowRemoveItemModal(true);
                                                            }}
                                                        >
                                                            Remove
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="row g-3 mt-3">
                                    <div className="col-md-6">
                                        <div className="border rounded-3 p-3">
                                            <small className="text-muted d-block">Total Items</small>
                                            <span className="fw-bold fs-5">
                                                {(isEditing
                                                    ? editableJobOrder.items
                                                    : selectedJobOrder.items
                                                ).length}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="border rounded-3 p-3 bg-primary text-white">
                                            <small className="d-block opacity-75">Total Price</small>
                                            <span className="fw-bold fs-4">
                                                ₱
                                                {(
                                                    isEditing
                                                        ? editableJobOrder.items.reduce(
                                                            (acc, item) =>
                                                                acc +
                                                                Number(item.quantity) *
                                                                    Number(item.price),
                                                            0
                                                        )
                                                        : selectedJobOrder.totalAmount
                                                ).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="custom-modal-footer">
                            {isEditing ? (
                                <>
                                    <button
                                        className="btn btn-outline-secondary px-4"
                                        onClick={() => setIsEditing(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        className="btn btn-primary px-4"
                                        onClick={handleUpdateJobOrder}
                                    >
                                        Save Changes
                                    </button>
                                </>
                            ) : (
                                <button
                                    className="btn btn-outline-dark px-4"
                                    onClick={() => setIsEditing(true)}
                                >
                                    Edit
                                </button>
                            )}

                            <button onClick={handlePrintJobOrder} className="btn btn-dark px-4">
                                Print
                            </button>
                        </div>
                    </div>
                </div>
            )} */}

            {showViewModal && selectedJobOrder && (
                <div className="custom-modal-overlay">
                    <div className="custom-modal">
                        <div className="custom-modal-header">
                            <div className="d-flex align-items-center gap-3">
                                <img src={logo} width={50} alt="Logo" className="rounded" />

                                <div className="lh-sm">
                                    <h4 className="mb-1 fw-bold">Job Order Details</h4>
                                    <p className="text-muted mb-0 small">
                                        Review the selected job order information.
                                    </p>
                                </div>
                            </div>

                            <button className="btn-close" onClick={handleCloseViewModal}></button>
                        </div>

                        <div className="custom-modal-body">
                            <div className="receipt-box">
                                <div className="row g-3 mb-4">
                                    <div className="col-md-6">
                                        <div className="border rounded-3 p-3 bg-light">
                                            <small className="text-muted d-block">Job Order No.</small>
                                            <span className="fw-semibold">{selectedJobOrder.jobOrderId}</span>
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="border rounded-3 p-3 bg-light">
                                            <small className="text-muted d-block">Date</small>
                                            <span className="fw-semibold">
                                                {new Date(selectedJobOrder.createdAt).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="border rounded-3 p-3 bg-light">
                                            <small className="text-muted d-block">Customer Name</small>
                                            {isEditing ? (
                                                <input
                                                    className="form-control"
                                                    value={editableJobOrder.customerName}
                                                    onChange={(e) =>
                                                        handleEditChange("customerName", e.target.value)
                                                    }
                                                />
                                            ) : (
                                                <span className="fw-semibold">
                                                    {selectedJobOrder.customerName}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="border rounded-3 p-3 bg-light">
                                            <small className="text-muted d-block">Mode of Payment</small>
                                            {isEditing ? (
                                                <select
                                                    className="form-select"
                                                    value={editableJobOrder.paymentMethod}
                                                    onChange={(e) =>
                                                        handleEditChange("paymentMethod", e.target.value)
                                                    }
                                                >
                                                    <option value="Cash">Cash</option>
                                                    <option value="PPMP">PPMP</option>
                                                    <option value="Charge to admin">Charge to admin</option>
                                                </select>
                                            ) : (
                                                <span className="fw-semibold">
                                                    {selectedJobOrder.paymentMethod}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                    <div className="border rounded-3 p-3 border-primary">
                                        <small className="text-muted d-block">Prepared By</small>

                                        {isEditing ? (
                                            <select
                                                className="form-select"
                                                value={editableJobOrder.preparedBy || ""}
                                                onChange={(e) =>
                                                    handleEditChange("preparedBy", e.target.value)
                                                }
                                            >
                                                <option value="">Select preparer</option>
                                                <option value="Macoi Estolano">Macoi Estolano</option>
                                                <option value="Edsel Cadavis">Edsel Cadavis</option>
                                                <option value="Jovert Espino">Jovert Espino</option>
                                                <option value="Maureen Alfonso">Maureen Alfonso</option>    
                                                <option value="Wendel Palencia">Wendel Palencia</option>
                                            </select>
                                        ) : (
                                            <span className="fw-semibold">
                                                {selectedJobOrder.preparedBy || "—"}
                                            </span>
                                        )}
                                    </div>
                                    </div>
                                    <div className="col-md-6">
                                    <div className="border rounded-3 p-3 bg-light">
                                        <small className="text-muted d-block">Status</small>

                                        {isEditing ? (
                                            <select
                                                className="form-select"
                                                value={editableJobOrder.status || "pending"}
                                                onChange={(e) =>
                                                    handleEditChange("status", e.target.value)
                                                }
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="printed">Printed</option>
                                            </select>
                                        ) : (
                                            <span
                                                className={`badge px-3 py-2 ${getStatusClass(
                                                    selectedJobOrder.status
                                                )}`}
                                                style={{ fontSize: "0.9rem", width: "fit-content" }}
                                            >
                                                {selectedJobOrder.status || "pending"}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                </div>

                                <div className="table-responsive">
                                    <table className="table table-bordered align-middle">
                                        <thead className="table-light">
                                            <tr>
                                                <th>Description</th>
                                                <th>Quantity</th>
                                                <th>Size</th>
                                                <th>Price</th>
                                                <th>Subtotal</th>
                                                <th width="120">Remove Item</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {(isEditing
                                                ? editableJobOrder.items
                                                : selectedJobOrder.items
                                            ).map((item, index) => (
                                                <tr key={index}>
                                                    <td>
                                                        {isEditing ? (
                                                            <input
                                                                className="form-control"
                                                                value={item.description}
                                                                onChange={(e) =>
                                                                    handleItemChange(
                                                                        index,
                                                                        "description",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            item.description
                                                        )}
                                                    </td>

                                                    <td>
                                                        {isEditing ? (
                                                            <input
                                                                type="number"
                                                                className="form-control"
                                                                value={item.quantity}
                                                                onChange={(e) =>
                                                                    handleItemChange(
                                                                        index,
                                                                        "quantity",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            item.quantity
                                                        )}
                                                    </td>

                                                    <td>
                                                        {isEditing ? (
                                                            <input
                                                                className="form-control"
                                                                value={item.size}
                                                                onChange={(e) =>
                                                                    handleItemChange(
                                                                        index,
                                                                        "size",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            item.size
                                                        )}
                                                    </td>

                                                    <td>
                                                        {isEditing ? (
                                                            <input
                                                                type="number"
                                                                className="form-control"
                                                                value={item.price}
                                                                onChange={(e) =>
                                                                    handleItemChange(
                                                                        index,
                                                                        "price",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            `₱${Number(item.price).toLocaleString()}`
                                                        )}
                                                    </td>

                                                    <td className="fw-semibold">
                                                        ₱{Number(item.quantity * item.price).toLocaleString()}
                                                    </td>

                                                    <td className="text-center">
                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            disabled={
                                                                selectedJobOrder.items.length <= 1 ||
                                                                selectedJobOrder.status?.toLowerCase() === "printed"
                                                            }
                                                            onClick={() => {
                                                                setItemToRemoveIndex(index);
                                                                setShowRemoveItemModal(true);
                                                            }}
                                                        >
                                                            {selectedJobOrder.status?.toLowerCase() === "printed"
                                                                ? "Locked"
                                                                : "Remove"}
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                
                                <div>
                                    <button
                                        className="btn btn-success d-flex align-items-center gap-2 btn-sm"
                                        onClick={() => setShowAddItemConfirmModal(true)}
                                    >
                                        <FaPlus />
                                        Add Item
                                    </button>
                                </div>

                                <div className="row g-3 mt-3">
                                    <div className="col-md-6">
                                        <div className="border rounded-3 p-3">
                                            <small className="text-muted d-block">Total Items</small>
                                            <span className="fw-bold fs-5">
                                                {(isEditing
                                                    ? editableJobOrder.items
                                                    : selectedJobOrder.items
                                                ).length}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="border rounded-3 p-3 bg-primary text-white">
                                            <small className="d-block opacity-75">Total Price</small>
                                            <span className="fw-bold fs-4">
                                                ₱
                                                {(
                                                    isEditing
                                                        ? editableJobOrder.items.reduce(
                                                            (acc, item) =>
                                                                acc +
                                                                Number(item.quantity) *
                                                                    Number(item.price),
                                                            0
                                                        )
                                                        : selectedJobOrder.totalAmount
                                                ).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="custom-modal-footer">

                            {selectedJobOrder.status?.toLowerCase() !== "printed" && (
                                <>
                                    {isEditing ? (
                                        <>
                                            <button
                                                className="btn btn-outline-secondary px-4"
                                                onClick={() => setShowCancelEditModal(true)}
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                className="btn btn-primary px-4"
                                                onClick={() => setShowSaveConfirmModal(true)}
                                            >
                                                Save Changes
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            className="btn btn-outline-dark px-4"
                                            onClick={() => setIsEditing(true)}
                                        >
                                            Edit
                                        </button>
                                    )}
                                </>
                            )}

                            <button
                                onClick={handlePrintJobOrder}
                                className="btn btn-dark px-4"
                            >
                                Print
                            </button>

                        </div>
                    </div>
                </div>
            )}
            {/* confirm deletion */}
            {/* Delete Confirmation Modal */}
            {showDeleteConfirmModal && (
                <div className="custom-modal-overlay">
                    <div className="custom-modal small-modal">
                        <div className="custom-modal-header">
                            <h5 className="mb-0 fw-bold">Confirm Deletion</h5>
                            <button
                                className="btn-close"
                                onClick={() => setShowDeleteConfirmModal(false)}
                            ></button>
                        </div>
                        <div className="custom-modal-body">
                            <p>Are you sure you want to remove this item?</p>
                        </div>
                        <div className="custom-modal-footer">
                            <button
                                className="btn btn-outline-secondary px-4"
                                onClick={() => setShowDeleteConfirmModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn btn-danger px-4"
                                onClick={() => {
                                    handleRemoveItem(itemToDeleteIndex);
                                    setShowDeleteConfirmModal(false);
                                }}
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* CANCEL JOB ORDER MODAL */}
            {showDeleteJobOrderModal && (
                <div className="custom-modal-overlay">
                    <div className="custom-modal small-modal">
                        <div className="custom-modal-header">
                            <h5 className="mb-0 fw-bold">Cancel Job Order</h5>

                            <button
                                className="btn-close"
                                onClick={() => setShowDeleteJobOrderModal(false)}
                            ></button>
                        </div>

                        <div className="custom-modal-body">
                            <p>
                                Are you sure you want to cancel this job order?
                            </p>
                        </div>

                        <div className="custom-modal-footer">
                            <button
                                className="btn btn-outline-secondary px-4"
                                onClick={() => setShowDeleteJobOrderModal(false)}
                            >
                                Back
                            </button>

                            <button
                                className="btn btn-danger px-4"
                                onClick={handleCancelJobOrder}
                            >
                                Confirm Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}


            {/* REMOVE ITEM CONFIRMATION MODAL */}
            {showRemoveItemModal && (
                <div className="custom-modal-overlay">
                    <div className="custom-modal small-modal">
                        <div className="custom-modal-header">
                            <h5 className="mb-0 fw-bold">Remove Item</h5>

                            <button
                                className="btn-close"
                                onClick={() => setShowRemoveItemModal(false)}
                            ></button>
                        </div>

                        <div className="custom-modal-body">
                            <p>
                                Are you sure you want to remove this item from the job order?
                            </p>
                        </div>

                        <div className="custom-modal-footer">
                            <button
                                className="btn btn-outline-secondary px-4"
                                onClick={() => setShowRemoveItemModal(false)}
                            >
                                Cancel
                            </button>

                            <button
                                className="btn btn-danger px-4"
                                onClick={handleRemoveExistingItem}
                                disabled={removingItem}
                            >
                                {removingItem ? "Removing..." : "Confirm"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* SAVE CONFIRMATION MODAL */}
            {showSaveConfirmModal && (
                <div className="custom-modal-overlay">
                    <div
                        className="custom-modal"
                        style={{ maxWidth: "420px" }}
                    >
                        <div className="custom-modal-header">
                            <h5 className="mb-0 fw-bold">Confirm Save</h5>

                            <button
                                className="btn-close"
                                onClick={() => setShowSaveConfirmModal(false)}
                            ></button>
                        </div>

                        <div className="custom-modal-body text-center py-4">
                            <p className="mb-0">
                                Are you sure you want to save the changes made to this job order?
                            </p>
                        </div>

                        <div className="custom-modal-footer">
                            <button
                                className="btn btn-outline-secondary"
                                onClick={() => setShowSaveConfirmModal(false)}
                            >
                                No
                            </button>

                            <button
                                className="btn btn-primary"
                                onClick={() => {
                                    handleUpdateJobOrder();
                                    setShowSaveConfirmModal(false);
                                }}
                            >
                                Yes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* CANCEL EDIT CONFIRMATION MODAL */}
            {showCancelEditModal && (
                <div className="custom-modal-overlay">
                    <div
                        className="custom-modal"
                        style={{ maxWidth: "420px" }}
                    >
                        <div className="custom-modal-header">
                            <h5 className="mb-0 fw-bold">Discard Changes</h5>

                            <button
                                className="btn-close"
                                onClick={() => setShowCancelEditModal(false)}
                            ></button>
                        </div>

                        <div className="custom-modal-body text-center py-4">
                            <p className="mb-0">
                                Are you sure you want to cancel editing? Unsaved changes will be lost.
                            </p>
                        </div>

                        <div className="custom-modal-footer">
                            <button
                                className="btn btn-outline-secondary"
                                onClick={() => setShowCancelEditModal(false)}
                            >
                                Continue Editing
                            </button>

                            <button
                                className="btn btn-danger"
                                onClick={() => {
                                    setIsEditing(false);
                                    setEditableJobOrder(selectedJobOrder);
                                    setShowCancelEditModal(false);
                                }}
                            >
                                Discard Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showAddItemConfirmModal && (
                <div className="custom-modal-overlay">
                    <div
                        className="custom-modal"
                        style={{ maxWidth: "420px" }}
                    >
                        <div className="custom-modal-header">
                            <h5 className="mb-0 fw-bold">Add New Item</h5>

                            <button
                                className="btn-close"
                                onClick={() => setShowAddItemConfirmModal(false)}
                            ></button>
                        </div>

                        <div className="custom-modal-body text-center py-4">
                            <p className="mb-0">
                                Do you want to add a new item to this job order?
                            </p>
                        </div>

                        <div className="custom-modal-footer">
                            <button
                                className="btn btn-outline-secondary"
                                onClick={() => setShowAddItemConfirmModal(false)}
                            >
                                No
                            </button>

                            <button
                                className="btn btn-primary"
                                onClick={() => {
                                    setShowAddItemConfirmModal(false);
                                    setShowAddItemModal(true);
                                }}
                            >
                                Yes
                            </button>
                        </div>
                    </div>
                </div>
            )}  

            {showAddItemModal && (
                <div className="custom-modal-overlay">
                    <div
                        className="custom-modal"
                        style={{ maxWidth: "550px" }}
                    >
                        <div className="custom-modal-header">
                            <div>
                                <h5 className="mb-1 fw-bold">Add New Item</h5>

                                <small className="text-muted">
                                    Enter the new item details.
                                </small>
                            </div>

                            <button
                                className="btn-close"
                                onClick={() => setShowAddItemModal(false)}
                            ></button>
                        </div>

                        <div className="custom-modal-body">
                            <div className="row g-3">
                                <div className="col-12">
                                    <label className="form-label">
                                        Description
                                    </label>

                                    <input
                                        type="text"
                                        className="form-control"
                                        value={newItem.description}
                                        onChange={(e) =>
                                            setNewItem({
                                                ...newItem,
                                                description: e.target.value,
                                            })
                                        }
                                    />
                                </div>

                                <div className="col-md-4">
                                    <label className="form-label">
                                        Quantity
                                    </label>

                                    <input
                                        type="number"
                                        className="form-control"
                                        value={newItem.quantity}
                                        onChange={(e) =>
                                            setNewItem({
                                                ...newItem,
                                                quantity: Number(e.target.value),
                                            })
                                        }
                                    />
                                </div>

                                <div className="col-md-4">
                                    <label className="form-label">
                                        Size
                                    </label>

                                    <input
                                        type="text"
                                        className="form-control"
                                        value={newItem.size}
                                        onChange={(e) =>
                                            setNewItem({
                                                ...newItem,
                                                size: e.target.value,
                                            })
                                        }
                                    />
                                </div>

                                <div className="col-md-4">
                                    <label className="form-label">
                                        Price
                                    </label>

                                    <input
                                        type="number"
                                        className="form-control"
                                        value={newItem.price}
                                        onChange={(e) =>
                                            setNewItem({
                                                ...newItem,
                                                price: Number(e.target.value),
                                            })
                                        }
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="custom-modal-footer">
                            <button
                                className="btn btn-outline-secondary"
                                onClick={() => setShowAddItemModal(false)}
                            >
                                Cancel
                            </button>

                            <button
                                className="btn btn-primary"
                                onClick={handleAddNewItem}
                            >
                                Add Item
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            {showPrintConfirmModal && (
                <div className="custom-modal-overlay">
                    <div
                        className="custom-modal"
                        style={{ maxWidth: "420px" }}
                    >
                        <div className="custom-modal-header">
                            <h5 className="fw-bold mb-0">
                                Confirm Print
                            </h5>

                            <button
                                className="btn-close"
                                onClick={() => {
                                    setShowPrintConfirmModal(false);
                                    setJobOrderToPrint(null);
                                }}
                            ></button>
                        </div>

                        <div className="custom-modal-body">
                            <p className="mb-0 text-muted">
                                Are you sure you want to print this job order?
                            </p>
                        </div>

                        <div className="custom-modal-footer">
                            <button
                                className="btn btn-outline-secondary"
                                onClick={() => {
                                    setShowPrintConfirmModal(false);
                                    setJobOrderToPrint(null);
                                }}
                            >
                                Cancel
                            </button>

                            <button
                                className="btn btn-dark"
                                onClick={async () => {
                                    try {
                                        setSelectedJobOrder(jobOrderToPrint);

                                        await handlePrintJobOrder(jobOrderToPrint);

                                        setShowPrintConfirmModal(false);
                                        setJobOrderToPrint(null);
                                    } catch (error) {
                                        console.error(error);
                                    }
                                }}
                            >
                                Confirm Print
                            </button>
                        </div>
                    </div>
                </div>
            )}         
        </div>
    );
};

export default JobOrder;
