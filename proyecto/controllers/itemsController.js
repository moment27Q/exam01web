const fs = require('fs');
const path = './data/items.json';
const axios = require('axios');

// Leer datos
const readData = () => {
    const data = fs.readFileSync(path);
    return JSON.parse(data);
};

// Guardar datos
const writeData = (data) => {
    fs.writeFileSync(path, JSON.stringify(data, null, 2));
};

exports.getAll = async (req, res) => {
    try {
        let items = readData();

        // Si el JSON está vacío, cargar desde API
        if (items.length === 0) {
            const response = await axios.get('https://jsonplaceholder.typicode.com/users');

            items = response.data.map(user => ({
                id: user.id,
                nombre: user.name,
                descripcion: user.email
            }));

            writeData(items); // 🔥 guardar en JSON
        }

        res.json(items);

    } catch (error) {
        res.status(500).json({ error: "Error al obtener datos" });
    }
};
// GET /items/:id
exports.getById = (req, res) => {
    const items = readData();
    const item = items.find(i => i.id == req.params.id);

    if (!item) {
        return res.status(404).json({ error: "No encontrado" });
    }

    res.json(item);
};

// POST /items
exports.createItem = (req, res) => {
    const { nombre, descripcion } = req.body;

    if (!nombre || !descripcion) {
        return res.status(400).json({ error: "Datos inválidos" });
    }

    const items = readData();

    const newItem = {
        id: items.length + 1,
        nombre,
        descripcion
    };

    items.push(newItem);
    writeData(items);

    res.status(201).json(newItem);
};

// PUT /items/:id
exports.updateItem = (req, res) => {
    const { nombre, descripcion } = req.body;
    const items = readData();

    const index = items.findIndex(i => i.id == req.params.id);

    if (index === -1) {
        return res.status(404).json({ error: "No encontrado" });
    }

    if (!nombre || !descripcion) {
        return res.status(400).json({ error: "Datos inválidos" });
    }

    items[index] = {
        id: parseInt(req.params.id),
        nombre,
        descripcion
    };

    writeData(items);

    res.json(items[index]);
};

// DELETE /items/:id
exports.deleteItem = (req, res) => {
    let items = readData();

    const filtered = items.filter(i => i.id != req.params.id);

    if (items.length === filtered.length) {
        return res.status(404).json({ error: "No encontrado" });
    }

    writeData(filtered);

    res.json({ mensaje: "Eliminado correctamente" });
};