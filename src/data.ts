export interface ExampleTemplate {
  id: string;
  title: string;
  category: "gamedev" | "webdev" | "mobile" | "general";
  prompt: string;
  description: string;
}

export interface CheatSheet {
  id: string;
  title: string;
  category: string;
  content: string;
}

export const EXPERIENCE_LEVELS = [
  { value: "Beginner", label: "Iniciante", description: "Foco em analogias claras, conceitos base e caminhos simples." },
  { value: "Intermediate", label: "Intermediário", description: "Foco em padrões de projeto, organização de código e legibilidade." },
  { value: "Advanced", label: "Avançado", description: "Foco em otimização de baixo nível, performance cirúrgica e depuração profunda." }
];

export const FOCUS_AREAS = [
  { value: "Web Dev", label: "🏠 Web Dev", icon: "Globe" },
  { value: "Game Dev", label: "🎮 Game Dev / Indie", icon: "Gamepad" },
  { value: "Mobile Dev", label: "📱 Mobile Dev", icon: "Smartphone" },
  { value: "General Dev", label: "⚙️ Desenvolvimento Geral", icon: "Cpu" }
];

export const TEMPLATE_PROMPTS: ExampleTemplate[] = [
  {
    id: "unity_inventory",
    title: "Sistema de Inventário Unity",
    category: "gamedev",
    description: "Criação de um inventário desacoplado usando ScriptableObjects e Delegates C#.",
    prompt: "Como posso criar um sistema de inventário na Unity de forma modular usando ScriptableObjects e Delegates/Events no C# para que a interface de UI se atualize sem ficar rodando código pesado no Update()?"
  },
  {
    id: "godot_statemachine",
    title: "Máquina de Estados Godot",
    category: "gamedev",
    description: "Design pattern de State Machine em GDScript para movimentação ou IA.",
    prompt: "Gostaria de criar uma máquina de estados (Finite State Machine) limpa no Godot 4 usando GDScript para gerenciar os estados de um jogador (Idle, Run, Jump, Attack)."
  },
  {
    id: "unreal_cpp_delegate",
    title: "Events/Delegates Unreal C++",
    category: "gamedev",
    description: "Comunicação acoplada de atores através de Dynamic Multi-cast Delegates.",
    prompt: "Qual a melhor prática na Unreal Engine C++ para acoplar eventos de jogabilidade (como um boss morrendo) com múltiplos atores que precisam reagir, usando delegates dinâmicos multicast?"
  },
  {
    id: "react_custom_hook",
    title: "Custom Hook com Cache",
    category: "webdev",
    description: "Um hook customizado no React 19 / TypeScript para buscar dados com cache interno.",
    prompt: "Como implementar um custom hook de fetch de dados ('useFetch') no React 18/19 com TypeScript que execute cache em memória, lide com abort controller para evitar race-conditions e evite re-renders contínuos?"
  },
  {
    id: "node_rate_limiter",
    title: "Rate Limiter Express Sec",
    category: "webdev",
    description: "Middleware de segurança contra ataques de negação de serviço.",
    prompt: "Como elaborar um middleware customizado de Rate Limiting simples no Node.js / Express em TypeScript para proteger uma API REST contra abuso, armazenando as solicitações em memória ou Redis?"
  },
  {
    id: "sql_index_optimization",
    title: "Otimização de Query SQL",
    category: "webdev",
    description: "Como analisar planos de execução de banco de dados SQL e adicionar índices eficientes.",
    prompt: "Tenho uma tabela de banco de dados relacional com milhões de registros e minhas consultas com JOINs e filtros de data estão lentas. Como estruturar índices compostos no PostgreSQL e analisar o EXPLAIN ANALYZE?"
  },
  {
    id: "react_native_sync",
    title: "Sincronização Offline React Native",
    category: "mobile",
    description: "Desenvolvimento de um fluxo de mensageria com persistência local SQLite.",
    prompt: "Como estabelecer uma arquitetura de dados tolerante a falhas (offline-first) num aplicativo React Native que salva dados localmente com SQLite/WatermelonDB e envia os rascunhos em lote pro servidor quando restabelecer conexão?"
  },
  {
    id: "flutter_bloc_pattern",
    title: "Gerenciamento de Estado Flutter",
    category: "mobile",
    description: "Estruturação limpa de fluxos de eventos com a biblioteca BLoC.",
    prompt: "Como estruturar um fluxo de autenticação limpo no Flutter usando o padrão BLoC (Flutter BloC) de forma modular com eventos, estados concretos e tratamento de mensagens de erro?"
  }
];

