const express = require('express');
const router = express.Router();
const {
    createInvoice,
    getAllInvoices,
    payInvoice,
    deleteInvoice
} = require('../controllers/billingController');

router.post('/create', createInvoice);
router.get('/all', getAllInvoices);
router.put('/pay/:id', payInvoice); // مسار مخصص للدفع
router.delete('/delete/:id', deleteInvoice);

module.exports = router;