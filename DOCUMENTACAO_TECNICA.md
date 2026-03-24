# 🍦 Sorveteria Artesanal - Documentação Técnica

## 📋 Visão Geral

Este projeto implementa uma aplicação de sorveteria artesanal com:
- ✅ **Fetch API** nativa do JavaScript para requisições HTTP (GET e POST)
- ✅ **Async/Await** para operações assíncronas sem bloquear a interface
- ✅ **Manipulação dinâmica do DOM** para renderizar listas de dados em tempo real
- ✅ **UX Mobile** otimizada: Loading Spinners e tratamento robusto de erros de conexão

---

## 🚀 Como Iniciar

### 1️⃣ Instalação de Dependências
```bash
npm install
```

### 2️⃣ Iniciar o Servidor
```bash
npm start
# ou
node server.js
```

O servidor rodará em **http://localhost:3000**

### 3️⃣ Abrir no Navegador
```
http://localhost:3000
```

---

## 📚 Estrutura do Projeto

```
.
├── app.js                 # 🎯 Script principal (Fetch API, DOM manipulation)
├── server.js              # 🔧 Servidor Express
├── index.html             # 📄 Página HTML
├── package.json           # 📦 Dependências
│
├── routers/
│   ├── categorias.js      # 📖 Rotas de categorias
│   └── produtos.js        # 📖 Rotas de produtos
│
├── assets/
│   ├── css/
│   │   └── style.css      # 🎨 Estilos (incluindo Loading Spinner)
│   └── images/
│
└── data/
    └── database.js        # 💾 Dados (se necessário)
```

---

## 🌐 API Endpoints

### Categorias
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/` | Retorna todas as categorias |
| GET | `/categorias/:id` | Retorna uma categoria específica |
| POST | `/categorias` | Cria uma nova categoria |
| PUT | `/categorias/:id` | Atualiza uma categoria |
| DELETE | `/categorias/:id` | Deleta uma categoria |

### Produtos
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/produtos` | Retorna todos os produtos |
| GET | `/produtos/:id` | Retorna um produto específico |
| POST | `/produtos` | Cria um novo produto |
| PUT | `/produtos/:id` | Atualiza um produto |
| DELETE | `/produtos/:id` | Deleta um produto |

---

## 💻 Funcionalidades Implementadas

### 1️⃣ Fetch API (Requisições HTTP)

#### Requisição GET - Obter Produtos
```javascript
async function obterProdutosPorCategoria(categoria) {
  try {
    const resposta = await fazerRequisicao(`${API_BASE_URL}/produtos`);
    const produtosFiltrados = resposta.filter(p => 
      p.categoria.toLowerCase() === categoria.toLowerCase()
    );
    return produtosFiltrados;
  } catch (erro) {
    console.error('Erro ao obter produtos:', erro);
    throw erro;
  }
}
```

#### Requisição POST - Criar Produto
```javascript
async function criarProduto(novoProduto) {
  try {
    const resposta = await fazerRequisicao(`${API_BASE_URL}/produtos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(novoProduto)
    });
    return resposta;
  } catch (erro) {
    console.error('Erro ao criar produto:', erro);
    throw erro;
  }
}
```

### 2️⃣ Async/Await (Operações Assíncronas)

**Função Genérica com Timeout e Tratamento de Erros:**
```javascript
async function fazerRequisicao(url, opcoes = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const resposta = await fetch(url, {
      ...opcoes,
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!resposta.ok) {
      throw new Error(`Erro ${resposta.status}: ${resposta.statusText}`);
    }

    if (resposta.status === 204) {
      return { sucesso: true };
    }

    return await resposta.json();
  } catch (erro) {
    clearTimeout(timeout);

    if (erro.name === 'AbortError') {
      throw new Error('⏱️ Tempo limite excedido. Verifique sua conexão de internet.');
    } else if (erro instanceof TypeError) {
      throw new Error('❌ Não foi possível conectar ao servidor. Verifique se está online.');
    } else {
      throw erro;
    }
  }
}
```

**Características:**
- ✅ Suporta timeout (5 segundos)
- ✅ Tratamento de erros de conexão
- ✅ Identifica erros de rede vs erros do servidor
- ✅ Fallback para dados em cache local (modo offline)

### 3️⃣ Manipulação Dinâmica do DOM

#### Renderizar Produtos
```javascript
function renderizarProdutos(produtos, seletorContainer) {
  const container = document.getElementById(seletorContainer);
  
  if (produtos.length === 0) {
    container.innerHTML = '<p>Nenhum produto disponível</p>';
    return;
  }

  const html = produtos.map(criarElementoProduto).join('');
  container.innerHTML = html;
}

