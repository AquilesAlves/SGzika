const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const SGP_URL = process.env.SGP_URL;
const auth = {
  username: process.env.SGP_USERNAME,
  password: process.env.SGP_PASSWORD
};

// Rota de teste
app.get('/', (req, res) => {
  res.json({ status: 'Servidor rodando!' });
});

// Lista todos os produtos (dados fake por enquanto)
app.get('/produtos', async (req, res) => {
  const produtosFake = [
    { id: 1, codigo: "ONT001", produto: "ONT ZTE F601", valor_custo: 80, valor_venda: 0 },
    { id: 2, codigo: "ONT002", produto: "ONT ZTE F660", valor_custo: 120, valor_venda: 0 },
    { id: 3, codigo: "ONT003", produto: "ONT Huawei EG8141A5", valor_custo: 110, valor_venda: 0 },
    { id: 4, codigo: "ONT004", produto: "ONT NOKIA", valor_custo: 95, valor_venda: 0 },
  ];
  res.json(produtosFake);
});

app.listen(process.env.PORT, () => {
  console.log(`Servidor rodando em http://localhost:${process.env.PORT}`);
});