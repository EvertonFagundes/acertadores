# ⚽ Acertadores

Jogo online multiplayer de perguntas de **sim ou não**. Um jogador de futebol é sorteado em segredo, uma pessoa vira o **Guardião do Segredo** e os outros precisam descobrir quem é — perguntando, arriscando palpites e passando a vez.

> Um jogador secreto. Uma pessoa responde. Todos perguntam. Quem acertar primeiro vence.

**Jogar agora:** https://acertadores.onrender.com

## Como funciona

1. **Crie a sala** e compartilhe o código (ou o link) com os amigos. A sala aceita até 100 jogadores (um limite de segurança).
2. Quando o anfitrião inicia, o jogo sorteia:
   - um **Guardião do Segredo** (um dos jogadores);
   - um **jogador de futebol secreto** do banco com 330 nomes.
3. Só o Guardião vê quem é o jogador secreto.
4. Cada acertador, na sua vez, faz **uma pergunta** que só pode ser respondida com **Sim** ou **Não**.
5. Depois da resposta, quem perguntou pode **adivinhar** o jogador secreto ou **passar a vez**.
   - Acertou? Ganha a partida.
   - Errou? A vez passa para o próximo.
6. Se ninguém acertar, a rodada continua com perguntas até alguém cravar.
7. Sem ideia? Na sua vez, troque a pergunta por uma **dica** (cada jogador tem direito a uma por partida): país, posição, época e a inicial do nome são liberadas uma a uma.
8. Se a mesa travar, o anfitrião pode tocar em **Desistir** para revelar o jogador secreto e encerrar a rodada sem vencedor.

## Modos de jogo

- **Online (padrão)**: cada jogador entra pelo link no próprio celular, de onde estiver. O acertador da vez digita a pergunta e o Guardião responde Sim/Não no jogo.
- **Presencial**: todos na mesma mesa. O anfitrião troca o modo no lobby, as perguntas podem ser faladas e o acertador da vez registra no app. O Guardião vê o segredo no celular e responde.

O anfitrião pode trocar o modo no lobby, antes do sorteio. A mecânica, o sorteio e o histórico são os mesmos nos dois modos.

## Recursos

- Salas privadas com código de 5 caracteres e link de convite.
- Convite rápido por link, código ou WhatsApp.
- Modo online e modo presencial, com troca pelo anfitrião no lobby.
- Sorteio aleatório de Guardião e de jogador secreto.
- **Dicas progressivas**: país, posição, época e inicial do nome — cada jogador pode trocar a própria pergunta por uma dica.
- **Desistência**: o anfitrião encerra a rodada e revela o jogador secreto quando a mesa trava.
- Histórico da mesa com perguntas, respostas e palpites.
- Painel privado do Guardião com país, posição e época do jogador secreto.
- Reconexão automática ao atualizar a página.
- Som discreto, confete no acerto, layout responsivo e tema de campo de futebol.
- Banco com **330 jogadores** e aliases para aceitar palpites como “Messi”, “CR7” ou “Fenômeno”.
- **Revelação com foto**: no fim da partida, o jogador secreto aparece com nome, país, posição, época e uma foto local (todos os 330 jogadores têm foto).
- Sem banco de dados: o estado das salas fica em memória no servidor.

## Rodar em qualquer lugar

### Docker (recomendado para portabilidade)

Com o Docker instalado, o jogo roda igual em Windows, Linux, macOS ou num servidor:

```bash
docker build -t acertadores .
docker run --rm -p 3000:3000 acertadores
```

Ou, com Docker Compose:

```bash
docker compose up -d
```

Abra `http://localhost:3000`. A imagem já inclui as 155 fotos e usa a variável `PORT` para escolher a porta.

### Publicar online

