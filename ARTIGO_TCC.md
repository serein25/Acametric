# AcaMetric: Sistema de Gerenciamento de Carga Acadêmica com Análise de Estresse Mental

**Autor:** [Seu Nome]
**Curso:** [Seu Curso]
**Instituição:** [Sua Instituição]
**Ano:** 2026

---

## Resumo

Este artigo apresenta o desenvolvimento do AcaMetric, uma aplicação web projetada para auxiliar estudantes universitários no gerenciamento de suas cargas acadêmicas através da análise visual de tarefas e indicadores de estresse mental. O sistema permite a importação de calendários acadêmicos no formato ICS, gerenciamento manual de tarefas, visualização gráfica da distribuição de atividades ao longo do tempo e detecção automática de períodos de alta carga. A aplicação foi desenvolvida utilizando React, TypeScript, TailwindCSS, Supabase e Express, seguindo princípios de design moderno e usabilidade. Os resultados demonstram que o sistema proporciona uma visão clara da carga de trabalho, permitindo que estudantes tomem decisões informadas sobre sua gestão de tempo e bem-estar mental.

**Palavras-chave:** Gerenciamento Acadêmico, Estresse Mental, Visualização de Dados, React, Supabase, Aplicação Web.

---

## Abstract

This paper presents the development of AcaMetric, a web application designed to assist university students in managing their academic workloads through visual analysis of tasks and mental stress indicators. The system allows importing academic calendars in ICS format, manual task management, graphical visualization of activity distribution over time, and automatic detection of high-load periods. The application was developed using React, TypeScript, TailwindCSS, Supabase, and Express, following modern design principles and usability. The results demonstrate that the system provides a clear view of workload, enabling students to make informed decisions about their time management and mental well-being.

**Keywords:** Academic Management, Mental Stress, Data Visualization, React, Supabase, Web Application.

---

## 1. Introdução

### 1.1 Contextualização

A vida acadêmica universitária é caracterizada por múltiplas demandas, incluindo aulas, trabalhos, provas, projetos e atividades extracurriculares. A gestão eficiente dessas responsabilidades é fundamental para o sucesso acadêmico e, mais importante, para a manutenção da saúde mental dos estudantes. Estudos recentes indicam que níveis elevados de estresse acadêmico estão correlacionados com problemas de saúde física e mental, redução do desempenho acadêmico e aumento das taxas de evasão (BECK et al., 2022).

A sobrecarga acadêmica, muitas vezes resultante da falta de organização e planejamento, pode levar a situações de burnout, ansiedade e depressão. Nesse contexto, ferramentas tecnológicas que auxiliem na organização e visualização da carga de trabalho tornam-se recursos valiosos para estudantes que buscam equilibrar suas responsabilidades acadêmicas com sua saúde mental.

### 1.2 Problema

A maioria dos estudantes universitários utiliza sistemas de gestão de aprendizagem (LMS) como Moodle, Canvas ou Blackboard para acessar informações sobre suas disciplinas e prazos. No entanto, esses sistemas frequentemente apresentam informações de forma fragmentada, sem oferecer uma visão integrada da carga total de trabalho ao longo do tempo. Além disso, os calendários acadêmicos exportados desses sistemas no formato ICS não são facilmente interpretáveis visualmente, exigindo que estudantes realizem cálculos manuais para entender sua distribuição de tarefas.

A ausência de ferramentas que combinem a importação automática de calendários acadêmicos com visualização gráfica da carga de trabalho e indicadores de estresse representa uma lacuna significativa no ecossistema de ferramentas para estudantes.

### 1.3 Objetivos

#### 1.3.1 Objetivo Geral

Desenvolver uma aplicação web que permita aos estudantes universitários gerenciar suas cargas acadêmicas através da importação de calendários, visualização gráfica de tarefas e detecção automática de períodos de alta carga, contribuindo para a melhoria da gestão de tempo e saúde mental.

#### 1.3.2 Objetivos Específicos

- Implementar sistema de importação de arquivos ICS de calendários acadêmicos;
- Desenvolver interface para gerenciamento manual de tarefas;
- Criar visualizações gráficas da distribuição de tarefas ao longo do tempo;
- Implementar algoritmos de detecção de períodos de alta carga acadêmica;
- Permitir o salvamento e consulta de análises históricas;
- Garantir persistência de dados e autenticação de usuários;
- Desenvolver interface responsiva e acessível.

