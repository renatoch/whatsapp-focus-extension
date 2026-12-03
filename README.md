# WhatsApp Focus Mode

Protótipo local de extensão Chrome para abrir o WhatsApp Web em modo cego.

![Exemplo da interface do WhatsApp Focus Mode](docs/assets/whatsapp-focus-mode-screenshot.png)

> **Status:** protótipo/MVP pessoal. Este projeto ainda não deve ser tratado como extensão pronta para distribuição pública.
>
> Projeto independente, não afiliado, associado, autorizado ou endossado por WhatsApp, Meta ou suas empresas relacionadas.

## Privacidade e segurança

- A extensão roda localmente no navegador e não possui backend.
- O código atual não envia mensagens, contatos ou dados de uso para servidores externos.
- O experimento **Padrão de uso** registra horários, ações na barreira e somente a intenção/nota que o usuário decide escrever. Esses dados ficam em `chrome.storage.local`, isolados dos scripts da página do WhatsApp, e podem ser pausados ou apagados pela interface.
- As **Coleções** persistem nomes escritos pelo usuário, títulos escolhidos e, quando disponível, **LID opaco da conta** para distinguir números com o mesmo nome. LID é dado pessoal, mas não é telefone; não se guardam identificadores baseados em telefone, mensagens, previews, termos de busca, URLs ou estado de não lida. Recentes mantêm título/LID somente na memória da aba. [Formato e limites](docs/lid-conversation-identity.md).
- Fora dessa seleção explícita, a extensão não extrai ou persiste pessoas, conversas ou buscas do WhatsApp. A ferramenta **Extrair Markdown** processa somente o ZIP que você seleciona voluntariamente: lê seu `chat.md` em memória e oferece um arquivo local; não lê mensagens da página, não envia nem guarda conteúdo no armazenamento da extensão.
- Por ser uma extensão que roda em `web.whatsapp.com`, ela tem acesso técnico ao DOM visível do WhatsApp Web. Isso inclui elementos da interface, nomes de conversas e conteúdo exibido na tela.
- Esse acesso é necessário para ocultar a lateral, limpar previews e controlar o modo foco, mas significa que qualquer pessoa instalando a extensão precisa confiar no código.
- O hot-refresh de desenvolvimento (`focus.css` e `dev-config.json` em `web_accessible_resources`) é uma conveniência de prototipagem. Antes de uma versão pública/distribuível, ele deve ser removido ou protegido por build/flag de desenvolvimento.

## Login e vinculação

O Modo foco não cobre o QR nem a entrada do número de telefone reconhecidos pela
estrutura nativa. Nessas telas, os controles da extensão ficam ocultos e a página
pode rolar normalmente. Não é preciso desativar a extensão para esses estados.

A proteção cega continua por baixo: volta ao desaparecer a tela de login, inclusive
no carregamento desconhecido, ou ao surgir a interface autenticada. Uma sessão
normal anterior não é retomada automaticamente. Nenhum QR, código, token ou número
é lido, gravado ou enviado pela extensão; não há permissões novas.

Recarregue extensão e aba uma vez para instalar o novo script. Não deslogue uma
conta funcionando só para testar. QR/entrada de telefone foram verificados num
perfil desvinculado; etapas posteriores de código e vínculo real ainda não foram
exercitadas. [Evidência e limites](docs/login-surface-plan.md).

## Conversas com o mesmo nome

Novos recentes e membros de coleção podem guardar o **LID opaco**, sem telefone.
A busca continua pelo nome, mas exige a chave correta antes de abrir e ao confirmar
o cabeçalho. Dois números com o mesmo título não são fundidos. Itens antigos não
recebem chave por aproximação; para vinculá-los, remova/reinclua a partir da conversa
certa. Recarregue extensão e aba, abra o número desejado e teste o recente.
378 testes passaram; o usuário confirmou a reabertura real e autorizou concluir.
[Privacidade e teste](docs/lid-conversation-identity.md).

