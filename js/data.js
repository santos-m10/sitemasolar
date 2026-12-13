/* Dados dos planetas.
 * cor: [tom claro, tom escuro] usados na arte CSS e na esfera 3D.
 * raio e distancia: escala artística da cena 3D (não é a escala real).
 * dias: período orbital real em dias terrestres (define a velocidade relativa). */

const PLANETAS = [
  {
    id: 'mercurio', nome: 'Mercúrio', cor: ['#c9c2b8', '#6e675f'], raio: 0.9, distancia: 14, dias: 88,
    resumo: 'O menor planeta e o mais próximo do Sol.',
    massa: '3,30 × 10²³ kg', diametro: '4.879 km', temp: '167 °C',
    comp: 'Rocha e um grande núcleo de ferro', ano: '88 dias terrestres', luas: '0',
    curiosidades: [
      'Um dia solar em Mercúrio dura cerca de 176 dias terrestres, o dobro do seu ano.',
      'Sem atmosfera relevante, a temperatura vai de 430 °C de dia a −180 °C à noite.',
      'Sua superfície é cheia de crateras e lembra a da Lua.'
    ]
  },
  {
    id: 'venus', nome: 'Vênus', cor: ['#f3d9a0', '#b9772f'], raio: 1.6, distancia: 20, dias: 225,
    resumo: 'O planeta mais quente, coberto por nuvens densas.',
    massa: '4,87 × 10²⁴ kg', diametro: '12.104 km', temp: '464 °C',
    comp: 'Rocha; atmosfera de CO₂ com nuvens de ácido sulfúrico', ano: '225 dias terrestres', luas: '0',
    curiosidades: [
      'É mais quente que Mercúrio por causa de um efeito estufa extremo.',
      'Gira ao contrário: no céu de Vênus, o Sol nasce no oeste.',
      'A pressão na superfície equivale a mais de 900 m debaixo d\u2019água na Terra.'
    ]
  },
  {
    id: 'terra', nome: 'Terra', cor: ['#6fb7ff', '#1f5fa8'], raio: 1.7, distancia: 27, dias: 365.25,
    resumo: 'Nosso lar e o único mundo com vida conhecida.',
    massa: '5,97 × 10²⁴ kg', diametro: '12.742 km', temp: '15 °C',
    comp: 'Rocha e ferro; atmosfera de nitrogênio (78%) e oxigênio (21%)', ano: '365,25 dias', luas: '1',
    curiosidades: [
      'Cerca de 71% da superfície é coberta por água líquida.',
      'É o planeta mais denso do Sistema Solar.',
      'O campo magnético protege a vida das partículas do vento solar.'
    ]
  },
  {
    id: 'marte', nome: 'Marte', cor: ['#e58a5b', '#8f3a1c'], raio: 1.2, distancia: 34, dias: 687,
    resumo: 'O planeta vermelho, alvo das próximas missões tripuladas.',
    massa: '6,42 × 10²³ kg', diametro: '6.779 km', temp: '−65 °C',
    comp: 'Rocha rica em óxido de ferro; atmosfera fina de CO₂', ano: '687 dias terrestres', luas: '2 (Fobos e Deimos)',
    curiosidades: [
      'Abriga o Monte Olimpo, vulcão com cerca de 22 km de altura.',
      'Há sinais de que rios e lagos existiram ali no passado.',
      'O pôr do sol em Marte tem tons azulados.'
    ]
  },
  {
    id: 'jupiter', nome: 'Júpiter', cor: ['#e8c9a2', '#a0643a'], raio: 3.6, distancia: 50, dias: 4333,
    resumo: 'O maior planeta, um gigante gasoso com tempestades eternas.',
    massa: '1,90 × 10²⁷ kg', diametro: '139.820 km', temp: '−110 °C (topo das nuvens)',
    comp: 'Hidrogênio e hélio', ano: '11,9 anos terrestres', luas: 'Mais de 90',
    curiosidades: [
      'Teria espaço para mais de 1.300 Terras dentro dele.',
      'A Grande Mancha Vermelha é uma tempestade observada há mais de 300 anos.',
      'Seu dia dura menos de 10 horas, o mais curto entre os planetas.'
    ]
  },
  {
    id: 'saturno', nome: 'Saturno', cor: ['#f1deb0', '#b39251'], raio: 3.1, distancia: 66, dias: 10759,
    resumo: 'Famoso pelos anéis de gelo e rocha.',
    massa: '5,68 × 10²⁶ kg', diametro: '116.460 km', temp: '−140 °C',
    comp: 'Hidrogênio e hélio; anéis de gelo de água e rocha', ano: '29,5 anos terrestres', luas: 'Mais de 140',
    curiosidades: [
      'Sua densidade média é menor que a da água: ele boiaria numa piscina gigante.',
      'Os anéis têm até 280.000 km de largura, mas em geral poucas dezenas de metros de espessura.',
      'Titã, sua maior lua, tem atmosfera densa e lagos de metano.'
    ]
  },
  {
    id: 'urano', nome: 'Urano', cor: ['#b7ecf0', '#4aa3b0'], raio: 2.3, distancia: 82, dias: 30687,
    resumo: 'Um gigante de gelo que gira deitado.',
    massa: '8,68 × 10²⁵ kg', diametro: '50.724 km', temp: '−195 °C',
    comp: 'Hidrogênio, hélio e gelos de água, amônia e metano', ano: '84 anos terrestres', luas: '28',
    curiosidades: [
      'Seu eixo é inclinado cerca de 98°, então ele rola em volta do Sol.',
      'É o planeta de atmosfera mais fria, com mínimas perto de −224 °C.',
      'Foi o primeiro planeta descoberto com telescópio, em 1781.'
    ]
  },
  {
    id: 'netuno', nome: 'Netuno', cor: ['#6f93ff', '#2339a8'], raio: 2.3, distancia: 96, dias: 60190,
    resumo: 'O mais distante, com ventos mais rápidos que o som.',
    massa: '1,02 × 10²⁶ kg', diametro: '49.244 km', temp: '−200 °C',
    comp: 'Hidrogênio, hélio e gelos de água, amônia e metano', ano: '165 anos terrestres', luas: '16',
    curiosidades: [
      'Seus ventos passam de 2.000 km/h.',
      'Foi encontrado por cálculos matemáticos antes de ser visto, em 1846.',
      'Completou a primeira volta desde a descoberta em 2011.'
    ]
  }
];

