const express = require('express');
const router = express.Router();
const protect = require('../middleware/authmiddlerware');
const admin = require('../middleware/adminmiddleware');
const { getproducts, createProduct, getProductById, updateProduct, deleteProduct } = require('../controller/productcontroller');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });


router.route('/')
    .get(getproducts)
    .post(protect, admin, upload.single('image'), createProduct);
router.route('/:id')
    .get(getProductById)
    .put(protect, admin, upload.single('image'), updateProduct)
    .delete(protect, admin, deleteProduct);


module.exports = router;