## Voltar ao overlay de foco

Entrar na tela cega agora solicita **fechar/desselecionar a conversa nativamente**,
sem alterar sua marcação de leitura. Retome pelos recentes, busca ou coleções.
“Continuar conversa” foi retirado do card principal e das duas confirmações;
**canais e “Continuar no canal” permanecem como antes**. Se o fechamento falhar,
um aviso persistente informa que a conversa pode continuar ativa por trás.

Conversa focada visível e expiração visível dos cinco minutos continuam preservadas.
Recarregue extensão e aba. 354 testes passaram; confirmação de recebimento real
no overlay fica para o teste do usuário. [Escopo e teste curto](docs/blind-overlay-conversation-close.md).

## Marcar como não lida e sair da conversa

Use o **ícone de envelope à esquerda da lupa**, no cabeçalho da conversa. O tooltip
é **Marcar como não lida e sair da conversa**. O botão anterior da coluna lateral
foi removido. O principal caso é a conversa já focada, com a lista oculta: não é
preciso abrir o modo completo. O ícone não aparece em Canais, Status ou login.

A ação usa diretamente o modelo da conversa aberta: solicita **marcar como não lida**,
fecha/desseleciona e aguarda confirmação nativa, sem buscar pelo nome ou abrir menus.
Preserva o modo de origem:
- **Modo focado:** deixa busca vazia, recentes e coleções disponíveis.
- **Modo normal/lateral aberta:** mantém a lateral ao terminar e restaura a busca
  anterior, sem reiniciar nem prolongar o prazo original. Se o prazo vencer, a
  regra normal de expiração continua valendo.

Durante os segundos de processamento, aparece **Marcando como não lida…** com um
indicador de atividade. **No modo normal, a lateral permanece visível sob uma
camada translúcida de bloqueio**, com leve desfoque; cliques não atingem a lista.
No modo focado, ela continua oculta. A operação direta não abre menus nativos. Ao concluir, a extensão não duplica o aviso de sucesso nativo;
exibe aviso final somente em caso de erro. **Esc** ou **Alt+Shift+F** cancela.

É uma marcação do próprio WhatsApp, não um lembrete da extensão; abrir a conversa
em outro cliente pode marcá-la como lida novamente. Não desfaz recibos enviados.
Recarregue extensão e aba uma vez. O fluxo focado comum foi validado pelo usuário;
ícone, feedback e bloqueio visual no modo normal também foram aceitos, encerrando
o item original. A revisão direta foi implementada após teste nativo e aguarda
validação do botão instalado (337 testes); o caso específico de Arquivadas não é inferido. [Detalhes e teste](docs/mark-unread-and-deselect.md).

## Não lidas em Arquivadas — em validação

No modo normal ou com a lateral aberta, Arquivadas ganha o botão **Não lidas**
no cabeçalho. O filtro usa os modelos e o painel nativos, sem varrer a lista por
rolagem ou alterar marcações/arquivamento. Desativar restaura a lista atual completa.
Implementado com 322 testes; ativação/desativação, saída/retorno e foco validados
no Chrome de diagnóstico. O usuário validou o resultado e autorizou encerrar o item. Recarregue
extensão e aba antes de testar. [Detalhes](docs/archived-unread-filter.md).

## Como documentar o MVP

- `README.md`: uso atual, instalação, teste e limitações práticas.
- `docs/product-log.md`: dores observadas, decisões de design, aprendizados e backlog para uma futura reconstrução.
- `docs/github-backup-policy.md`: autorização limitada de push e verificação diária contra trabalho local sem backup.
- `mobile-conversation-launcher/`: experimento separado de launcher mobile/PWA para abrir WhatsApp direto em conversas intencionais.

## Objetivo do Protótipo 1

Reduzir captura atencional ao abrir `web.whatsapp.com`:

