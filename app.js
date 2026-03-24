/**
 * SORVETERIA ARTESANAL - App de Gerenciamento de Produtos
 * 
 * Funcionalidades implementadas:
 * ✅ Fetch API para requisições HTTP (GET e POST)
 * ✅ Async/Await para operações assíncronas
 * ✅ Manipulação dinâmica do DOM
 * ✅ Loading Spinners para melhor UX Mobile
 * ✅ Tratamento robusto de erros de conexão
 */

// ============================================
// 🔧 CONFIGURAÇÃO
// ============================================

const API_BASE_URL = 'http://localhost:3000';

// Timeout para requisições (em ms)
const REQUEST_TIMEOUT = 5000;

// ============================================
// 📱 LOADING SPINNER - UX Mobile
// ============================================

function createLoadingSpinner() {
    return `
        <div class="loading-spinner" aria-label="Carregando...">
            <div class="spinner"></div>
            <p class="text-center text-gray-600 text-sm mt-4">Carregando produtos...</p>
        </div>
    `;
}

function createErrorAlert(mensagem) {
    return `
        <div class="error-alert" role="alert">
            <div class="error-content">
                <svg class="error-icon" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
                </svg>
                <div>
                    <h3 class="error-title">Erro ao carregar</h3>
                    <p class="error-message">${mensagem}</p>
                    <p class="error-hint">Verifique sua conexão e tente novamente</p>
                </div>
            </div>
            <button class="error-close" onclick="this.parentElement.remove()">✕</button>
        </div>
    `;
}

// ============================================
// 🌐 REQUISIÇÕES COM FETCH API
// ============================================

/**
 * Requisição genérica com handling automático de erros e timeout
 * @param {string} url - URL da requisição
 * @param {object} opcoes - Opções do fetch
 * @returns {Promise<any>} - Resposta em JSON
 */
async function fazerRequisicao(url, opcoes = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
        const resposta = await fetch(url, {
            ...opcoes,
            signal: controller.signal
        });

        clearTimeout(timeout);

        // Verifica se a resposta tem status de sucesso
        if (!resposta.ok) {
            throw new Error(`Erro ${resposta.status}: ${resposta.statusText}`);
        }

        // Para requisições DELETE sem conteúdo
        if (resposta.status === 204) {
            return { sucesso: true };
        }

        return await resposta.json();
    } catch (erro) {
        clearTimeout(timeout);

        // Tratamento específico de erros
        if (erro.name === 'AbortError') {
            throw new Error('⏱️ Tempo limite excedido. Verifique sua conexão de internet.');
        } else if (erro instanceof TypeError) {
            throw new Error('❌ Não foi possível conectar ao servidor. Verifique se está online.');
        } else {
            throw erro;
        }
    }
}

/**
 * GET - Buscar categorias do servidor
 * @returns {Promise<Array>} - Lista de categorias
 */
async function obterCategorias() {
    try {
        const response = await fazerRequisicao(`${API_BASE_URL}/`);
        return response;
    } catch (erro) {
        console.error('Erro ao obter categorias:', erro);
        
        // Fallback com dados locais (para modo offline)
        console.log('📦 Usando categorias em cache local...');
        return [
            { id: 1, nome: 'Cremoso', descricao: 'Sorvetes com textura cremosa e rica.' },
            { id: 2, nome: 'Frutado', descricao: 'Sorvetes feitos com frutas frescas.' },
            { id: 3, nome: 'Vegano', descricao: 'Sorvetes sem ingredientes de origem animal.' },
            { id: 4, nome: 'Sem Lactose', descricao: 'Sorvetes para intolerantes à lactose.' }
        ];
    }
}

/**
 * GET - Buscar produtos de uma categoria específica
 * @param {string} categoria - Nome da categoria
 * @returns {Promise<Array>} - Lista de produtos da categoria
 */
async function obterProdutosPorCategoria(categoria) {
    try {
        const resposta = await fazerRequisicao(`${API_BASE_URL}/produtos`);
        
        // Filtra produtos pela categoria (fallback se a API não tiver rota específica)
        const produtosFiltrados = resposta.filter(p => 
            p.categoria.toLowerCase() === categoria.toLowerCase()
        );
        
        // Simula delay de rede (remover em produção)
        await new Promise(resolve => setTimeout(resolve, 300));
        
        return produtosFiltrados;
    } catch (erro) {
        console.error('Erro ao obter produtos:', erro);
        throw erro;
    }
}

/**
 * POST - Criar novo produto (exemplo)
 * @param {object} novoProduto - Dados do novo produto
 * @returns {Promise<object>} - Produto criado
 */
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

// ============================================
// 🎨 MANIPULAÇÃO DO DOM
// ============================================

/**
 * Renderiza um item de produto na tela
 * @param {object} produto - Dados do produto
 * @returns {string} - HTML do item
 */
