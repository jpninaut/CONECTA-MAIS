# Conecta+ — versão Bootstrap 5 (melhorada)

Plataforma demonstrativa de voluntariado. 
Projeto acadêmico de Desenvolvimento de Interfaces.

## Arquivos
| Arquivo | Função |
|---|---|
| `index.html` | Página inicial: hero, busca, projetos, carrossel, como funciona, impacto, depoimentos, perfil, formulário, FAQ, rodapé |
| `login.html` / `login.js` | Página de login demonstrativa (validação, mostrar senha, aviso de Caps Lock) |
| `style.css` | Tokens de cor (claro, escuro, alto contraste), componentes, cursor, rolagem, impressão |
| `common.js` | Tema, painel de acessibilidade, cursor personalizado e efeitos de rolagem (todas as páginas) |
| `script.js` | Projetos, filtros, favoritos, modal, carrossel, formulário, contadores e menu ativo |

## Recursos
- **Tema claro/escuro/automático** (segue o sistema, sem "piscar" ao carregar) e **alto contraste**.
- **Painel de acessibilidade**: fonte até 150%, sublinhar links, espaçamento de texto, fonte de leitura fácil, reduzir animações, cursor personalizado. Preferências salvas no navegador.
- **Carrossel** acessível (setas, indicadores, pausa/reprodução, pausa com foco, parado quando o movimento é reduzido).
- **Cursor personalizado** (ponto + anel que cresce sobre elementos clicáveis), só com mouse e sem reduzir animações.
- **Rolagem**: barra de progresso, cabeçalho com sombra, menu que destaca a seção atual (ScrollSpy), aparição dos blocos, leve paralaxe no sol do hero e botão "voltar ao topo".
- **Filtros** por texto (ignora acentos), categoria, local e disponibilidade, ordenação e favoritos.
- **Formulário** com validação corrigida (e-mail, nome, telefone com máscara, consentimento), resumo de erros e contador de caracteres.

## Correções em relação à versão anterior
- Regex de e-mail e de nome (barras duplas `\\s` impediam qualquer e-mail de ser validado).
- Contrastes que ficavam abaixo de 4,5:1 (texto secundário, links `.text-success`, número dos passos, dourado sobre verde).
- Valor "voluntários" duplicado nos cards; contadores leem o valor final em leitores de tela.

## Observações
Todos os dados são fictícios. Nada é enviado a servidor. Somente preferências de acessibilidade e ids de projetos favoritos ficam no `localStorage`.

## Checklist de testes
Menu mobile, tema (persistência após recarregar), painel de acessibilidade, carrossel, filtros combinados, favoritos, modal e fechamento por Esc, seleção de projeto, validação do formulário e do login, FAQ, teclado (Tab, Enter, Esc), rolagem (barra, menu ativo, voltar ao topo), prefers-reduced-motion e larguras móveis.
