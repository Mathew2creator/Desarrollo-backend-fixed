const express = require('express');
const router = express.Router();
const User = require('../models/user');

// GET /users - Obtener todos los usuarios
router.get('/', async (req, res, next) => {
  try {
    const users = await User.find({}, 'username createdAt');
    res.json({
      success: true,
      data: users,
      count: users.length
    });
  } catch (error) {
    next(error);
  }
});

// GET /users/:id - Obtener un usuario por ID
router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id, 'username createdAt');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
});

// POST /users - Crear un nuevo usuario
router.post('/', async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Los campos username y password son requeridos'
      });
    }

    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'El nombre de usuario ya existe'
      });
    }

    const user = new User({ username, password });
    const savedUser = await user.save();

    res.status(201).json({
      success: true,
      data: {
        id: savedUser._id,
        username: savedUser.username,
        createdAt: savedUser.createdAt
      },
      message: 'Usuario creado exitosamente'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
