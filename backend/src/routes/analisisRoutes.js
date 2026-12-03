const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/authMiddleware');
const { 
    obtenerClima,
    registrarAnalisis, 
    obtenerHistorial, 
    obtenerCompatibilidadZona,
    eliminarAnalisis
} = require('../controllers/analisisController');

router.get('/clima', obtenerClima);
router.get('/compatibilidad', obtenerCompatibilidadZona);

// Rutas privadas protegidas por JWT
router.post('/', verificarToken, registrarAnalisis);
router.get('/', verificarToken, obtenerHistorial);
router.delete('/:id', verificarToken, eliminarAnalisis);

module.exports = router;