const express = require('express');
const cors = require('cors');
const metricsRouter = require('./routes/metrics');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/figma', metricsRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log(`Backend listening ${PORT}`));