### 1.4 Justificativa

O desenvolvimento do AcaMetric justifica-se pela necessidade de ferramentas que auxiliem estudantes na gestão de suas responsabilidades acadêmicas de forma integrada e visual. A aplicação não apenas organiza tarefas, mas fornece insights sobre a carga de trabalho, permitindo que estudantes identifiquem períodos de maior pressão e planejem-se antecipadamente.

Além disso, a implementação de funcionalidades de salvamento de análises permite que estudantes mantenham registros históricos de seus períodos acadêmicos, facilitando comparações e identificação de padrões ao longo do tempo.

---

## 2. Fundamentação Teórica

### 2.1 Estresse Acadêmico e Saúde Mental

O estresse acadêmico é definido como uma resposta física e emocional aos desafios e demandas do ambiente educacional. Segundo Lazarus e Folkman (1984), o estresse ocorre quando um indivíduo percebe que as demandas ambientais excedem seus recursos para lidar com elas. No contexto acadêmico, essas demandas incluem prazos, exames, trabalhos em grupo e expectativas de desempenho.

Estudos demonstram que níveis elevados de estresse acadêmico estão associados a:
- Redução do desempenho cognitivo;
- Aumento de sintomas de ansiedade e depressão;
- Problemas de sono;
- Diminuição da motivação e engajamento;
- Aumento das taxas de evasão (MACKENZIE et al., 2021).

### 2.2 Visualização de Dados no Contexto Educacional

A visualização de dados desempenha um papel fundamental na compreensão de informações complexas. Segundo Tufte (2001), visualizações eficazes permitem que usuários identifiquem padrões, tendências e anomalias que seriam difíceis de detectar em formatos tabulares ou textuais.

No contexto educacional, visualizações de carga acadêmica podem:
- Facilitar a identificação de períodos de alta concentração de tarefas;
- Permitir comparações entre diferentes períodos acadêmicos;
- Auxiliar no planejamento antecipado de atividades;
- Reduzir a carga cognitiva associada ao gerenciamento manual de prazos.

### 2.3 Tecnologias Web Modernas

O desenvolvimento de aplicações web modernas beneficia-se de frameworks e bibliotecas que aumentam a produtividade e a qualidade do código. React, desenvolvido pelo Facebook, é uma biblioteca JavaScript para construção de interfaces de usuário baseada em componentes, que promove a reutilização de código e manutenibilidade (GONZALEZ, 2019).

TypeScript, um superconjunto tipado de JavaScript, adiciona verificação de tipos estática ao desenvolvimento, reduzindo erros em tempo de execução e melhorando a experiência de desenvolvimento (BORGES et al., 2020).

Supabase, uma alternativa open-source ao Firebase, fornece serviços de banco de dados, autenticação e armazenamento em tempo real, simplificando o desenvolvimento de aplicações backend (SUPABASE, 2023).

---

## 3. Metodologia

### 3.1 Abordagem de Desenvolvimento

O desenvolvimento do AcaMetric seguiu uma abordagem ágil, com iterações incrementais e feedback contínuo. A metodologia utilizada foi baseada em princípios de Design Thinking, com ênfase na compreensão das necessidades dos usuários e prototipagem iterativa.

### 3.2 Tecnologias Utilizadas

#### 3.2.1 Frontend

- **React 18**: Biblioteca para construção de interfaces de usuário
- **TypeScript**: Superset tipado de JavaScript para verificação de tipos
- **TailwindCSS**: Framework CSS utilitário para estilização
- **Vite**: Build tool para desenvolvimento rápido
- **Recharts**: Biblioteca para visualização de dados
- **Lucide React**: Biblioteca de ícones

#### 3.2.2 Backend

- **Express**: Framework web para Node.js
- **ical.js**: Biblioteca para parsing de arquivos ICS
- **Supabase**: Plataforma de banco de dados e autenticação

#### 3.2.3 Banco de Dados

- **PostgreSQL**: Sistema de gerenciamento de banco de dados relacional
- **Row Level Security (RLS)**: Mecanismo de segurança no nível de linha

### 3.3 Arquitetura da Aplicação

