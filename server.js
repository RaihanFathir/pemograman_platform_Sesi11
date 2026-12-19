const express = require('express');
const tarifController = require('./controllers/tarifController');
const logging = require('./middleware/logging');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(logging);  

app.use('/api/tarif', tarifController);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});