const db = require('../utils/database');

const allowedTypes = {
    STRING: 'VARCHAR(255)',
    INTEGER: 'INT',
    BOOLEAN: 'BOOLEAN',
    JSON: 'JSON',
    DOUBLE: 'DOUBLE'
}
function validName(name) {
    return typeof name === 'string' &&
        /^[a-zA-Z][a-zA-Z0-9_]*$/.test(name);
}

const createTable = async(req,res)=>{
    try{
       const {tableName, fields} = req.body;
       if(!validName(tableName) || !Array.isArray(fields) || fields.length === 0){
        return res.status(400).send('Invalid table or fields');
       }
      const fieldNames = new Set();
      for (const field of fields) {
            if (!validName(field.name) ||
                !allowedTypes[field.type] ||
                field.name.toLowerCase() === 'id' ||
                fieldNames.has(field.name.toLowerCase())) {
                return res.status(400).send('Invalid or duplicate field');
            }

            fieldNames.add(field.name.toLowerCase());
        }
        const columns = fields.map(field =>{
            return `\`${field.name}\`${allowedTypes[field.type]}`;
        });
        const query = `CREATE TABLE \`${tableName}\`(
        id INT AUTO_INCREMENT PRIMARY KEY,
        ${columns.join(', ')}
        )`;
        await db.query(query);

        res.status(201).send('table created successfully');
    }
    catch(error){
       console.log(error);
        res.status(500).send('Error creating table');
    }
}


const getTables = async (req, res) => {
    try {
        const [tables] = await db.query('SHOW TABLES');

        res.status(200).json(tables);

    } catch (error) {
        console.log(error);
        res.status(500).send('Error fetching tables');
    }
};


const deleteTable = async (req, res) => {
    try {
        const { tableName } = req.params;

        if (!validName(tableName)) {
            return res.status(400).send('Invalid table name');
        }

        const [tables] = await db.query('SHOW TABLES');

        const exists = tables.some(table =>
            Object.values(table)[0] === tableName
        );

        if (!exists) {
            return res.status(404).send('Table not found');
        }

        await db.query(`DROP TABLE \`${tableName}\``);

        res.status(200).send('Table deleted successfully');

    } catch (error) {
        console.log(error);
        res.status(500).send('Error deleting table');
    }
};

const addRecord = async (req, res) => {
    try {
        const { tableName } = req.params;
        const data = req.body;

        if (!validName(tableName)) {
            return res.status(400).send('Invalid table name');
        }

  
        const [tables] = await db.query('SHOW TABLES');

        const exists = tables.some(table =>
            Object.values(table)[0] === tableName
        );

        if (!exists) {
            return res.status(404).send('Table not found');
        }

    
        const [columns] = await db.query(
            `DESCRIBE \`${tableName}\``
        );

        const allowedFields = columns.map(col => col.Field);

        const fieldNames = Object.keys(data);

      
        if (
            fieldNames.length === 0 ||
            fieldNames.some(field =>
                !validName(field) ||
                !allowedFields.includes(field) ||
                field === 'id'
            )
        ) {
            return res.status(400).send('Invalid table or fields');
        }

        const columnNames = fieldNames
            .map(field => `\`${field}\``)
            .join(', ');

        const placeholders = fieldNames.map(() => '?').join(', ');

        const values = fieldNames.map(field => data[field]);

        const query = `INSERT INTO \`${tableName}\`
            (${columnNames})
            VALUES (${placeholders})`;

        await db.query(query, values);

        res.status(201).json({
            message: 'Record added successfully'
        });

    } catch (error) {
        console.log(error);
        res.status(500).send('Error adding record');
    }
};


module.exports = {
    createTable,
    getTables,
    deleteTable,
   addRecord
}