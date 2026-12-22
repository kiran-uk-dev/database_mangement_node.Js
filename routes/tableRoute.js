
const express = require('express');

const router = express.Router();

const {
    createTable,
    getTables,
    deleteTable,
    getTableRecords,
    addRecord
} = require('../controllers/tableController');

router.post('/tables', createTable);

router.get('/tables', getTables);

router.delete('/tables/:tableName', deleteTable);
router.get('/tables/:tableName/records', getTableRecords);
router.post('/tables/:tableName/records', addRecord);

module.exports = router;
