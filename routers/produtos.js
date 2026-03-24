const express = require('express');
const router = express.Router();

// 📦 DATABASE - Produtos da Sorveteria
const produtosSorveteria = [
  { id: 1, nome: 'Casquinha de Chocolate Belga', categoria: 'Cremoso', preco: 15.00 },
  { id: 2, nome: 'Casquinha de Flocos', categoria: 'Cremoso', preco: 15.00 },
  { id: 3, nome: 'Casquinha de Baunilha', categoria: 'Cremoso', preco: 15.00 },
  { id: 5, nome: 'Casquinha de Morango Orgânico', categoria: 'Frutado', preco: 12.00 },
  { id: 6, nome: 'Casquinha de Coco Orgânico', categoria: 'Frutado', preco: 12.00 },
  { id: 7, nome: 'Casquinha de Abacaxi Orgânico', categoria: 'Frutado', preco: 12.00 },
  { id: 8, nome: 'Casquinha de Manga Orgânico', categoria: 'Frutado', preco: 12.00 },
  { id: 9, nome: 'Sorvete Vegano de Açaí', categoria: 'Vegano', preco: 20.00 },
  { id: 10, nome: 'Sorvete Vegano de Chocolate', categoria: 'Vegano', preco: 20.00 },
  { id: 11, nome: 'Pote Sem Lactose de Napolitano', categoria: 'Sem Lactose', preco: 30.00 },
  { id: 12, nome: 'Pote Sem Lactose de Morango', categoria: 'Sem Lactose', preco: 30.00 },
  { id: 13, nome: 'Pote Sem Lactose de Chocolate', categoria: 'Sem Lactose', preco: 30.00 }
];

// 🔧 FUNÇÕES AUXILIARES
function getProdutos() {
  return produtosSorveteria;
}

function getProdutosPorCategoria(categoria) {
  return produtosSorveteria.filter(p => 
    p.categoria.toLowerCase() === categoria.toLowerCase()
  );
}

function getProdutoById(id) {
  return produtosSorveteria.find(p => p.id === parseInt(id));
}

function addProduto(produto) {
  const novoProduto = {
    id: produtosSorveteria.length > 0 
      ? Math.max(...produtosSorveteria.map(p => p.id)) + 1 
      : 1,
    ...produto
  };
  produtosSorveteria.push(novoProduto);
  return novoProduto;
}

function updateProduto(id, dadosAtualizados) {
  const index = produtosSorveteria.findIndex(p => p.id === parseInt(id));
  if (index !== -1) {
    produtosSorveteria[index] = { 
      id: parseInt(id), 
      ...dadosAtualizados 
    };
    return produtosSorveteria[index];
  }
  return null;
}

function deleteProduto(id) {
  const index = produtosSorveteria.findIndex(p => p.id === parseInt(id));
  if (index !== -1) {
    produtosSorveteria.splice(index, 1);
    return true;
  }
  return false;
}

// 📖 ROTAS

/**
 * GET /produtos - Retorna todos os produtos
 * Query params: categoria (opcional)
 */
router.get('/produtos', (req, res) => {
  try {
    const { categoria } = req.query;
    
    if (categoria) {
      const produtos = getProdutosPorCategoria(categoria);
      return res.json(produtos);
    }
    
    res.json(getProdutos());
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao obter produtos' });
  }
});

/**
 * GET /produtos/:id - Retorna um produto específico
 */
router.get('/produtos/:id', (req, res) => {
  try {
    const produto = getProdutoById(req.params.id);
    
    if (!produto) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    
    res.json(produto);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao obter produto' });
  }
});

/**
 * POST /produtos - Cria um novo produto
 * Body: { nome, preco, categoria }
 */
router.post('/produtos', (req, res) => {
  try {
    const { nome, preco, categoria } = req.body;
    
    // Validação
    if (!nome || !preco || !categoria) {
      return res.status(400).json({ 
        erro: 'Nome, preço e categoria são obrigatórios.' 
      });
    }
    
    const novoProduto = addProduto({ nome, preco, categoria });
    res.status(201).json(novoProduto);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao criar produto' });
  }
});

/**
 * PUT /produtos/:id - Atualiza um produto existente
 * Body: { nome, preco, categoria }
 */
router.put('/produtos/:id', (req, res) => {
  try {
    const { nome, preco, categoria } = req.body;
    
    const produtoAtualizado = updateProduto(req.params.id, { 
      nome, 
      preco, 
      categoria 
    });
    
    if (!produtoAtualizado) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    
    res.json(produtoAtualizado);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao atualizar produto' });
  }
});

/**
 * DELETE /produtos/:id - Delete um produto
 */
router.delete('/produtos/:id', (req, res) => {
  try {
    const deletado = deleteProduto(req.params.id);
    
    if (!deletado) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    
    res.status(204).send();
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao deletar produto' });
  }
});

module.exports = router;