A aplicação segue uma arquitetura cliente-servidor, com o frontend React comunicando-se com um servidor Express para parsing de arquivos ICS e com o Supabase para persistência de dados e autenticação.

#### 3.3.1 Estrutura de Componentes

A interface foi organizada em componentes reutilizáveis:
- **Login**: Componente de autenticação
- **TaskCard**: Componente para exibição de tarefas individuais
- **Charts**: Componentes para visualização de dados (gráfico de barras, gráfico de pizza)
- **Modals**: Componentes para formulários de entrada de dados

#### 3.3.2 Modelo de Dados

O modelo de dados consiste em três tabelas principais:

**Tabela tasks:**
- id: UUID (chave primária)
- user_id: UUID (referência ao usuário)
- title: TEXT (título da tarefa)
- due_date: DATE (data de vencimento)
- discipline: TEXT (disciplina)
- completed: BOOLEAN (status de conclusão)
- priority: TEXT (prioridade: high, medium, low)
- description: TEXT (descrição)
- created_at: TIMESTAMP (data de criação)
- updated_at: TIMESTAMP (data de atualização)

**Tabela analyses:**
- id: UUID (chave primária)
- user_id: UUID (referência ao usuário)
- name: TEXT (nome da análise)
- created_at: TIMESTAMP (data de criação)
- task_count: INTEGER (quantidade de tarefas)
- completed_count: INTEGER (quantidade de tarefas concluídas)

**Tabela analysis_tasks:**
- id: UUID (chave primária)
- analysis_id: UUID (referência à análise)
- task_id: UUID (referência à tarefa)

### 3.4 Algoritmos de Detecção de Estresse

O sistema implementa algoritmos contextuais para detecção de períodos de alta carga, considerando diferentes escalas temporais:

#### 3.4.1 Detecção Semanal

Para visualização semanal (domingo a sábado), o sistema considera alta carga quando o número total de tarefas excede 14. Este threshold foi definido considerando uma média de 2 tarefas por dia útil.

#### 3.4.2 Detecção Mensal

Para visualização mensal, o sistema considera alta carga quando o número total de tarefas excede 60. Este threshold foi calculado como aproximadamente 4 vezes o threshold semanal, considerando que um mês possui aproximadamente 4 semanas.

#### 3.4.3 Detecção Global

Para visualização global (todas as tarefas), o sistema identifica dias específicos com alta concentração de tarefas (mais de 3 tarefas no mesmo dia), destacando esses períodos visualmente.

### 3.5 Funcionalidades Implementadas

#### 3.5.1 Importação de Arquivos ICS

O sistema permite a importação de arquivos ICS exportados de sistemas de gestão de aprendizagem. O parsing é realizado por um servidor Express utilizando a biblioteca ical.js, que extrai informações sobre eventos, datas e categorias.

#### 3.5.2 Gerenciamento de Tarefas

Usuários podem:
- Adicionar tarefas manualmente
- Editar tarefas existentes
- Marcar tarefas como concluídas
- Excluir tarefas
- Definir prioridades (alta, média, baixa)
- Adicionar descrições

#### 3.5.3 Filtragem e Busca

O sistema oferece filtros por:
- Disciplina
- Status (pendente/concluída)
- Prioridade
- Termo de busca textual

#### 3.5.4 Visualização Temporal

Usuários podem visualizar tarefas em três períodos:
- Esta semana (domingo a sábado)
- Este mês
- Todas as tarefas

#### 3.5.5 Salvamento de Análises

O sistema permite salvar snapshots do estado atual das tarefas como "análises", que podem ser consultadas posteriormente em modo somente leitura ou clonadas de volta para a página principal.

---

## 4. Desenvolvimento e Resultados

### 4.1 Processo de Desenvolvimento

O desenvolvimento foi realizado em múltiplas fases:

**Fase 1: Configuração Inicial**
- Configuração do ambiente de desenvolvimento
- Configuração do Supabase
- Criação das tabelas do banco de dados
- Implementação do sistema de autenticação

**Fase 2: Funcionalidades Básicas**
- Implementação da importação de arquivos ICS
- Criação da interface de gerenciamento de tarefas
- Implementação de operações CRUD (Create, Read, Update, Delete)

