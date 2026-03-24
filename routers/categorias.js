const express = require('express');
const router = express.Router();

// 📦 DATABASE - Categorias de Sorvete
const categoriasSorvete = [
  { id: 1, nome: 'Cremoso', descricao: 'Sorvetes com textura cremosa e rica.' },
  { id: 2, nome: 'Frutado', descricao: 'Sorvetes feitos com frutas frescas.' },
  { id: 3, nome: 'Vegano', descricao: 'Sorvetes sem ingredientes de origem animal.' },
  { id: 4, nome: 'Sem Lactose', descricao: 'Sorvetes para intolerantes à lactose.' }
];

// 🔧 FUNÇÕES AUXILIARES
function getCategorias() {
  return categoriasSorvete;
}

function getCategoriaById(id) {
  return categoriasSorvete.find(c => c.id === parseInt(id));
}

function addCategoria(categoria) {
  const novaCategoria = {
    id: categoriasSorvete.length > 0 
      ? Math.max(...categoriasSorvete.map(c => c.id)) + 1 
      : 1,
    ...categoria
  };
  categoriasSorvete.push(novaCategoria);
  return novaCategoria;
}

function updateCategoria(id, dadosAtualizados) {
  const index = categoriasSorvete.findIndex(c => c.id === parseInt(id));
  if (index !== -1) {
    categoriasSorvete[index] = { 
      id: parseInt(id), 
      ...dadosAtualizados 
    };
    return categoriasSorvete[index];
  }
  return null;
}

function deleteCategoria(id) {
  const index = categoriasSorvete.findIndex(c => c.id === parseInt(id));
  if (index !== -1) {
    categoriasSorvete.splice(index, 1);
    return true;
  }
  return false;
}

// 📖 ROTAS

/**
 * GET / - Retorna todas as categorias
 */
router.get('/', (req, res) => {
  try {
    res.json(getCategorias());
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao obter categorias' });
  }
});

/**
 * GET /categorias/:id - Retorna uma categoria específica
 */
router.get('/categorias/:id', (req, res) => {
  try {
    const categoria = getCategoriaById(req.params.id);
    
    if (!categoria) {
      return res.status(404).json({ erro: 'Categoria não encontrada' });
    }
    
    res.json(categoria);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao obter categoria' });
  }
});

/**
 * POST /categorias - Cria uma nova categoria
 * Body: { nome, descricao }
 */
router.post('/categorias', (req, res) => {
  try {
    const { nome, descricao } = req.body;
    
    if (!nome) {
      return res.status(400).json({ erro: 'Nome da categoria é obrigatório.' });
    }
    
    const novaCategoria = addCategoria({ nome, descricao });
    res.status(201).json(novaCategoria);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao criar categoria' });
  }
});

/**
 * PUT /categorias/:id - Atualiza uma categoria
 * Body: { nome, descricao }
 */
router.put('/categorias/:id', (req, res) => {
  try {
    const { nome, descricao } = req.body;
    
    const categoriaAtualizada = updateCategoria(req.params.id, { 
      nome, 
      descricao 
    });
    
    if (!categoriaAtualizada) {
      return res.status(404).json({ erro: 'Categoria não encontrada' });
    }
    
    res.json(categoriaAtualizada);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao atualizar categoria' });
  }
});

/**
 * DELETE /categorias/:id - Deleta uma categoria
 */
router.delete('/categorias/:id', (req, res) => {
  try {
    const deletada = deleteCategoria(req.params.id);
    
    if (!deletada) {
      return res.status(404).json({ erro: 'Categoria não encontrada' });
    }
    
    res.status(204).send();
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao deletar categoria' });
  }
});

module.exports = router;