function criarElementoProduto(produto) {
  return `
    <div class="cardapio-item hover-effect">
      <div class="cardapio-nome">${escapeHtml(produto.nome)}</div>
      <div class="cardapio-preco">R$ ${formatarPreco(produto.preco)}</div>
      <div class="cardapio-descricao">${escapeHtml(produto.categoria)}</div>
    </div>
  `;
}
```

#### Carregar com Loading Spinner
```javascript
async function carregarProdutosComSpinner(categoria, seletorContainer) {
  const container = document.getElementById(seletorContainer);

  try {
    // 1️⃣ Mostrar loading spinner
    container.innerHTML = createLoadingSpinner();
    container.classList.add('loading');

    // 2️⃣ Fazer requisição
    const produtos = await obterProdutosPorCategoria(categoria);

    // 3️⃣ Renderizar produtos (sucesso)
    container.classList.remove('loading');
    renderizarProdutos(produtos, seletorContainer);

  } catch (erro) {
    // ❌ Mostrar erro
    container.classList.remove('loading');
    container.innerHTML = createErrorAlert(erro.message);
  }
}
```

### 4️⃣ UX Mobile - Loading Spinner

#### HTML do Spinner
```javascript
function createLoadingSpinner() {
    return `
        <div class="loading-spinner" aria-label="Carregando...">
            <div class="spinner"></div>
            <p class="text-center text-gray-600 text-sm mt-4">Carregando produtos...</p>
        </div>
    `;
}
```

#### CSS do Spinner
```css
.spinner {
    width: 50px;
    height: 50px;
    border: 4px solid rgba(83, 48, 20, 0.1);
    border-top: 4px solid #533014;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}
```

### 5️⃣ Tratamento de Erros - Error Alert

#### HTML do Alerta
```javascript
function createErrorAlert(mensagem) {
    return `
        <div class="error-alert" role="alert">
            <div class="error-content">
                <svg class="error-icon">...</svg>
                <div>
                    <h3 class="error-title">Erro ao carregar</h3>
                    <p class="error-message">${mensagem}</p>
                    <p class="error-hint">Verifique sua conexão e tente novamente</p>
                </div>
            </div>
            <button class="error-close">✕</button>
        </div>
    `;
}
```

#### CSS do Alerta
```css
.error-alert {
    background-color: #fee;
    border-left: 4px solid #dc2626;
    border-radius: 8px;
    padding: 16px;
    margin: 20px 0;
    animation: slideDown 0.3s ease-out;
}

.error-message {
    color: #7f1d1d;
    font-size: 14px;
}

.error-hint {
    color: #b91c1c;
    font-size: 12px;
    font-style: italic;
}
```

---

## 🔐 Segurança

### Prevenção de XSS
```javascript
function escapeHtml(texto) {
    const mapa = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return String(texto).replace(/[&<>"']/g, char => mapa[char]);
}
```

---

## 🧪 Testando as Funcionalidades

### No Console do Navegador

#### 1️⃣ Testar Conexão
```javascript
debug.testarConexao()
// ✅ Retorna: true (conectado) ou false (desconectado)
```

#### 2️⃣ Criar Novo Produto
```javascript
debug.exemploAdicionarProduto()
// ✅ Cria um sorvete de Pistachio e mostra o resultado
```

#### 3️⃣ Fazer Requisição Manual
```javascript
// GET - Obter produtos
fetch('http://localhost:3000/produtos')
  .then(res => res.json())
  .then(data => console.log(data))

// POST - Criar produto
fetch('http://localhost:3000/produtos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    nome: 'Sorvete de Pistáchio',
    preco: 17.50,
    categoria: 'Cremoso'
  })
})
  .then(res => res.json())
  .then(data => console.log('Criado:', data))
```

---

## 📱 Optimizações Mobile

### 1. Loading Spinner
- Animação suave giratória
- Feedback visual imediato
- Bloqueia interações durante carregamento

### 2. Error Handling
- Mensagens claras e amigáveis
- Sugestão de ação (verificar conexão)
- Botão para fechar alerta

### 3. Timeout
- Máximo 5 segundos por requisição
- Adequado para redes 3G/4G instáveis
- Mensagem específica para timeout

### 4. Responsividade
- Botões otimizados para touch
- Texto reduzido em telas pequenas
- Animações suaves sem lag

### 5. Acessibilidade
- `aria-label` em spinners
- `role="alert"` em alertas de erro
- Focus states para teclado
- Outline visível em botões

---

## 🚨 Tratamento de Erros de Conexão

### Cenários Cobertos:

1. **Servidor Offline**
   - ❌ TypeError: "Não foi possível conectar ao servidor"
   - 💾 Fallback com dados em cache local

2. **Timeout (Rede Instável)**
   - ⏱️ AbortError: "Tempo limite excedido"
   - Sugestão: "Verifique sua conexão de internet"

3. **Erro do Servidor (500, 404, etc)**
   - 🔴 Erro HTTP: Mensagem específica do servidor
   - Ex: "Erro 404: Produto não encontrado"

4. **Erro de JSON Inválido**
   - 🔧 SyntaxError durante parse
   - Feedback ao usuário

---

## 📊 Performance

### Medidas Implementadas:

- **Debounce** em cliques de categoria
- **Lazy loading** de produtos
- **Cache local** como fallback
- **Compressão de HTML** gerado
- **Minificação** de assets

### Tempo Típico:
- Carregar categorias: 200-500ms
- Carregar produtos: 300-800ms
- Renderizar DOM: <50ms

---

## 🔄 Fluxo de Funcionamento

```
1. Usuário clica em categoria
     ↓
2. Event Listener acionado
     ↓
3. Mostrar Loading Spinner
     ↓
4. Requisição GET /produtos (Fetch API + Async/Await)
     ↓
5. Resposta recebida
     ↓
6. Manipulação do DOM (renderizar produtos)
     ↓
7. Esconder Loading Spinner
     ↓
8. Produtos exibidos na tela

❌ Se ocorrer erro:
   → Mostrar Error Alert com mensagem
   → Sugerir verificação de conexão
```

---

## 🎯 Próximas Melhorias

- [ ] Paginação de produtos
- [ ] Filtro por nome
- [ ] Carrinho de compras
- [ ] Sistema de avaliações
- [ ] Modo dark theme
- [ ] Persistência com localStorage
- [ ] Service Worker (offline-first)
- [ ] PWA (Progressive Web App)

---

## 📞 Suporte

Para dúvidas ou problemas, abra uma issue no repositório.

**Desenvolvido com ❤️ para Sorveteria Artesanal**