- esconde o painel lateral (`#side`) por padrão;
- mostra uma tela neutra de **Modo foco**;
- inclui uma primeira opção **Buscar conversa**, que abre a busca nativa com tentativa de reduzir previews/badges;
- durante a busca, oculta resultados até que pelo menos 3 letras sejam digitadas e espera 1 segundo antes da primeira exibição, evitando revelar recentes durante a digitação inicial;
- ao escolher uma conversa no modo busca, volta automaticamente para conversa focada com a lateral escondida;
- nesse estado pós-busca, mostra um botão contextual **Buscar** no topo da área lateral ocultada para buscar outra conversa sem voltar ao overlay;
- mantém na memória da aba até 10 **Conversas em andamento**, ordenadas pela última abertura: mostra 5 por padrão e permite revelar as outras 5 explicitamente, mantendo a escolha de expansão durante a sessão; seleção no modo completo, busca focada, coleção, recentes ou **Continuar conversa** atualiza a lista; receber mensagens ou aparecer na lateral não adiciona conversas; os títulos não são persistidos nem entram no awareness;
- permite adicionar uma conversa focada a até 5 **Coleções** persistentes de até 10 conversas, recolhidas por padrão na própria tela de conversa focada para alternância direta; nomes de coleção, títulos escolhidos e LID opaco opcional ficam no armazenamento isolado da extensão;
- ao entrar em **Buscar** com campo vazio, oferece recentes e coleções recolhidas para escolha direta, mesmo sem conversa aberta; oculta os ramos nativos concorrentes abaixo da busca sem mover a seção, que tem fundo opaco; ao digitar, esconde essas opções, e ao limpar o campo volta a mostrá-las;
- na reabertura por recentes/coleções, aguarda um alvo exato único em duas sondagens consecutivas; duplicidade persistente falha fechada, com diagnóstico estrutural copiável sem nomes;
- ao voltar ao overlay cego, solicita desseleção nativa da conversa sem alterar leitura e oferece retomada pelos recentes; canais mantêm **Continuar no canal aberto**;
- durante o carregamento inicial do WhatsApp Web, mantém a tela cega e substitui o aviso textual por uma barra de carregamento sem ações clicáveis;
- mostra há quanto tempo o WhatsApp normal não é aberto, para aumentar consciência de reaberturas impulsivas;
- oferece **Ver padrão de uso**, uma síntese voluntária e local da coreografia de abertura do modo normal, com retenção máxima de 14 dias e controles para pausar/apagar;
- antes de abrir o modo normal, pergunta de forma neutra a intenção, com opções estruturadas — incluindo processar pendências/não lidas — e nota livre opcional;
- permite voltar ao modo foco antes de declarar uma intenção, registrando somente a ocorrência e o tempo levado, sem inferir o motivo;
- oferece uma válvula de escape: **Ver WhatsApp normal por 5 min**, mantendo a pausa consciente de 8s depois da declaração; se o modo normal foi aberto há menos de 10 min, exige confirmação explícita sem countdown automático;
- ao fim dos 5 minutos, em aba visível e focada, preserva a conversa ou o canal aberto com conteúdo lateral oculto e a coluna de Canais reservada, sem expandir o canal; Status aberto continua sem menus da extensão e fechar seu visualizador após o prazo retorna imediatamente ao foco. Listas sem conteúdo selecionado e sessões inativas retornam ao foco cego. A exceção não renova o prazo; troca de pessoa em Status permanece permitida. No Modo foco, um canal selecionado oferece **Continuar no canal aberto**, sem renovar o prazo ou navegar para Chats. Atenção: a regra atual ainda volta ao foco se o documento não tiver foco no vencimento, mesmo com aba visível; o Navigator confirmou manter essa política para priorizar foco. [Evidência e validação Chrome pendente](docs/surface-aware-expiry.md);
- adiciona botão vertical **Voltar ao modo foco** na barra lateral esquerda, para não cobrir conteúdo da conversa;
- adiciona botão **Lateral** para mostrar/ocultar a barra lateral no modo full/manual;
- adiciona atalhos `Alt+Shift+F` para voltar ao modo foco e `Alt+Shift+L` para mostrar/ocultar lateral;
- recarregar a página sempre volta ao modo foco, sem esperar os 5 minutos.

