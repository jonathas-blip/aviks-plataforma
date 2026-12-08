---
numero: 13
data: 2026-11-27
area: tecnologia
tipo: principal
titulo: O QR Code
subtitulo: Como um engenheiro japonês, olhando um tabuleiro de Go na hora do almoço, criou o quadradinho que hoje abre cardápios, valida passagens e paga contas
pergunta: Por que um código criado para rastrear peças de automóveis virou a porta de entrada dos pagamentos digitais?
personalidade: Masahiro Hara
capa: img:tabuleiro-go
frase: A empresa que criou o QR Code abriu mão de cobrar por ele e o espalhou pelo mundo. Às vezes, ganhar menos agora é ganhar muito mais depois.
---
# Abertura

Ele está no cardápio do restaurante, no boleto, na passagem aérea, na embalagem do remédio, na nota fiscal e na tela da maquininha do Pix. O **QR Code** — abreviação de *Quick Response Code*, "código de resposta rápida" — tornou-se tão comum que quase ninguém se pergunta de onde ele veio.

A resposta é surpreendente: ele nasceu em **1994**, no Japão, para resolver um problema bem pouco glamoroso — **rastrear peças de automóveis** em fábricas. E a ideia do seu desenho veio de um jogo de tabuleiro milenar.

# Deep Dive

## 1. O problema das fábricas

No início dos anos 1990, as fábricas japonesas de autopeças usavam **códigos de barras** tradicionais, de uma dimensão. Eles tinham dois limites:

- guardavam **pouca informação** — às vezes, uma caixa precisava de vários rótulos;
- eram lidos por um feixe de luz estreito, que exigia a etiqueta **bem posicionada e limpa** — algo difícil em ambientes com óleo, poeira e desgaste.

Na **Denso**, empresa do Grupo Toyota, uma equipe liderada pelo engenheiro **Masahiro Hara** recebeu a missão de criar um novo código **bidimensional**, capaz de guardar muito mais dados e de ser lido **rapidamente** e em qualquer ângulo.

## 2. A inspiração do Go

A inspiração veio durante uma partida de **Go**, jogo de tabuleiro de origem chinesa com pedras pretas e brancas, na hora do almoço. Hara percebeu que padrões de quadrados pretos e brancos em uma grade poderiam **codificar informação** nas duas direções — horizontal e vertical.

Faltava resolver um problema: como a câmera saberia **onde está o código** e em que posição ele está? A equipe criou os três grandes quadrados nos cantos, os **padrões de localização**. Para que eles nunca fossem confundidos com outros desenhos impressos, os pesquisadores analisaram publicações em busca da sequência de faixas pretas e brancas **menos usada** em material impresso. Encontraram a proporção **1:1:3:1:1** — exatamente a dos quadrados que você vê nos cantos de todo QR Code.

![](img:tabuleiro-go)

## 3. Como o QR Code funciona

Um QR Code é uma **matriz** de pequenos quadrados (módulos), que representam bits: escuro = 1, claro = 0.

- Os **três padrões de localização** permitem à câmera encontrar o código, girá-lo e corrigir a perspectiva antes de ler.
- Os dados podem ser gravados em quatro modos: **numérico, alfanumérico, binário** e **kanji** (o alfabeto japonês).
- Existem **40 versões** de tamanho: a menor tem 21 × 21 módulos; a cada versão, a grade ganha quatro módulos por lado.

## 4. O segredo: correção de erros

A característica mais engenhosa do QR Code é a **correção de erros Reed–Solomon**, uma técnica matemática que acrescenta dados de reserva ao código. Ela foi pensada para etiquetas manchadas de óleo nas fábricas, mas é o que faz o QR Code funcionar no mundo real: amassado, riscado ou parcialmente coberto.

Há **quatro níveis** de correção. No mais alto (nível H), o código pode perder até cerca de **30%** das suas palavras de dados e ainda ser lido, dependendo de onde está o dano. É por isso que muitas empresas colocam o **logotipo no centro** do QR Code: o leitor trata a área coberta como "danificada" e reconstrói a informação com os dados de reserva.

## 5. A decisão que espalhou o QR Code pelo mundo

A Denso Wave tinha **patentes** sobre a tecnologia, mas tomou uma decisão estratégica: **não cobrar** pelo uso do código padronizado. O uso é livre desde que siga os padrões documentados (JIS ou ISO/IEC). As patentes principais expiraram no Japão em 2014 e nos Estados Unidos e na Europa em 2015.

Para um executivo, essa é a lição de negócios mais interessante da história: ao abrir mão da cobrança, a empresa transformou sua invenção em **padrão mundial**. O nome "QR Code" continua sendo **marca registrada** da Denso Wave.

## 6. Do celular ao pagamento

Com os smartphones e suas câmeras, o QR Code saiu das fábricas e ganhou o consumidor:

- **Pagamentos na China.** A Alipay criou um método de pagamento por QR Code em **2011**, e os pagamentos móveis foram adotados rapidamente no país.
- **Índia.** Em **2016**, o banco central indiano lançou o **BharatQR**, um QR Code comum desenvolvido em conjunto pelas grandes bandeiras de cartões.
- **Brasil.** O **Pix**, tema da edição nº 6, usa QR Codes para substituir números de agência e conta e tornar o pagamento instantâneo e simples.
- **Pandemia.** A partir de 2020, restaurantes trocaram cardápios de papel por QR Codes na mesa, e certificados de vacinação passaram a ser verificados com o código.

