# Gerenciador de Tarefas - Frontend

MVP desenvolvido para trabalho de pós-graduação em Desenvolvimento Full Stack Básico.

## Descrição

Single Page Application (SPA) para gerenciamento de tarefas pessoais. Interface moderna e responsiva desenvolvida com HTML5, CSS3 e JavaScript.

## Funcionalidades

- **Interface Responsiva**: Compatível com desktop e dispositivos móveis
- **Gerenciamento de Tarefas**: Interface intuitiva para CRUD de tarefas
- **Categorização Visual**: Cores personalizáveis para categorias
- **Filtros Dinâmicos**: Filtrar tarefas por status, prioridade e categoria
- **Estatísticas em Tempo Real**: Dashboard com métricas das tarefas
- **Modais Interativos**: Formulários para criação e edição
- **Feedback Visual**: Alertas e confirmações para ações do usuário
- **Tema Moderno**: Design clean com Bootstrap 5

## Tecnologias Utilizadas

- **HTML5** - Estrutura semântica
- **CSS3** - Estilização e responsividade
- **JavaScript ES6+** - Lógica da aplicação
- **Bootstrap 5.3.0** - Framework CSS
- **Bootstrap Icons** - Ícones vetoriais
- **Fetch API** - Comunicação com backend

## Estrutura do Projeto

```
frontend/
├── README.md          # Este arquivo
└── (arquivos servidos pelo backend em /static/)
    ├── index.html     # Página principal
    ├── css/
    │   └── style.css  # Estilos personalizados
    └── js/
        └── main.js    # Lógica da aplicação
```

### Execução

1. **Inicie o backend**
   ```bash
   cd ../backend
   python app.py
   ```

2. **Acesse a aplicação**
   - Abra o navegador em: http://localhost:5000
   - Ou abra diretamente o arquivo `index.html` no navegador

## Funcionalidades Detalhadas

### Dashboard de Tarefas

- **Estatísticas**: Total, Pendentes, Concluídas, Atrasadas
- **Filtros**: Por status, prioridade e categoria
- **Visualização**: Cards organizados em grid responsivo

### Gerenciamento de Tarefas

- **Criar**: Modal com formulário completo
- **Editar**: Edição inline com pré-preenchimento
- **Excluir**: Confirmação antes da exclusão
- **Status**: Toggle rápido entre pendente/concluída
- **Prioridades**: Alta (vermelho), Média (amarelo), Baixa (verde)

### Gerenciamento de Categorias

- **Cores Personalizadas**: Seletor de cores para categorias
- **Organização**: Agrupamento visual de tarefas
- **Contadores**: Número de tarefas por categoria

### Interface Responsiva

- **Mobile First**: Design otimizado para dispositivos móveis
- **Breakpoints**: Adaptação para tablet e desktop
- **Touch Friendly**: Botões e elementos adequados para toque

## Arquitetura do Frontend

### Padrão de Organização

```javascript
class TaskManager {
    // Gerenciamento de estado
    constructor()
    
    // Inicialização
    init()
    setupEventListeners()
    
    // Comunicação com API
    apiRequest()
    
    // Gerenciamento de tarefas
    loadTasks()
    renderTasks()
    saveTask()
    
    // Gerenciamento de categorias
    loadCategories()
    renderCategories()
    saveCategory()
    
    // Utilitários
    showAlert()
    formatDate()
}
```

### Comunicação com Backend

- **Fetch API**: Requisições assíncronas
- **JSON**: Formato de dados
- **Error Handling**: Tratamento de erros com feedback visual
- **Loading States**: Indicadores de carregamento

### Gerenciamento de Estado

- **Estado Local**: Armazenamento em memória
- **Sincronização**: Atualização automática após operações
- **Filtros**: Estado reativo dos filtros



## Personalização

### Cores e Tema

As cores podem ser personalizadas no arquivo `css/style.css`:

```css
:root {
    --primary-color: #007bff;
    --secondary-color: #6c757d;
    --success-color: #28a745;
    --warning-color: #ffc107;
    --danger-color: #dc3545;
}
```

### Responsividade

Breakpoints definidos:

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## Funcionalidades Avançadas

### Filtros Dinâmicos

- **Combinação**: Múltiplos filtros simultâneos
- **Tempo Real**: Atualização instantânea
- **Persistência**: Mantém filtros durante navegação

### Feedback Visual

- **Alertas**: Sucesso, erro, informação
- **Loading**: Spinners durante operações
- **Confirmações**: Modais para ações destrutivas
- **Animações**: Transições suaves

### Acessibilidade

- **Semântica**: HTML estruturado
- **Keyboard Navigation**: Navegação por teclado
- **Screen Readers**: Compatibilidade com leitores de tela
- **Contraste**: Cores com contraste adequado

## Limitações

- **Offline**: Não funciona sem conexão com backend
- **Estado**: Não persiste estado no navegador
- **Autenticação**: Não implementada (MVP)
- **Notificações**: Não há notificações push


## Licença

Este projeto foi desenvolvido para fins educacionais como parte do trabalho de pós-graduação.

