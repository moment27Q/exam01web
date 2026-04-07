const express = require('express');
const path = require('path');
const axios = require('axios');

const app = express();

// ⚠️ SOLO si tienes problema de certificado
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

// Middleware
app.use(express.json());

// 🔥 SERVIR HTML (CLAVE)
app.use(express.static(path.join(__dirname)));

// Rutas API
const itemsRoutes = require('./routes/itemsRoutes');
app.use('/items', itemsRoutes);

// 🔹 API externa
app.get('/usuarios', async (req, res) => {
    try {
        const response = await axios.get('https://jsonplaceholder.typicode.com/users');
        let data = response.data;

        if (req.query.city) {
            data = data.filter(user =>
                user.address.city.toLowerCase() === req.query.city.toLowerCase()
            );
        }

        if (req.query.name) {
            data = data.filter(user =>
                user.name.toLowerCase().includes(req.query.name.toLowerCase())
            );
        }

        if (req.query.simple === 'true') {
            data = data.map(user => ({
                nombre: user.name,
                email: user.email
            }));
        }

        res.json(data);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: "Error al consumir API externa" });
    }
});

// ❌ IMPORTANTE: NO pongas app.get('/')

// Servidor
app.listen(3000, () => {
    console.log("Servidor en http://localhost:3000");
});