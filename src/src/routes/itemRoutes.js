const express = require('express');
const router = express.Router();
const upload = require('../midllewares/upload');
const itemControllers = require('../controllers/itemControllers');

router.get('/', (req, res, next) => itemControllers.getItems(req, res, next));
router.post('/', upload.single('image'), (req, res, next) =>
  itemControllers.createItem(req, res, next)
);
router.put('/:id', upload.single('image'), (req, res, next) =>
  itemControllers.updateItem(req, res, next)
);
router.delete('/:id', (req, res, next) => itemControllers.deleteItem(req, res, next));

module.exports = router;