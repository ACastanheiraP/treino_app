# Motus no iPhone

App para ver corrida, bicicleta e natação, registar treinos de força e seguir um plano de treino. Funciona sem internet e sem servidor: os dados ficam só no telemóvel de quem a usa.

## Instalar no iPhone

1. Abrir a página da app no Safari.
2. Carregar em Partilhar e em «Adicionar ao ecrã principal».
3. Abrir a app pelo ícone novo, ainda com internet, e esperar até aparecerem os bonecos.

A app instala-se vazia. Os dados entram pelo botão da nuvem, no canto de cima: a base de dados, treinos programados ou a exportação da app Saúde. É também aí que se guarda.

## Atualizar

Publicar sempre no mesmo endereço, senão os dados não passam para a versão nova. Em cada versão, mudar `VERSAO` em `sw.js`.

## Ficheiros

- `index.html`, `painel.js`, `painel.css`, `cena.js`, `bonecos.js`: gerados a partir do painel do computador. Não se mudam aqui
- `movel.js`, `movel.css`: os ecrãs do telemóvel, guardar, carregar e importar
- `ginasio.js`, `ginasio.css`: treinos de força
- `base.js`: formato da base de dados e regras para juntar sem repetir
- `cofre.js`: dados no telemóvel
- `saude.js`: leitura da exportação da app Saúde
- `nomes.js`: nomes de ficheiros
- `tema.js`: aplica a cor escolhida antes de a app se desenhar
- `sw.js`, `manifest.webmanifest`: instalação e uso sem internet
- `teste/`: ecrã mínimo, com dados inventados, para provar no iPhone o guardar e o carregar. Instala-se à parte
- `testes/app.py`, `testes/guardar.py`: testes automáticos, só com dados inventados

## Créditos

- Músculos: BodyParts3D, © The Database Center for Life Science, licença CC BY-SA 2.1 Japão. O modelo em `bonecos.js` é derivado e mantém a mesma licença.
- Letra: Familjen Grotesk, licença SIL OFL 1.1 (ver `OFL-FamiljenGrotesk.txt`).
- Desenho 3D: three.js, licença MIT, © three.js authors.