/* Detalhes adicionais (ordens de grandeza das fichas técnicas da NASA; valores aproximados).
 * foto / credito: para usar uma foto real (ex.: NASA), informe a URL em "foto".
 * Se ela falhar, o retrato gerado a partir da textura local é mantido. */
const DETALHES = {
  mercurio: { dist: '57,9 milhões km (0,39 UA)', rot: '58,6 dias terrestres', faixa: '−180 a 430 °C', atm: 'Exosfera quase inexistente (oxigênio, sódio, hidrogênio).', luas: '0' },
  venus:    { dist: '108,2 milhões km (0,72 UA)', rot: '243 dias terrestres (rotação retrógrada)', faixa: 'quase constante, ~464 °C', atm: 'Atmosfera muito densa, ~96% de dióxido de carbono.', luas: '0' },
  terra:    { dist: '149,6 milhões km (1 UA)', rot: '23 h 56 min', faixa: 'recordes de −89 a 57 °C', atm: 'Nitrogênio (78%), oxigênio (21%) e traços de outros gases.', luas: '1' },
  marte:    { dist: '227,9 milhões km (1,52 UA)', rot: '24 h 37 min', faixa: '−140 a 20 °C', atm: 'Atmosfera fina, ~95% de dióxido de carbono.', luas: '2 (Fobos e Deimos)' },
  jupiter:  { dist: '778,5 milhões km (5,2 UA)', rot: '9 h 56 min', faixa: 'varia com a altitude; ~−110 °C no topo das nuvens', atm: 'Hidrogênio (~90%) e hélio, com nuvens de amônia.', luas: 'cerca de 95 (aprox.)' },
  saturno:  { dist: '1,43 bilhão km (9,58 UA)', rot: '~10 h 33 min', faixa: 'varia com a altitude; ~−140 °C no topo das nuvens', atm: 'Hidrogênio e hélio, com nuvens de amônia.', luas: 'mais de 270' },
  urano:    { dist: '2,87 bilhões km (19,2 UA)', rot: '17 h 14 min (rotação retrógrada)', faixa: '~−195 °C a 1 bar; mínimas de −224 °C', atm: 'Hidrogênio, hélio e metano, que dá a cor azul-esverdeada.', luas: 'cerca de 29' },
  netuno:   { dist: '4,50 bilhões km (30,1 UA)', rot: '16 h 6 min', faixa: '~−200 °C', atm: 'Hidrogênio, hélio e metano, com ventos supersônicos.', luas: '16' }
};
PLANETAS.forEach((p) => Object.assign(p, DETALHES[p.id], { foto: null, credito: '' }));