![](img:qr-pagamento)

## 7. O lado escuro: golpes com QR Code

Como qualquer pessoa pode gerar um QR Code, criminosos também podem — e um adesivo falso colado sobre um código legítimo é suficiente para direcionar a vítima a um site malicioso ou a um pagamento indevido. Os riscos incluem páginas de captura de senhas e aplicativos que pedem permissões excessivas.

**Cuidados práticos:** confira o **endereço** que aparece antes de abrir o link; em pagamentos, confira o **nome do recebedor** e o valor antes de confirmar; desconfie de códigos colados sobre outros, especialmente em locais públicos.

# Personalidade do Dia

**Masahiro Hara** (nascido em 1957, em Tóquio) é um engenheiro japonês formado em engenharia elétrica e eletrônica pela **Universidade Hosei** (1980).

**Trajetória.** Depois da graduação, entrou na **Denso**, empresa do Grupo Toyota, onde passou a desenvolver sistemas de códigos de barras. Em **1992**, recebeu a tarefa de criar um novo código bidimensional para rastrear componentes automotivos. Dois anos depois, em **1994**, o QR Code foi lançado.

**O método.** Além da inspiração no tabuleiro de Go, Hara e sua equipe fizeram um trabalho minucioso de pesquisa em material impresso para garantir que os padrões de localização fossem únicos — inovação nascida da combinação de **intuição e método**.

**Reconhecimento.** Em **2014**, ano do 20º aniversário da invenção, Hara e a equipe do QR Code receberam o **Prêmio Europeu de Inventor**. Em homenagem ao seu aniversário, **8 de agosto** passou a ser lembrado como o Dia Mundial do QR Code. Hara continuava trabalhando na Denso em 2024 e já disse que gostaria de ver o QR Code usado em aplicações médicas, como dados de exames.

**Outra faceta.** Também atuou como engenheiro-chefe e consultor de um programa da agência japonesa de cooperação internacional (JICA) para melhorar a educação no **Níger**.

**Curiosidade pessoal.** Segundo ele próprio, ainda consegue **decodificar um QR Code à mão**, com papel e lápis.

# Curiosidades & Reflexões

- **Nascido para autopeças.** O primeiro uso do QR Code foi rastrear tipos e quantidades de peças de automóveis.
- **Proporção 1:1:3:1:1.** Os quadrados dos cantos foram desenhados com a proporção menos comum encontrada em material impresso.
- **Até 30% danificado.** No nível mais alto de correção, o código pode continuar legível mesmo com parte da área comprometida.
- **Generalizado na Coreia.** Na Coreia do Sul, o registro da marca "QR Code" foi recusado em 2012 porque o termo já era usado como nome genérico de qualquer código bidimensional.
- **Padrão aberto, marca protegida.** O uso é livre, mas o nome continua sendo marca da Denso Wave.

# Resumo para Fixação

- **O que é:** código de barras **bidimensional** (*Quick Response*), lido por câmeras em qualquer ângulo.
- **Origem:** criado em **1994** na **Denso Wave** (Grupo Toyota), Japão, para rastrear **peças de automóveis**.
- **Inventor:** **Masahiro Hara**, inspirado pelas pedras pretas e brancas do **Go**.
- **Tecnologia:** três padrões de localização (proporção **1:1:3:1:1**), 40 versões de tamanho e **correção de erros Reed–Solomon** (até ~30% no nível H).
- **Estratégia:** uso livre do padrão; patentes principais expiradas em 2014–2015; nome registrado.
- **Aplicações:** pagamentos (Alipay 2011, BharatQR 2016, **Pix**), cardápios, passagens e certificados.
- **Riscos:** golpes com códigos falsos — confira endereço, recebedor e valor.

# Professor de Vida

A Denso Wave poderia ter cobrado por cada QR Code impresso no mundo. Escolheu o contrário — e foi exatamente isso que transformou uma solução de fábrica em infraestrutura global. Às vezes, o maior valor de uma ideia está em deixá-la se espalhar.

Como futuro CFO, você vai avaliar decisões em que **ganhar menos agora** pode significar **ganhar posição** depois. **Que ativo da sua empresa — um processo, um dado, uma ferramenta — geraria mais valor se fosse compartilhado em vez de protegido?**

# Próxima Etapa

Na **edição nº 14**, a sequência chega às **Grandes Personalidades**: **Peter Drucker**, o pensador que transformou a administração em disciplina e cunhou a ideia do "trabalhador do conhecimento".

```json fontes
[
  { "titulo": "QR code", "autor": "Wikipedia (verbete em inglês)", "url": "https://en.wikipedia.org/wiki/QR_code", "tipo": "outro", "acesso": "2026-11-15", "obs": "Invenção (1994) na Denso Wave, inspiração no Go, proporção 1:1:3:1:1, modos de codificação, versões, correção Reed–Solomon (nível H ~30%), licença livre, patentes e marca, Alipay (2011), BharatQR (2016), pandemia, riscos de códigos maliciosos e recusa da marca na Coreia do Sul." },
  { "titulo": "Masahiro Hara", "autor": "Wikipedia (verbete em inglês)", "url": "https://en.wikipedia.org/wiki/Masahiro_Hara", "tipo": "outro", "acesso": "2026-11-15", "obs": "Biografia, Universidade Hosei (1980), Denso, missão de 1992, partida de Go, Prêmio Europeu de Inventor (2014), Dia Mundial do QR Code, programa da JICA no Níger e decodificação manual." }
]
```
