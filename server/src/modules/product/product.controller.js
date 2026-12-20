const { ObjectId } = require("mongodb");
const productService = require("./product.service");
const { validateCreateProduct } = require("./product.validation");

const createProduct = async (req, res, next) => {
  try {
    const { error, value } = validateCreateProduct(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.details.map((detail) => detail.message)
      });
    }

    const result = await productService.createProduct(value);

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      productId: result.insertedId
    });

  } catch (error) {
    next(error);
  }
};

const getAllProducts = async (req, res, next) => {
  try {
    const products = await productService.getAllProducts();

    return res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    next(error);
  }
};
const getProductById = async(req,res,next)=>{
  try{
    const id=req.params.id;
    if(!ObjectId.isValid(id)){
      return res.status(400).json({
        success:false,
        message:"Product ID is required"
      })
    }
    const product = await productService.getProductById(id);
    if(!product){
      return res.status(404).json({
        success:false,
        message:"Product not found"
      })
    }
   return res.status(200).json({
      success:true,
      product
    })      
  }
  catch(error){
    next(error);
  }
}

const updateProduct = async(req,res,next)=>{
  try{
    const id = req.params.id;
    if(!ObjectId.isValid(id)){
      return res.status(400).json({
        success:false,
        message:"Invalid product ID format"
      })
    }
     
    const productData = req.body;
    const updatedProduct = await productService.updateProduct(id,productData);

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct
    }); 

  }
  catch(error){
    next(error);
  }
}
module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct
};