function criarElementoProduto(produto) {
    return `
        <div class="cardapio-item hover-effect">
            <div class="cardapio-nome">${escapeHtml(produto.nome)}</div>
            <div class="cardapio-preco">R$ ${formatarPreco(produto.preco)}</div>
            <div class="cardapio-descricao">${escapeHtml(produto.categoria)}</div>
        </div>
    `;
}

/**
 * Renderiza a lista de produtos em uma container específica
 * @param {Array} produtos - Array de produtos
 * @param {string} seletorContainer - ID do container
 */
function renderizarProdutos(produtos, seletorContainer) {
    const container = document.getElementById(seletorContainer);
    
    if (!container) {
        console.error(`Container não encontrado: ${seletorContainer}`);
        return;
    }

    if (produtos.length === 0) {
        container.innerHTML = '<p class="text-center text-gray-500 mt-8">Nenhum produto disponível nesta categoria.</p>';
        return;
    }

    const html = produtos.map(criarElementoProduto).join('');
    container.innerHTML = html;
}

/**
 * Renderiza a lista de produtos com loading, sucesso e erro
 * @param {string} categoria - Nome da categoria
 * @param {string} seletorContainer - ID do container onde renderizar
 */
async function carregarProdutosComSpinner(categoria, seletorContainer) {
    const container = document.getElementById(seletorContainer);
    
    if (!container) {
        console.error(`Container não encontrado: ${seletorContainer}`);
        return;
    }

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
        
        console.error(`Erro ao carregar produtos de ${categoria}:`, erro);
    }
}

// ============================================
// 🛡️ FUNÇÕES DE SEGURANÇA E FORMATAÇÃO
// ============================================

/**
 * Escapa HTML especial para evitar XSS
 * @param {string} texto - Texto a escapar
 * @returns {string} - Texto escapado
 */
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

/**
 * Formata número para formato de moeda brasileira
 * @param {number} valor - Valor a formatar
 * @returns {string} - Valor formatado
 */
function formatarPreco(valor) {
    return typeof valor === 'number' ? valor.toFixed(2).replace('.', ',') : '0,00';
}

// ============================================
// 🚀 INICIALIZAÇÃO - Event Listeners
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🍦 Sorveteria Artesanal iniciada!');

    // Mapear botões de categoria para seus containers
    const mapeoCategorias = {
        'sabores': { nome: 'Cremoso', container: 'cat-sabores' },
        'bebidas': { nome: 'Frutado', container: 'cat-bebidas' },
        'acompanhamentos': { nome: 'Vegano', container: 'cat-acompanhamentos' },
        'sobremesas': { nome: 'Sem Lactose', container: 'cat-sobremesas' }
    };

    // Adicionar event listeners aos botões de categoria
    document.querySelectorAll('.btn-cat').forEach(botao => {
        botao.addEventListener('click', async (e) => {
            e.preventDefault();
            
            const categoriaSelecionada = botao.getAttribute('data-cat');
            const mapeamento = mapeoCategorias[categoriaSelecionada];

            if (!mapeamento) {
                console.error(`Categoria não mapeada: ${categoriaSelecionada}`);
                return;
            }

            // Atualizar visual dos botões
            document.querySelectorAll('.btn-cat').forEach(btn => {
                btn.classList.remove('ativo');
            });
            botao.classList.add('ativo');

            // Esconder todos os containers
            document.querySelectorAll('.cardapio-conteudo').forEach(container => {
                container.classList.add('hidden');
            });

            // Mostrar container selecionado
            const containerElement = document.getElementById(mapeamento.container);
            if (containerElement) {
                containerElement.classList.remove('hidden');
                containerElement.innerHTML = createLoadingSpinner();

                // Carregar produtos
                await carregarProdutosComSpinner(mapeamento.nome, mapeamento.container);
            }
        });
    });

    // Carregar primeiro produto ao iniciar (Cremoso)
    console.log('📦 Carregando produtos iniciais...');
    await carregarProdutosComSpinner('Cremoso', 'cat-sabores');
});

// ============================================
// 🔌 FUNÇÕES DE EXEMPLO - Para teste
// ============================================

/**
 * Testa conexão com o servidor
 */
async function testarConexao() {
    try {
        const resultado = await fazerRequisicao(`${API_BASE_URL}/`);
        console.log('✅ Conexão com servidor OK:', resultado);
        return true;
    } catch (erro) {
        console.error('❌ Erro de conexão:', erro.message);
        return false;
    }
}

/**
 * Exemplo: Criar novo produto via POST
 */
async function exemploAdicionarProduto() {
    const novoProduto = {
        nome: 'Sorvete de Pistachio',
        preco: 17.50,
        categoria: 'Cremoso'
    };

    try {
        const resultado = await criarProduto(novoProduto);
        console.log('✅ Produto criado:', resultado);
        alert(`Produto criado com sucesso! ID: ${resultado.id}`);
    } catch (erro) {
        console.error('❌ Erro ao criar produto:', erro.message);
        alert(`Erro ao criar produto: ${erro.message}`);
    }
}

// Exportar para usar no console
window.debug = {
    testarConexao,
    exemploAdicionarProduto,
    API_BASE_URL
};
