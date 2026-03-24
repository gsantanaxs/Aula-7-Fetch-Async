const express = require('express');
const app = express();

// 📦 IMPORTS - Routers
const categoriasRouter = require('./routers/categorias');
const produtosRouter = require('./routers/produtos');

// ⚙️ MIDDLEWARES
app.use(express.json());
app.use(express.static('.')); // Servir arquivos estáticos (HTML, CSS, JS)

// 📖 ROTAS
app.use(categoriasRouter);
app.use(produtosRouter);

// 🏠 ROTA INICIAL
app.get('/', (req, res) => {
  res.send('Bem-vindo à Sorveteria Artesanal! Confira nossas categorias e produtos.');
});

// ❌ TRATAMENTO DE ERROS GLOBAL
app.use((err, req, res, next) => {
  console.error('Erro:', err.message);
  res.status(500).json({ 
    erro: 'Erro interno do servidor',
    mensagem: err.message 
  });
});

// 🚀 INICIAR SERVIDOR
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════════════╗
  ║  🍦 Sorveteria Artesanal                       ║
  ║  Servidor rodando em:                          ║
  ║  http://localhost:${PORT}                     ║
  ║                                                ║
  ║  API Endpoints:                                ║
  ║  - GET  /            (categorias)              ║
  ║  - GET  /produtos    (todos os produtos)       ║
  ║  - POST /produtos    (criar produto)           ║
  ║  - PUT  /produtos/:id (atualizar)              ║
  ║  - DELETE /produtos/:id (deletar)              ║
  ╚════════════════════════════════════════════════╝
  `)
});