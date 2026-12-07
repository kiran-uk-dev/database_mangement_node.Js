
const express = require('express');

const app = express();

const tableRoutes = require('./routes/tableRoute');

app.use(express.json());

app.use(express.static('public'));


app.use('/api', tableRoutes);

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