export const CHEAT_SHEETS: CheatSheet[] = [
  {
    id: "solid_brief",
    title: "Princípios S.O.L.I.D. Resumido",
    category: "Arquitetura",
    content: `
### Os 5 Pilares da Orientação a Objetos

- **S - Single Responsibility (Responsabilidade Única)**: Uma classe deve ter um, e apenas um, motivo para mudar. Foque em manter unidades pequenas.
- **O - Open/Closed (Aberto/Fechado)**: Entidades de software devem ser abertas para extensão, mas fechadas para modificação. Use polimorfismo ou interfaces.
- **L - Liskov Substitution (Substituição de Liskov)**: Subclasses devem ser perfeitamente substituíveis por suas classes base sem estragar o comportamento previsto.
- **I - Interface Segregação**: Clientes não devem ser forçados a depender de interfaces que não usam. Prefira múltiplas interfaces específicas a uma genérica.
- **D - Dependency Inversion (Inversão de Dependência)**: Dependa de abstrações, não de implementações concretas (injeção de dependências).
`
  },
  {
    id: "clean_code",
    title: "Práticas de Código Limpo (Clean Code)",
    category: "Boas Práticas",
    content: `
### Dicas Fundamentais

1. **Nomes Significativos**: Variáveis devem revelar intenção. \`int d;\` ❌ vs \`int diasDeEspera;\`   .
2. **Funções Pequenas**: Devem fazer apenas uma coisa e fazê-la de forma excelente. Idealmente menos de 20 linhas.
3. **Evite Comentários Redundantes**: Se o código precisa de um comentário longo para explicar o que ele faz, significa que ele deve ser refatorado.
4. **Tratamento de Erros Eficaz**: Trate erros o mais cedo possível. Prefira lançar Exceptions ou retornar uniões de tipo robustas a retornar \`null\` ou códigos de erro mágicos.
`
  },
  {
    id: "security_owasp",
    title: "Checklist de Segurança (OWASP)",
    category: "Segurança",
    content: `
### Práticas de Segurança em Códigos

- **Sanitização Extrema**: Nunca confie em informações advindas do cliente. Valide tipos, comprimentos e codifique saídas (XSS Protection).
- **Parâmetros Preparados**: Zero queries SQL por concatenação. Sempre use queries parametrizadas (Prepared Statements) para neutralizar SQL Injection.
- **Chaves de API Ocultas**: Chaves devem morar em variáveis de ambiente (.env) fora de repositórios públicos.
- **Políticas de CORS**: Imponha conexões CORS estritas especificando quais origens podem consultar seus servidores de produção.
`
  },
  {
    id: "physics_gamedev",
    title: "Fórmulas de Física Comuns no Game Dev",
    category: "Game Dev",
    content: `
### Matemática & Física de Jogos

- **Interpolação Linear (LERP)**: \`A + (B - A) * t\` onde \`t\` está entre 0 e 1. Útil para suavizar posições, rotações e cores.
- **Distância Euclidiana**: \`√((x2-x1)² + (y2-y1)²)\`. Use a distância quadrada (\`distSqrd\`) para checagens de performance para evitar a operação pesada de raiz quadrada (\`√\`).
- **Força Gravitacional**: \`F = m * g\`.
- **Fricção / Atrito**: Reduz o vetor de velocidade a cada frame multiplicando por um fator decrescente (ex: \`velocidade = velocidade * 0.95 \`).
`
  }
];

export const PRESET_LANGUAGES = [
  { value: "typescript", label: "TypeScript / JavaScript" },
  { value: "csharp", label: "C# (Unity)" },
  { value: "cpp", label: "C++ (Unreal)" },
  { value: "gdscript", label: "GDScript (Godot)" },
  { value: "python", label: "Python" },
  { value: "go", label: "Golang" },
  { value: "sql", label: "SQL" }
];

export const PRESET_BLUEPRINTS = [
  {
    id: "nextjs_app_router",
    title: "Next.js 15 (App Router)",
    icon: "Globe",
    description: "Estrutura moderna full-stack com Server Actions, autenticação e rotas de API robustas estilo modular."
  },
  {
    id: "unity_architecture_mvc",
    title: "Unity Game Dev (MVC / SO)",
    icon: "Gamepad",
    description: "Estrutura modular baseada em ScriptableObjects para gerenciar variáveis globais, canais de evento e visualizadores."
  },
  {
    id: "godot_structure_2d",
    title: "Godot 4 Indie 2D Engine",
    icon: "Gamepad",
    description: "Padrão de organização clássico para jogos 2D com nós desacoplados de entrada, componentes de vida e Managers autocarregados."
  },
  {
    id: "unreal_structure_gameplay",
    title: "Unreal Gameplay Architecture",
    icon: "Gamepad",
    description: "Arquitetura hierárquica dividida entre C++ classes bases, sub blueprints de animação, interfaces e subsistemas."
  },
  {
    id: "node_express_clean_arch",
    title: "Node.js (Clean Architecture)",
    icon: "Server",
    description: "Camadas desacopladas separando Domain (entidades e regras), Application (use cases), e Infrastructure (controllers, DB)."
  }
];