A busca limpa própria ainda não existe. O protótipo atual usa a busca nativa do WhatsApp em um estado intermediário de menor ruído.

## Como instalar localmente no Chrome

1. Abra `chrome://extensions`.
2. Ative **Developer mode** / **Modo do desenvolvedor**.
3. Clique em **Load unpacked** / **Carregar sem compactação**.
4. Selecione a pasta clonada deste projeto.
5. Abra ou recarregue `https://web.whatsapp.com`.

## Atalhos e teste do prazo

Clique no ícone da extensão no Chrome para consultar **informações e atalhos**.
O popup antigo de clipboard/ZIP foi retirado; use **Ajustar cópia** na barra lateral.

- **Alt+Shift+F:** voltar ao Modo foco.
- **Alt+Shift+L:** alternar a lateral quando disponível.
- **Alt+Shift+T:** alternar **10 segundos (teste)** / **5 minutos** para a próxima
  abertura do modo normal. Um aviso confirma e o botão existente mostra “10s (teste)”.

Depois da recarga única para instalar esta atualização, não precisa recarregar,
editar arquivo ou pedir ao assistente para alternar. Não modifica prazo já iniciado,
a barreira de oito segundos ou um Continue sem timer. A opção fica só na aba;
recarregá-la restaura cinco minutos. Para testar: ative 10s, abra modo normal,
selecione canal/Status e mantenha o WhatsApp em foco durante o vencimento.

A regra antiga de foco foi confirmada pelo Navigator: documento sem foco ou aba
oculta ao expirar retorna ao Modo foco, mesmo em canal/Status. Falsos negativos
são preferidos à distração prolongada; não ampliar a exceção para outra janela.

## Diagnóstico de retorno inesperado

