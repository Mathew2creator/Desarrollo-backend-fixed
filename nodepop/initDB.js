#!/usr/bin/env node
'use strict';

const mongoose = require('mongoose');
const Product = require('./models/product');
const User = require('./models/user');

// Conectar a MongoDB
mongoose.connect('mongodb://localhost:27017/nodepop', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'Error de conexión:'));
db.once('open', async function() {
  console.log('Conectado a MongoDB');
  
  try {
    // Limpiar colecciones existentes
    await Product.deleteMany({});
    await User.deleteMany({});
    console.log('Colecciones limpiadas');

    // Crear usuarios de ejemplo
    const users = await User.create([
      { username: 'admin', password: '123456' },
      { username: 'user1', password: 'password123' },
      { username: 'user2', password: 'securepass' }
    ]);
    console.log(`Creados ${users.length} usuarios`);

    // Crear productos de ejemplo
    const products = await Product.create([
      {
        name: 'iPhone 15 Pro',
        owner: users[0]._id,
        price: 1199.99,
        image: 'iphone15pro.jpg',
        tags: ['electronics', 'mobile', 'apple']
      },
      {
        name: 'MacBook Air M3',
        owner: users[0]._id,
        price: 1299.99,
        image: 'macbookair.jpg',
        tags: ['electronics', 'laptop', 'apple']
      },
      {
        name: 'Samsung Galaxy S24',
        owner: users[1]._id,
        price: 899.99,
        image: 'galaxys24.jpg',
        tags: ['electronics', 'mobile', 'samsung']
      },
      {
        name: 'Sony PlayStation 5',
        owner: users[1]._id,
        price: 499.99,
        image: 'ps5.jpg',
        tags: ['gaming', 'console', 'sony']
      },
      {
        name: 'Nintendo Switch OLED',
        owner: users[2]._id,
        price: 349.99,
        image: 'switcholed.jpg',
        tags: ['gaming', 'console', 'nintendo']
      },
      {
        name: 'iPad Pro 12.9',
        owner: users[2]._id,
        price: 1099.99,
        image: 'ipadpro.jpg',
        tags: ['electronics', 'tablet', 'apple']
      }
    ]);

    console.log(`Creados ${products.length} productos`);
    console.log('Base de datos inicializada correctamente');
    
    // Mostrar resumen
    console.log('\n--- RESUMEN DE DATOS ---');
    console.log('Usuarios:', users.map(u => u.username).join(', '));
    console.log('Productos:', products.map(p => p.name).join(', '));
    
    process.exit(0);
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
    process.exit(1);
  }
});