- **Render**: o `render.yaml` já está pronto. No painel da Render, escolha **New → Blueprint**, conecte este repositório do GitHub e confirme. A Render define a porta via `PORT` e dá um endereço público `https://...onrender.com`. No plano free, o serviço hiberna após um tempo sem acesso e demora alguns segundos para acordar.
- **Railway / Fly.io / VPS**: qualquer serviço que rode Node.js 18+ e aceite WebSockets funciona. Use `npm start` ou o `Dockerfile`.
- **Túnel temporário** (sem conta, enquanto o seu PC estiver ligado): rode o app localmente e use `cloudflared tunnel --url http://localhost:3000` ou `ngrok http 3000`. O link público funciona de qualquer lugar, mas muda quando o túnel reinicia.

## Rodar localmente

Requisitos: **Node.js 18+**.

```bash
npm install
npm start
```

Abra [http://localhost:3000](http://localhost:3000). O terminal também mostra o endereço da sua rede local, útil para jogar com quem está no mesmo Wi-Fi. Para publicar online, veja [Rodar em qualquer lugar](#rodar-em-qualquer-lugar).

## Estrutura

```
acertadores/
├── server.js              # HTTP + Socket.IO + regras do jogo
├── lib/footballers.js     # banco de jogadores, normalização e aliases
├── lib/player-photos.json # mapa de fotos por jogador
├── scripts/
│   └── build-player-photos.js # baixa as fotos da Wikipédia
├── public/
│   ├── index.html         # telas: entrada, lobby e jogo
│   ├── style.css          # identidade visual e responsividade
│   ├── app.js             # cliente em tempo real
│   └── photos/            # fotos usadas na revelação
├── tests/simulate.js      # simulação automatizada de uma partida
├── Dockerfile             # imagem para rodar em qualquer máquina
├── compose.yaml           # atalho com docker compose
├── render.yaml
└── package.json
```

## Fotos dos jogadores

As fotos ficam em `public/photos/` e são servidas pelo próprio jogo, então a revelação funciona mesmo offline. O mapa `lib/player-photos.json` liga o `id` de cada jogador ao arquivo local e à página de origem na Wikipédia.

Para baixar/atualizar as fotos (precisa de internet):

```bash
npm run photos
```

O script consulta a Wikipédia em inglês, baixa as imagens em tamanho de exibição e reescreve o mapa. Se um jogador ficar sem foto, a revelação mostra as iniciais do nome como reserva — o jogo continua funcionando.

As imagens pertencem aos seus autores e estão sob licenças livres da Wikimedia Commons; o crédito “Foto: Wikipédia” na tela leva à página do jogador.

## Personalizar o banco de jogadores

Edite `lib/footballers.js`. Cada item segue este formato:

```js
{
  id: 'nome-unico',
  name: 'Nome Completo',
  country: 'País',
  position: 'Atacante', // Goleiro, Zagueiro, Lateral, Volante, Meia ou Atacante
  era: 'Ativo',         // ou um intervalo, ex.: '1990–2005'
  aliases: ['apelido', 'nome curto'],
}
```

Os `aliases` são usados para validar palpites. Se dois jogadores gerarem o mesmo apelido normalizado, o palpite fica ambíguo e o jogo pede o nome completo.

## Testes

Com o servidor rodando em outra porta (para não conflitar com o jogo):

```bash
# terminal 1
PORT=3100 npm start

# terminal 2
URL=http://localhost:3100 npm run simulate
```

No Windows PowerShell:

```powershell
$env:PORT=3100; npm start
# em outro terminal:
$env:URL='http://localhost:3100'; npm run simulate
```

O teste cria uma sala com três clientes, valida o sorteio, esconde o segredo dos acertadores, pergunta, responde, erra, acerta e inicia uma revanche.

## Observações

- O estado das salas é mantido em memória. Reiniciar o servidor encerra as partidas.
- Cada aba do navegador pode ser um jogador diferente (a sessão fica em `sessionStorage`); recarregar a aba retoma o mesmo lugar.
- A gravação de jogadores é feita com texto escapado no cliente; não há HTML de usuário injetado.