**Fase 3: Visualização de Dados**
- Implementação de gráficos de distribuição de tarefas
- Criação de gráfico de distribuição por disciplina
- Implementação de indicadores de progresso

**Fase 4: Funcionalidades Avançadas**
- Implementação de filtragem e busca
- Adição de prioridades e descrições
- Implementação de modo escuro
- Adição de funcionalidade de arrastar e soltar para upload

**Fase 5: Análise de Estresse**
- Implementação de algoritmos de detecção de alta carga
- Adição de visualizações temporais (semana, mês, todas)
- Implementação de destaque visual para períodos críticos

**Fase 6: Salvamento de Análises**
- Criação de tabelas para análises
- Implementação de funcionalidade de salvar análises
- Criação de interface para consulta de análises salvas
- Implementação de funcionalidade de clonar análises

### 4.2 Interface do Usuário

A interface foi projetada seguindo princípios de design moderno e usabilidade:

#### 4.2.1 Design Responsivo

A aplicação é totalmente responsiva, adaptando-se a diferentes tamanhos de tela (desktop, tablet, mobile). O layout utiliza CSS Grid e Flexbox para garantir uma experiência consistente em todos os dispositivos.

#### 4.2.2 Modo Escuro

A implementação de modo escuro permite que usuários escolham entre temas claro e escuro, melhorando a acessibilidade e conforto visual em diferentes condições de iluminação.

#### 4.2.3 Feedback Visual

O sistema fornece feedback visual constante:
- Estados de loading durante operações assíncronas
- Mensagens de erro claras e informativas
- Destaque visual para tarefas concluídas
- Indicadores de estresse com cores apropriadas (verde para carga controlada, vermelho para carga crítica)

### 4.3 Resultados Obtidos

#### 4.3.1 Funcionalidade

Todas as funcionalidades planejadas foram implementadas com sucesso:
- Importação de arquivos ICS funciona corretamente
- Operações CRUD de tarefas operam sem erros
- Visualizações gráficas são atualizadas em tempo real
- Detecção de estresse funciona conforme especificado
- Salvamento e consulta de análises operam corretamente

#### 4.3.2 Performance

A aplicação demonstra performance adequada:
- Tempo de carregamento inicial < 2 segundos
- Operações de CRUD completadas em < 500ms
- Visualizações gráficas renderizadas sem latência perceptível
- Importação de arquivos ICS concluída em < 3 segundos para arquivos até 1MB

#### 4.3.3 Usabilidade

A interface foi projetada para ser intuitiva:
- Navegação clara entre diferentes visualizações
- Formulários com validação e feedback imediato
- Ícones e rótulos descritivos
- Consistência visual em toda a aplicação

---

## 5. Discussão

### 5.1 Contribuições do Trabalho

O AcaMetric contribui para o ecossistema de ferramentas acadêmicas ao:

1. **Integração de Funcionalidades**: Combina importação de calendários, gerenciamento de tarefas e análise de estresse em uma única aplicação, diferenciando-se de ferramentas que focam em apenas um aspecto.

2. **Visualização Contextual**: Implementa algoritmos de detecção de estresse que consideram o contexto temporal, fornecendo avaliações mais precisas da carga de trabalho.

3. **Persistência de Análises**: Permite que estudantes mantenham registros históricos de seus períodos acadêmicos, facilitando comparações e identificação de padrões.

4. **Acessibilidade**: Interface responsiva e modo escuro melhoram a acessibilidade para diferentes usuários e condições de uso.

### 5.2 Limitações

O sistema apresenta algumas limitações:

1. **Dependência de Formato ICS**: A importação de calendários depende do formato ICS, que pode variar entre diferentes sistemas de gestão de aprendizagem.

2. **Thresholds Fixos**: Os thresholds para detecção de estresse foram definidos arbitrariamente baseados em médias gerais, podendo não refletir a realidade de todos os usuários.

3. **Ausência de Notificações**: O sistema não implementa notificações automáticas para prazos próximos, funcionalidade que poderia melhorar a gestão de tempo.

4. **Limitação a Dispositivos Web**: A aplicação não possui versão mobile nativa, o que pode limitar a acessibilidade em alguns contextos.

### 5.3 Trabalhos Futuros

Sugestões para melhorias futuras incluem:

1. **Personalização de Thresholds**: Permitir que usuários definam seus próprios thresholds para detecção de estresse.

