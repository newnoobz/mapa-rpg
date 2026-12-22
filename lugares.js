/* TUDO AQUI É PÚBLICO: qualquer jogador consegue ler este arquivo no GitHub.
   Só escreva o que o grupo já descobriu.

   x e y: posição em % da imagem (x a partir da esquerda, y a partir do topo).
   Lugar sem x e y aparece só na lista da cidade.
   mapa: em qual mapa o pino aparece. entrar: mapa da cidade que o lugar abre.
   rotulo: lado do nome (direita, esquerda, cima, baixo).
   Opcionais: imagem: "arquivo.jpg" no lugar, retrato: "arquivo.jpg" na pessoa. */
window.MAPAS = {
  "continente": {
    nome: "Continente", imagem: "mapa-publico.jpg", largura: 1300, altura: 2000,
    nevoa: "nevoa-mascara.webp",
    foco: { x: 47.7, y: 54.6, largura: 460, altura: 460 }
  },
  "pedra-baixa": { nome: "Pedra Baixa", imagem: "pedra-baixa.jpg", largura: 952, altura: 1192 },
  "grande-mercado": { nome: "Grande Mercado", imagem: "grande-mercado.jpg", largura: 1058, altura: 905 }
};

window.LUGARES = [
  { id: "pedra-baixa", nome: "Pedra Baixa", tipo: "Cidade", mapa: "continente", x: 44.5, y: 55, rotulo: "direita",
    entrar: "pedra-baixa",
    texto: "Entre vila e cidade, cercada por uma muralha e cortada por um rio. Foi aqui que a aventura começou." },
  { id: "grande-mercado", nome: "Grande Mercado", tipo: "Cidade grande", mapa: "continente", x: 53, y: 52, rotulo: "cima",
    entrar: "grande-mercado",
    texto: "O maior centro comercial da região, com uns 18 mil habitantes, às margens do Rio das Trocas. É onde o grupo está agora." },
  { id: "bosque-sombrio", nome: "Bosque Sombrio", tipo: "Floresta", mapa: "continente", x: 40.5, y: 53, rotulo: "cima",
    texto: "O bosque onde o grupo derrotou a Fera, um lobo gigante, na primeira missão." },
  { id: "baixaverde", nome: "Baixaverde", tipo: "Vila", mapa: "continente", x: 42.5, y: 58.5, rotulo: "baixo",
    texto: "A Fera do Bosque Sombrio atacava esta vila à noite, até o grupo dar um fim nela." },

  { id: "praca-sino", nome: "Praça do Sino Velho", tipo: "Praça", mapa: "pedra-baixa", x: 48.1, y: 21.3,
    texto: "O centro de Pedra Baixa, ao pé da torre do sino." },
  { id: "posto-guilda", nome: "Posto da Guilda", tipo: "Guilda dos Aventureiros", mapa: "pedra-baixa", x: 24.2, y: 35,
    texto: "Fica a oeste da praça. No mural são pregados os contratos para aventureiros.",
    pessoas: [{ nome: "Tobias Malho-Firme", papel: "Líder da guilda" }, { nome: "Mira Folhaverde", papel: "Vice-líder da guilda" }] },
  { id: "machado-torto", nome: "Taverna do Machado Torto", tipo: "Taverna", mapa: "pedra-baixa", x: 70.6, y: 36,
    texto: "A leste da praça.", pessoas: [{ nome: "Lia Pimenta", papel: "Taverneira" }] },
  { id: "mercado-ponte", nome: "Mercado da Ponte", tipo: "Mercado", mapa: "pedra-baixa", x: 29.4, y: 55.5,
    texto: "Barracas a sudoeste da praça, junto ao rio." },
  { id: "portao-leste", nome: "Portão da Estrada Leste", tipo: "Portão", mapa: "pedra-baixa", x: 69, y: 68,
    texto: "A saída da cidade perto da ponte." },
  { id: "loja-boris", nome: "Loja do Boris", tipo: "Loja", mapa: "pedra-baixa", x: 12.8, y: 36.5,
    texto: "Ao lado do Posto da Guilda. Compra e vende de tudo.", pessoas: [{ nome: "Boris Cascalho", papel: "Mercador" }] },
  { id: "fazenda", nome: "Fazenda", tipo: "Fora da muralha", mapa: "pedra-baixa", x: 94, y: 40, rotulo: "esquerda",
    texto: "A leste de Pedra Baixa, do lado de fora da muralha.", pessoas: [{ nome: "Dona Elma", papel: "Pastora" }] },

  { id: "mil-barracas", nome: "Praça das Mil Barracas", tipo: "Distrito", mapa: "grande-mercado", x: 50.8, y: 50,
    texto: "O centro da cidade, em volta da torre do sino: barracas, bens comuns, tavernas e muito boato." },
  { id: "forjas", nome: "Distrito das Forjas", tipo: "Distrito", mapa: "grande-mercado", x: 85.6, y: 43.4, rotulo: "esquerda",
    texto: "O leste da cidade. Ferreiros, armeiros, alquimistas e artesãos que aceitam encomendas." },
  { id: "sete-balancas", nome: "Bairro das Sete Balanças", tipo: "Distrito", mapa: "grande-mercado", x: 52, y: 17,
    texto: "O norte da cidade. Guildas, bancos, nobres comerciantes e leilões." },
  { id: "cais", nome: "Cais das Correntes", tipo: "Distrito", mapa: "grande-mercado", x: 18.6, y: 33.3,
    texto: "O oeste da cidade, no Rio das Trocas. Docas, armazéns e barcos." },
  { id: "agulha-de-prata", nome: "A Agulha de Prata", tipo: "Ateliê", mapa: "grande-mercado",
    texto: "O ateliê de Matilda, perto da Praça das Mil Barracas. A agulha que ela usa para fazer as roupas foi roubada.",
    pessoas: [{ nome: "Matilda", papel: "Estilista e dona do ateliê" }] },
  { id: "guilda-mercado", nome: "Guilda do Grande Mercado", tipo: "Guilda dos Aventureiros", mapa: "grande-mercado",
    texto: "Onde o grupo encontra contratos no Grande Mercado.", pessoas: [{ nome: "Zerah Kross", papel: "Recepcionista" }] }
];

/* lugar: em qual cidade o rumor aparece. */
window.RUMORES = [
  { nome: "Mercado das Sombras", lugar: "grande-mercado",
    texto: "O nome apareceu ligado a uma moeda que o grupo encontrou. O que é, ninguém do grupo sabe direito." }
];