Após recarregar extensão e aba, o último retorno ao foco fica registrado **somente
na memória da aba**, sem aviso automático, nomes, mensagens ou identificadores.
Se fechar inesperadamente, use **Ver padrão de uso → Copiar diagnóstico do último
retorno** e envie o JSON antes de recarregar ou provocar outro retorno. Inclui as
checagens de foco/visibilidade antes e depois da normalização, motivo e idade da
última interação capturada. Não muda a regra de expiração nem os testes de 10s.
[Detalhes](docs/surface-aware-expiry.md#last-return-diagnostic--silent-and-transient).

## Ajustar trecho de conversa no clipboard

Com **um único participante** no trecho, os rótulos (`Eu:` / `Pessoa 1:`) são omitidos,
também no Markdown extraído. A contagem inclui autores de citações reconhecidas:
se uma segunda pessoa é citada, os rótulos permanecem para evitar ambiguidade.
Texto, horários (quando mantidos), continuações e quebras de linha são preservados.

Clique em **Ajustar cópia**, junto de **Foco** e **Lateral**. Abre um menu compacto:

- **Trocar nomes**: substitui imediatamente o clipboard, mantendo datas.
- **Trocar nomes e tirar datas**: substitui imediatamente, removendo timestamps dos cabeçalhos.
- **Tirar datas**: remove somente os timestamps dos cabeçalhos; preserva nomes, citações e texto, inclusive quando há só um participante.
- **Revisar texto…**: abre a prévia Original/Resultado em janela isolada; controles no topo, fixos durante rolagem.
- **ZIP → Markdown…**: abre uma tela exclusiva de arquivo, sem ler o clipboard.

As três ações rápidas não abrem janela nem exigem confirmação adicional. Um aviso
curto confirma o resultado sem mostrar conteúdo. Formato desconhecido mantém o
clipboard. Cliques sintéticos da página são ignorados. O texto é processado numa página interna invisível (`offscreen`) da extensão,
não no contexto do WhatsApp. O menu e o worker trocam apenas ação e resultado;
o texto não é renderizado no DOM do WhatsApp nem enviado ao background.
Não há monitoramento, histórico ou persistência de texto.

Na revisão, a opção de data/hora atualiza só a prévia; **Substituir clipboard** aplica
o resultado. Fechar descarta os textos. ZIP tenta abrir o seletor ao entrar; se o
Chrome bloquear abertura automática, clique em Selecionar ZIP. O botão foi retirado
do Modo foco. O ícone da extensão agora contém somente informações e atalhos.
Recarregue extensão e aba (a atualização adiciona a permissão técnica `offscreen`).
O caminho rápido anterior falhou no Chrome do usuário ao ler do contexto da página;
a correção offscreen foi confirmada provisoriamente pelo usuário. Revisar texto
continua disponível no menu lateral. Formato reconhecido:
`[12:51, 06/10/2026] Nome: Texto`. Renato C vira Eu; outros autores e citações
recebem Pessoa N. Datas e nomes podem ser tratados separadamente pelo menu.

O clipboard é lido e substituído **somente nesse clique**, usando as permissões
`clipboardRead`/`clipboardWrite`. O caminho rápido também usa `offscreen` para
operar numa página interna, sem abrir janela. Não há monitoramento, histórico, envio ou
armazenamento de texto/mapa de nomes. Texto sem cabeçalhos reconhecidos é recusado.
O original no clipboard será substituído: copie novamente da origem se precisar.
Nomes no corpo, telefones, links e datas mencionadas nas mensagens permanecem;
revise antes de compartilhar. Este modo não altera o mapeamento de nomes do ZIP.
O popup legado foi removido; a ação rápida pelo menu lateral é o acesso principal.

## Extrair Markdown de um ZIP exportado

1. Recarregue a extensão em `chrome://extensions` após esta atualização.
2. Na barra lateral do WhatsApp, clique em **Ajustar cópia → ZIP → Markdown…**.
3. Selecione o ZIP exportado em Downloads.
4. Escolha **Só extrair o .md**, **Trocar nomes**, **Trocar nomes e tirar datas** ou **Tirar datas**. O download começa com um clique, sempre com o nome **`chat.md`**.

**Só extrair** preserva os bytes do Markdown. **Tirar datas** remove a data da exportação e os horários reconhecidos nos cabeçalhos das mensagens, sem mexer em datas escritas no texto.

Ao trocar nomes, o título `Exportação de conversas do WhatsApp: …` vira `…: Chat`. O rótulo nativo **Você** vira **Eu**, inclusive em citações, sem consumir um número de Pessoa. Autores no formato
`[10:09 AM] **Nome:**` e citações `> _Nome:` recebem **Pessoa 1, Pessoa 2…**, com o
mesmo número para o mesmo rótulo. A numeração recomeça em cada export; rótulos
realmente distintos não são unificados como se fossem a mesma pessoa.

**Não é anonimização completa:** nomes e datas no corpo, telefones, links, anexos
e outras pistas permanecem. Revise antes de compartilhar. Markdown deve
estar em UTF-8 válido. Não há leitura do chat aberto. O ZIP original **não é apagado**. O download usa a configuração normal do
Chrome; confira a pasta ou escolha de destino. Fechar o popup descarta o resultado
em memória; selecione novamente se necessário. A extração de ZIP não usa as permissões de clipboard; elas são usadas apenas na ação explícita de ajuste de trecho copiado.

Limites: ZIP até 64 MB; Markdown até 16 MB; um único arquivo chamado `chat.md`
(inclusive em subpasta); ZIP simples, sem criptografia/ZIP64, com armazenamento ou
Deflate. Integridade CRC/tamanho é verificada. Arquivos ausentes, ambíguos,
corrompidos ou incompatíveis são recusados, sem escolher um resultado arbitrário.
Não há monitoramento automático de downloads. O fluxo foi validado manualmente pelo usuário no Chrome com um export real,
incluindo a pseudonimização dos rótulos; os testes usam somente fixtures sintéticas.

## Desenvolvimento sem recarregar a aba toda

A extensão tem um pequeno hot-refresh de desenvolvimento. Isso é **dev-only** e deve ser removido/gateado antes de qualquer distribuição pública.

Depois de uma recarga única da extensão e da aba, o `content.js` passa a buscar a cada 1 segundo:

- `focus.css`
- `dev-config.json`

Isso permite ajustar CSS, posição do botão e seletores de ocultação sem recarregar o WhatsApp Web.

Ainda precisa recarregar quando mudar:

- `manifest.json`;
- `content.js`;
- permissões;
- arquivos novos não declarados em `web_accessible_resources`.

Para ajustes de ruído visual, prefira editar `dev-config.json`.

## Como testar

1. Ao abrir WhatsApp Web, enquanto a interface ainda carrega, o card de foco deve aparecer sem ações e com uma barra de carregamento no lugar do aviso textual.
2. Quando o WhatsApp estiver pronto, a tela deve mostrar **Modo foco** com ações disponíveis.
3. O painel lateral de conversas não deve aparecer.
4. Clique em **Buscar conversa**.
5. A lateral deve aparecer para permitir a busca nativa, sem mostrar resultados antes de 3 letras.
6. Digite ou cole 3 letras; deve aparecer um indicador de filtragem antes dos resultados.
7. Selecione uma conversa; a lateral deve sumir automaticamente depois da seleção.
8. Clique em **Voltar ao modo foco** para retornar à tela neutra.
9. Teste `Alt+Shift+F` para voltar ao modo foco e `Alt+Shift+L` para mostrar/ocultar a lateral no modo full/manual.
10. Volte ao overlay cego por **Foco**; a conversa deve ser desselecionada nativamente.
11. Reabra pelos recentes; **Continuar conversa** não deve aparecer, nem nas confirmações do modo normal.
12. Clique em **Ver WhatsApp normal por 5 min** e valide a pausa consciente com opções **Continuar na conversa**, **Cancelar** e **Abrir agora**.
13. Durante o modo normal, clique em **Voltar ao modo foco** para encerrar a liberação antes dos 5 minutos.
14. Confirme que a tela de foco mostra há quanto tempo o WhatsApp normal não é aberto.
15. Abra **Ver padrão de uso** e confirme que os contadores refletem somente ações da extensão.
16. Teste pausar/retomar a coleta; depois teste apagar os dados locais.
17. Em uma conversa focada, clique em **Adicionar à coleção**, crie uma coleção e adicione outra conversa.
18. Abra mais de cinco conversas intencionalmente; confirme que cinco aparecem por padrão, use **Mais 5** para revelar as demais e alterne entre conversas. A expansão deve permanecer até ser recolhida manualmente ou a aba ser recarregada.
19. Sem voltar ao overlay, expanda uma coleção na tela de conversa focada e abra conversas em sequência; a seção permanece visível e expandida durante a troca, preservando a rolagem. Recolhidos, os recentes ainda reservam espaço para cinco itens, mesmo vazios, para não empurrar a coleção ao incluir uma conversa.
20. Recarregue a página, abra uma conversa focada e confirme que a coleção persiste recolhida e os títulos recentes não persistem.

## Limitações conhecidas

- O seletor principal da lateral é `#side`, que pode mudar se o WhatsApp alterar o DOM.
- A busca limpa própria ainda não existe; o estado “Buscar conversa” usa a busca nativa do WhatsApp com redução visual parcial.
- Se nenhuma conversa estiver aberta, o botão “Continuar na conversa aberta” pode deixar uma área vazia — isso é aceitável neste v0.
- O overlay usa `hidden`; há uma regra CSS explícita para impedir que o estilo `display: flex` sobrescreva o estado oculto.