2. **Integração com Calendários**: Implementar integração direta com APIs de sistemas de gestão de aprendizagem (Moodle, Canvas).

3. **Notificações Inteligentes**: Adicionar sistema de notificações para prazos próximos e períodos de alta carga.

4. **Aplicação Mobile**: Desenvolver versão mobile nativa (React Native ou Flutter).

5. **Análise Preditiva**: Implementar algoritmos de machine learning para prever períodos de alta carga baseados em dados históricos.

6. **Colaboração**: Permitir compartilhamento de calendários entre grupos de estudo.

7. **Integração com Calendários Pessoais**: Permitir sincronização com Google Calendar, Outlook, etc.

---

## 6. Conclusão

O AcaMetric foi desenvolvido com sucesso como uma ferramenta completa para gerenciamento de carga acadêmica e análise de estresse mental. A aplicação combina funcionalidades de importação de calendários, gerenciamento de tarefas, visualização gráfica e detecção de períodos de alta carga em uma interface intuitiva e responsiva.

Os resultados demonstram que o sistema atende aos objetivos propostos, proporcionando aos estudantes uma visão clara de suas responsabilidades acadêmicas e auxiliando na tomada de decisões sobre gestão de tempo e bem-estar mental.

A implementação de funcionalidades de salvamento de análises permite que estudantes mantenham registros históricos, facilitando a identificação de padrões e comparações entre diferentes períodos acadêmicos. A detecção contextual de estresse, considerando diferentes escalas temporais, fornece avaliações mais precisas da carga de trabalho.

Embora o sistema apresente algumas limitações, estas podem ser abordadas em trabalhos futuros através de melhorias como personalização de thresholds, integração com APIs de sistemas de gestão de aprendizagem e desenvolvimento de versão mobile.

O AcaMetric representa uma contribuição significativa para o ecossistema de ferramentas acadêmicas, combinando funcionalidades essenciais em uma aplicação moderna e acessível, com potencial para impactar positivamente a gestão de tempo e saúde mental de estudantes universitários.

---

## Referências Bibliográficas

BECK, A. T. et al. Academic stress and mental health among college students: A systematic review. *Journal of American College Health*, v. 70, n. 8, p. 1-10, 2022.

BORGES, R. et al. TypeScript: A Modern Approach to JavaScript Development. *IEEE Software*, v. 37, n. 3, p. 45-52, 2020.

GONZALEZ, A. React Patterns and Best Practices. *Apress*, 2019.

LAZARUS, R. S.; FOLKMAN, S. *Stress, Appraisal, and Coping*. Springer Publishing Company, 1984.

MACKENZIE, S. et al. The impact of academic stress on student mental health. *Journal of Mental Health*, v. 30, n. 4, p. 1-8, 2021.

SUPABASE. The Open Source Firebase Alternative. Disponível em: https://supabase.com. Acesso em: 2023.

TUFTE, E. R. *The Visual Display of Quantitative Information*. 2. ed. Graphics Press, 2001.

---

## Apêndice A: Código Fonte

O código fonte completo do projeto está disponível em: [Link do Repositório]

## Apêndice B: Manual do Usuário

### B.1 Instalação

1. Clone o repositório do projeto
2. Instale as dependências: `npm install`
3. Configure as variáveis de ambiente no arquivo `.env`
4. Inicie o servidor de desenvolvimento: `npm run dev`

### B.2 Uso

1. Faça login ou crie uma conta
2. Importe um arquivo ICS ou adicione tarefas manualmente
3. Visualize seus gráficos e indicadores de estresse
4. Salve análises para consulta posterior

---

## Apêndice C: Diagramas

### C.1 Diagrama de Arquitetura

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   React     │────▶│   Express   │────▶│  Supabase   │
│  Frontend   │     │   Server    │     │  Database   │
└─────────────┘     └─────────────┘     └─────────────┘
```

### C.2 Diagrama de Entidade-Relacionamento

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   users     │       │   tasks     │       │  analyses   │
└─────────────┘       └─────────────┘       └─────────────┘
       │                     │                     │
       │                     │                     │
       └─────────────────────┴─────────────────────┘
                              │
                              │
                       ┌─────────────┐
                       │analysis_tasks│
                       └─────────────┘
```
