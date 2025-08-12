const express = require('express');
const router = express.Router();
const Product = require('../models/product');
const User = require('../models/user');

// GET /api/products - Obtener todos los productos
router.get('/', async (req, res, next) => {
  try {
    const { name, price, tags, limit, skip, sort } = req.query;
    
    // Construir filtro
    const filter = {};
    if (name) filter.name = new RegExp(name, 'i');
    if (price) filter.price = { $lte: parseFloat(price) };
    if (tags) filter.tags = { $in: tags.split(',') };

    // Opciones de paginación
    const options = {
      limit: parseInt(limit) || 10,
      skip: parseInt(skip) || 0,
      sort: sort || { createdAt: -1 }
    };

    const products = await Product.find(filter)
      .populate('owner', 'username')
      .limit(options.limit)
      .skip(options.skip)
      .sort(options.sort);

    const total = await Product.countDocuments(filter);

    res.json({
      success: true,
      data: products,
      pagination: {
        total,
        limit: options.limit,
        skip: options.skip,
        pages: Math.ceil(total / options.limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/products/:id - Obtener un producto por ID
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('owner', 'username');
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/products - Crear un nuevo producto
router.post('/', async (req, res, next) => {
  try {
    const { name, owner, price, image, tags } = req.body;

    // Validar datos requeridos
    if (!name || !owner || !price) {
      return res.status(400).json({
        success: false,
        message: 'Los campos name, owner y price son requeridos'
      });
    }

    // Verificar que el usuario existe
    const user = await User.findById(owner);
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    const product = new Product({
      name,
      owner,
      price: parseFloat(price),
      image,
      tags: tags || []
    });

    const savedProduct = await product.save();
    await savedProduct.populate('owner', 'username');

    res.status(201).json({
      success: true,
      data: savedProduct,
      message: 'Producto creado exitosamente'
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/products/:id - Actualizar un producto
router.put('/:id', async (req, res, next) => {
  try {
    const { name, owner, price, image, tags } = req.body;

    // Verificar que el producto existe
    const existingProduct = await Product.findById(req.params.id);
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    // Si se proporciona owner, verificar que existe
    if (owner) {
      const user = await User.findById(owner);
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name,
        owner,
        price: price ? parseFloat(price) : undefined,
        image,
        tags
      },
      { new: true, runValidators: true }
    ).populate('owner', 'username');

    res.json({
      success: true,
      data: updatedProduct,
      message: 'Producto actualizado exitosamente'
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/products/:id - Eliminar un producto
router.delete('/:id', async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Producto eliminado exitosamente',
      data: product
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/products/tags/:tag - Buscar productos por tag
router.get('/tags/:tag', async (req, res, next) => {
  try {
    const { tag } = req.params;
    const products = await Product.find({ tags: tag })
      .populate('owner', 'username');

    res.json({
      success: true,
      data: products,
      count: products.length
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
