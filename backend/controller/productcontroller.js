const Product = require('../models/product');
const cloudinary = require('../config/coludinary');


const getproducts = async (req, res) => {
    try{
        const products = await Product.find();
        res.json(products);
        
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const getProductById = async (req, res) => {
    try{
        const product = await Product.findById(req.params.id);
        if(!product){
            return res.status(404).json({ message: 'Product not found' });
        } 
        else{
            res.json(product);
                }  
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }       

};

const createProduct = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'Product image is required' });
    }

    try{
        const { name, description, price, category, stock } = req.body;
        const result = await cloudinary.uploader.upload(req.file.path);
        const product = new Product({
            name,
            description,
            category,
            price,
            stock,  
            imageURL: result.secure_url
        });
        const savedProduct = await product.save();
        res.status(201).json(savedProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const updateProduct = async (req, res) => {
    try{
        const { name, description, price, category, stock } = req.body;  
        const product = await Product.findById(req.params.id);  
        if(product){
            if (name !== undefined) product.name = name;
            if (description !== undefined) product.description = description;
            if (price !== undefined) product.price = price;
            if (category !== undefined) product.category = category;
            if (stock !== undefined) product.stock = stock;
            if(req.file){
                const result = await cloudinary.uploader.upload(req.file.path);
                product.imageURL = result.secure_url;
            }
            const updatedProduct=await product.save();
            res.json(updatedProduct);
        }
        else {
            res.status(404).json({ message: 'Product not found' });
        }   
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }           

};

const deleteProduct = async (req, res) => {
    try{
        const product = await Product.findById(req.params.id);
        if(product){
            await product.deleteOne();
            res.json({ message: 'Product removed' });
        }
        else{   
            res.status(404).json({ message: 'Product not found' });
        }       
    }   
    catch (error) { 
        res.status(500).json({ message: error.message });
    }

}


module.exports = { getproducts, createProduct, getProductById, updateProduct, deleteProduct };