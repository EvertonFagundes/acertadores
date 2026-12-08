'use strict';

/**
 * Banco de jogadores usados no sorteio.
 * `aliases` serve para aceitar palpites com nomes curtos/apelidos.
 */
const FOOTBALLERS = [
  // ── Brasil ──────────────────────────────────────────────
  { id: 'pele', name: 'Pelé', country: 'Brasil', position: 'Atacante', era: '1956–1977', aliases: ['rei', 'rei do futebol', 'edson arantes'] },
  { id: 'garrincha', name: 'Garrincha', country: 'Brasil', position: 'Atacante', era: '1953–1972', aliases: ['mane garrincha'] },
  { id: 'ronaldo', name: 'Ronaldo Fenômeno', country: 'Brasil', position: 'Atacante', era: '1993–2011', aliases: ['ronaldo', 'ronaldo nazario', 'fenomeno'] },
  { id: 'ronaldinho', name: 'Ronaldinho Gaúcho', country: 'Brasil', position: 'Meia', era: '1998–2015', aliases: ['ronaldinho', 'bruxo'] },
  { id: 'romario', name: 'Romário', country: 'Brasil', position: 'Atacante', era: '1985–2009', aliases: ['baixinho'] },
  { id: 'rivaldo', name: 'Rivaldo', country: 'Brasil', position: 'Meia', era: '1989–2015', aliases: [] },
  { id: 'kaka', name: 'Kaká', country: 'Brasil', position: 'Meia', era: '2001–2017', aliases: ['kaka', 'ricardo kaka'] },
  { id: 'neymar', name: 'Neymar', country: 'Brasil', position: 'Atacante', era: 'Ativo', aliases: ['ney', 'neymar jr'] },
  { id: 'zico', name: 'Zico', country: 'Brasil', position: 'Meia', era: '1971–1994', aliases: ['galinho'] },
  { id: 'socrates', name: 'Sócrates', country: 'Brasil', position: 'Meia', era: '1974–1989', aliases: ['doutor'] },
  { id: 'falcao', name: 'Falcão', country: 'Brasil', position: 'Meia', era: '1973–1996', aliases: ['rei de roma'] },
  { id: 'roberto-carlos', name: 'Roberto Carlos', country: 'Brasil', position: 'Lateral', era: '1991–2015', aliases: [] },
  { id: 'cafu', name: 'Cafu', country: 'Brasil', position: 'Lateral', era: '1988–2008', aliases: [] },
  { id: 'rivelino', name: 'Rivellino', country: 'Brasil', position: 'Meia', era: '1965–1981', aliases: ['rivelino'] },
  { id: 'marcelo', name: 'Marcelo', country: 'Brasil', position: 'Lateral', era: '2006–2025', aliases: ['marcelo vieira'] },
  { id: 'thiago-silva', name: 'Thiago Silva', country: 'Brasil', position: 'Zagueiro', era: 'Ativo', aliases: ['thiago silva'] },
  { id: 'casemiro', name: 'Casemiro', country: 'Brasil', position: 'Volante', era: 'Ativo', aliases: [] },
  { id: 'vinicius', name: 'Vinícius Júnior', country: 'Brasil', position: 'Atacante', era: 'Ativo', aliases: ['vinicius', 'vini jr', 'vini'] },
  { id: 'rodrygo', name: 'Rodrygo', country: 'Brasil', position: 'Atacante', era: 'Ativo', aliases: [] },
  { id: 'alisson', name: 'Alisson Becker', country: 'Brasil', position: 'Goleiro', era: 'Ativo', aliases: ['alisson'] },
  { id: 'marta', name: 'Marta', country: 'Brasil', position: 'Atacante', era: '2000–hoje', aliases: ['rainha', 'marta vieira'] },

  // ── Argentina ───────────────────────────────────────────
  { id: 'maradona', name: 'Diego Maradona', country: 'Argentina', position: 'Meia', era: '1976–1997', aliases: ['maradona', 'diego', 'pibe de oro'] },
  { id: 'messi', name: 'Lionel Messi', country: 'Argentina', position: 'Atacante', era: 'Ativo', aliases: ['messi', 'leo messi', 'leo', 'pulga'] },
  { id: 'di-stefano', name: 'Alfredo Di Stéfano', country: 'Argentina', position: 'Atacante', era: '1945–1966', aliases: ['di stefano', 'saeta rubia'] },
  { id: 'riquelme', name: 'Juan Román Riquelme', country: 'Argentina', position: 'Meia', era: '1996–2014', aliases: ['riquelme', 'roman'] },
  { id: 'batistuta', name: 'Gabriel Batistuta', country: 'Argentina', position: 'Atacante', era: '1988–2005', aliases: ['batistuta', 'batigol'] },
  { id: 'crespo', name: 'Hernán Crespo', country: 'Argentina', position: 'Atacante', era: '1993–2012', aliases: ['crespo'] },
  { id: 'tevez', name: 'Carlos Tevez', country: 'Argentina', position: 'Atacante', era: '2001–2021', aliases: ['tevez', 'apache'] },
  { id: 'aguero', name: 'Sergio Agüero', country: 'Argentina', position: 'Atacante', era: '2003–2021', aliases: ['aguero', 'kun'] },
  { id: 'zanetti', name: 'Javier Zanetti', country: 'Argentina', position: 'Lateral', era: '1992–2014', aliases: ['zanetti', 'pupi'] },
  { id: 'mascherano', name: 'Javier Mascherano', country: 'Argentina', position: 'Volante', era: '1999–2020', aliases: ['mascherano', 'jefecito'] },
  { id: 'di-maria', name: 'Ángel Di María', country: 'Argentina', position: 'Meia', era: 'Ativo', aliases: ['di maria', 'fideo'] },
  { id: 'dibu-martinez', name: 'Emiliano Martínez', country: 'Argentina', position: 'Goleiro', era: 'Ativo', aliases: ['dibu', 'emiliano martinez'] },

  // ── Portugal ────────────────────────────────────────────
  { id: 'cristiano', name: 'Cristiano Ronaldo', country: 'Portugal', position: 'Atacante', era: 'Ativo', aliases: ['cristiano', 'cr7', 'cristiano ronaldo'] },
  { id: 'eusebio', name: 'Eusébio', country: 'Portugal', position: 'Atacante', era: '1957–1979', aliases: ['eusebio', 'pantera'] },
  { id: 'figo', name: 'Luís Figo', country: 'Portugal', position: 'Meia', era: '1989–2010', aliases: ['figo', 'luis figo'] },
  { id: 'rui-costa', name: 'Rui Costa', country: 'Portugal', position: 'Meia', era: '1990–2008', aliases: [] },
  { id: 'deco', name: 'Deco', country: 'Portugal', position: 'Meia', era: '1997–2013', aliases: [] },
  { id: 'bruno-fernandes', name: 'Bruno Fernandes', country: 'Portugal', position: 'Meia', era: 'Ativo', aliases: ['bruno fernandes'] },
  { id: 'pepe', name: 'Pepe', country: 'Portugal', position: 'Zagueiro', era: '2001–2024', aliases: [] },

  // ── França ──────────────────────────────────────────────
  { id: 'zidane', name: 'Zinedine Zidane', country: 'França', position: 'Meia', era: '1988–2006', aliases: ['zidane', 'zizou'] },
  { id: 'platini', name: 'Michel Platini', country: 'França', position: 'Meia', era: '1972–1987', aliases: ['platini'] },
  { id: 'henry', name: 'Thierry Henry', country: 'França', position: 'Atacante', era: '1994–2014', aliases: ['henry', 'titi'] },
  { id: 'thuram', name: 'Lilian Thuram', country: 'França', position: 'Zagueiro', era: '1991–2008', aliases: ['thuram'] },
  { id: 'makelele', name: 'Claude Makélélé', country: 'França', position: 'Volante', era: '1990–2011', aliases: ['makelele'] },
  { id: 'benzema', name: 'Karim Benzema', country: 'França', position: 'Atacante', era: 'Ativo', aliases: ['benzema'] },
  { id: 'mbappe', name: 'Kylian Mbappé', country: 'França', position: 'Atacante', era: 'Ativo', aliases: ['mbappe', 'kylian'] },
  { id: 'griezmann', name: 'Antoine Griezmann', country: 'França', position: 'Atacante', era: 'Ativo', aliases: ['griezmann', 'grizi'] },
  { id: 'kante', name: "N'Golo Kanté", country: 'França', position: 'Volante', era: 'Ativo', aliases: ['kante', 'ngolo kante'] },
  { id: 'cantona', name: 'Éric Cantona', country: 'França', position: 'Atacante', era: '1983–1997', aliases: ['cantona'] },

  // ── Alemanha ────────────────────────────────────────────
  { id: 'beckenbauer', name: 'Franz Beckenbauer', country: 'Alemanha', position: 'Zagueiro', era: '1963–1983', aliases: ['beckenbauer', 'kaiser'] },
  { id: 'gerd-muller', name: 'Gerd Müller', country: 'Alemanha', position: 'Atacante', era: '1964–1981', aliases: ['gerd muller', 'bomba'] },
  { id: 'matthaus', name: 'Lothar Matthäus', country: 'Alemanha', position: 'Meia', era: '1979–2000', aliases: ['matthaus', 'lothar'] },
  { id: 'kahn', name: 'Oliver Kahn', country: 'Alemanha', position: 'Goleiro', era: '1987–2008', aliases: ['kahn', 'tita'] },
  { id: 'neuer', name: 'Manuel Neuer', country: 'Alemanha', position: 'Goleiro', era: 'Ativo', aliases: ['neuer'] },
  { id: 'klose', name: 'Miroslav Klose', country: 'Alemanha', position: 'Atacante', era: '1998–2016', aliases: ['klose'] },
  { id: 'ozil', name: 'Mesut Özil', country: 'Alemanha', position: 'Meia', era: '2006–2023', aliases: ['ozil', 'mesut'] },
  { id: 'kroos', name: 'Toni Kroos', country: 'Alemanha', position: 'Meia', era: '2007–2024', aliases: ['kroos'] },
  { id: 'lahm', name: 'Philipp Lahm', country: 'Alemanha', position: 'Lateral', era: '2002–2017', aliases: ['lahm'] },

  // ── Itália ──────────────────────────────────────────────
  { id: 'maldini', name: 'Paolo Maldini', country: 'Itália', position: 'Zagueiro', era: '1984–2009', aliases: ['maldini'] },
  { id: 'del-piero', name: 'Alessandro Del Piero', country: 'Itália', position: 'Atacante', era: '1991–2015', aliases: ['del piero', 'pinturicchio'] },
  { id: 'totti', name: 'Francesco Totti', country: 'Itália', position: 'Meia', era: '1992–2017', aliases: ['totti', 'er pupone'] },
  { id: 'pirlo', name: 'Andrea Pirlo', country: 'Itália', position: 'Meia', era: '1995–2017', aliases: ['pirlo', 'maestro'] },
  { id: 'buffon', name: 'Gianluigi Buffon', country: 'Itália', position: 'Goleiro', era: '1995–2023', aliases: ['buffon', 'gigi'] },
  { id: 'cannavaro', name: 'Fabio Cannavaro', country: 'Itália', position: 'Zagueiro', era: '1992–2011', aliases: ['cannavaro'] },
  { id: 'nesta', name: 'Alessandro Nesta', country: 'Itália', position: 'Zagueiro', era: '1993–2014', aliases: ['nesta'] },
  { id: 'baggio', name: 'Roberto Baggio', country: 'Itália', position: 'Atacante', era: '1982–2004', aliases: ['baggio', 'divino codino'] },
  { id: 'chiellini', name: 'Giorgio Chiellini', country: 'Itália', position: 'Zagueiro', era: '2000–2023', aliases: ['chiellini'] },

  // ── Espanha ─────────────────────────────────────────────
  { id: 'iniesta', name: 'Andrés Iniesta', country: 'Espanha', position: 'Meia', era: '2001–2024', aliases: ['iniesta'] },
  { id: 'xavi', name: 'Xavi Hernández', country: 'Espanha', position: 'Meia', era: '1998–2019', aliases: ['xavi', 'xavi hernandez'] },
  { id: 'casillas', name: 'Iker Casillas', country: 'Espanha', position: 'Goleiro', era: '1999–2020', aliases: ['casillas', 'san iker'] },
  { id: 'ramos', name: 'Sergio Ramos', country: 'Espanha', position: 'Zagueiro', era: '2003–2025', aliases: ['ramos', 'sergio ramos'] },
  { id: 'puyol', name: 'Carles Puyol', country: 'Espanha', position: 'Zagueiro', era: '1995–2014', aliases: ['puyol'] },
  { id: 'torres', name: 'Fernando Torres', country: 'Espanha', position: 'Atacante', era: '2001–2019', aliases: ['torres', 'el nino'] },
  { id: 'villa', name: 'David Villa', country: 'Espanha', position: 'Atacante', era: '2000–2019', aliases: ['villa', 'el guaje'] },
  { id: 'raul', name: 'Raúl González', country: 'Espanha', position: 'Atacante', era: '1994–2015', aliases: ['raul', 'raul gonzalez'] },
  { id: 'pique', name: 'Gerard Piqué', country: 'Espanha', position: 'Zagueiro', era: '2004–2022', aliases: ['pique'] },
  { id: 'busquets', name: 'Sergio Busquets', country: 'Espanha', position: 'Volante', era: '2008–2025', aliases: ['busquets'] },
  { id: 'rodri', name: 'Rodri', country: 'Espanha', position: 'Volante', era: 'Ativo', aliases: ['rodrigo hernandez'] },
  { id: 'lamine-yamal', name: 'Lamine Yamal', country: 'Espanha', position: 'Atacante', era: 'Ativo', aliases: ['lamine', 'yamal'] },
  { id: 'pedri', name: 'Pedri', country: 'Espanha', position: 'Meia', era: 'Ativo', aliases: ['pedro gonzalez'] },

  // ── Inglaterra ──────────────────────────────────────────
  { id: 'bobby-charlton', name: 'Bobby Charlton', country: 'Inglaterra', position: 'Meia', era: '1956–1976', aliases: ['bobby charlton'] },
  { id: 'lineker', name: 'Gary Lineker', country: 'Inglaterra', position: 'Atacante', era: '1978–1994', aliases: ['lineker'] },
  { id: 'gascoigne', name: 'Paul Gascoigne', country: 'Inglaterra', position: 'Meia', era: '1985–2004', aliases: ['gascoigne', 'gazza'] },
  { id: 'beckham', name: 'David Beckham', country: 'Inglaterra', position: 'Meia', era: '1992–2013', aliases: ['beckham'] },
  { id: 'gerrard', name: 'Steven Gerrard', country: 'Inglaterra', position: 'Meia', era: '1998–2016', aliases: ['gerrard'] },
  { id: 'lampard', name: 'Frank Lampard', country: 'Inglaterra', position: 'Meia', era: '1995–2016', aliases: ['lampard'] },
  { id: 'rooney', name: 'Wayne Rooney', country: 'Inglaterra', position: 'Atacante', era: '2002–2021', aliases: ['rooney'] },
  { id: 'kane', name: 'Harry Kane', country: 'Inglaterra', position: 'Atacante', era: 'Ativo', aliases: ['kane', 'harry kane'] },
  { id: 'owen', name: 'Michael Owen', country: 'Inglaterra', position: 'Atacante', era: '1996–2013', aliases: ['owen'] },
  { id: 'shearer', name: 'Alan Shearer', country: 'Inglaterra', position: 'Atacante', era: '1988–2006', aliases: ['shearer'] },
  { id: 'bobby-moore', name: 'Bobby Moore', country: 'Inglaterra', position: 'Zagueiro', era: '1958–1977', aliases: ['bobby moore'] },
  { id: 'bellingham', name: 'Jude Bellingham', country: 'Inglaterra', position: 'Meia', era: 'Ativo', aliases: ['bellingham', 'jude'] },
  { id: 'saka', name: 'Bukayo Saka', country: 'Inglaterra', position: 'Atacante', era: 'Ativo', aliases: ['saka'] },

  // ── Países Baixos ───────────────────────────────────────
  { id: 'cruyff', name: 'Johan Cruyff', country: 'Países Baixos', position: 'Atacante', era: '1964–1984', aliases: ['cruyff', 'cruijff'] },
  { id: 'van-basten', name: 'Marco van Basten', country: 'Países Baixos', position: 'Atacante', era: '1981–1995', aliases: ['van basten'] },
  { id: 'gullit', name: 'Ruud Gullit', country: 'Países Baixos', position: 'Meia', era: '1979–1998', aliases: ['gullit'] },
  { id: 'rijkaard', name: 'Frank Rijkaard', country: 'Países Baixos', position: 'Volante', era: '1980–1995', aliases: ['rijkaard'] },
  { id: 'bergkamp', name: 'Dennis Bergkamp', country: 'Países Baixos', position: 'Atacante', era: '1986–2006', aliases: ['bergkamp'] },
  { id: 'van-nistelrooy', name: 'Ruud van Nistelrooy', country: 'Países Baixos', position: 'Atacante', era: '1993–2012', aliases: ['van nistelrooy'] },
  { id: 'robben', name: 'Arjen Robben', country: 'Países Baixos', position: 'Atacante', era: '2000–2021', aliases: ['robben'] },
  { id: 'van-persie', name: 'Robin van Persie', country: 'Países Baixos', position: 'Atacante', era: '2001–2019', aliases: ['van persie'] },
  { id: 'sneijder', name: 'Wesley Sneijder', country: 'Países Baixos', position: 'Meia', era: '2002–2019', aliases: ['sneijder'] },
  { id: 'van-dijk', name: 'Virgil van Dijk', country: 'Países Baixos', position: 'Zagueiro', era: 'Ativo', aliases: ['van dijk', 'virgil'] },

  // ── Uruguai ─────────────────────────────────────────────
  { id: 'suarez', name: 'Luis Suárez', country: 'Uruguai', position: 'Atacante', era: '2005–hoje', aliases: ['suarez', 'luis suarez', 'pistolero'] },
  { id: 'forlan', name: 'Diego Forlán', country: 'Uruguai', position: 'Atacante', era: '1997–2019', aliases: ['forlan'] },
  { id: 'cavani', name: 'Edinson Cavani', country: 'Uruguai', position: 'Atacante', era: 'Ativo', aliases: ['cavani'] },
  { id: 'godin', name: 'Diego Godín', country: 'Uruguai', position: 'Zagueiro', era: '2003–2023', aliases: ['godin'] },

  // ── Colômbia ────────────────────────────────────────────
  { id: 'valderrama', name: 'Carlos Valderrama', country: 'Colômbia', position: 'Meia', era: '1981–2002', aliases: ['valderrama', 'pibe'] },
  { id: 'asprilla', name: 'Faustino Asprilla', country: 'Colômbia', position: 'Atacante', era: '1988–2004', aliases: ['asprilla', 'tino'] },
  { id: 'falcao-garcia', name: 'Radamel Falcao', country: 'Colômbia', position: 'Atacante', era: 'Ativo', aliases: ['radamel falcao', 'falcao garcia', 'el tigre'] },
  { id: 'james', name: 'James Rodríguez', country: 'Colômbia', position: 'Meia', era: 'Ativo', aliases: ['james', 'james rodriguez'] },

  // ── Chile ───────────────────────────────────────────────
  { id: 'salas', name: 'Marcelo Salas', country: 'Chile', position: 'Atacante', era: '1993–2008', aliases: ['salas'] },
  { id: 'zamorano', name: 'Iván Zamorano', country: 'Chile', position: 'Atacante', era: '1987–2003', aliases: ['zamorano', 'bam bam'] },
  { id: 'alexis', name: 'Alexis Sánchez', country: 'Chile', position: 'Atacante', era: 'Ativo', aliases: ['alexis', 'alexis sanchez', 'nino maravilla'] },

  // ── México ──────────────────────────────────────────────
  { id: 'hugo-sanchez', name: 'Hugo Sánchez', country: 'México', position: 'Atacante', era: '1976–1998', aliases: ['hugo sanchez', 'hugo'] },
  { id: 'jorge-campos', name: 'Jorge Campos', country: 'México', position: 'Goleiro', era: '1988–2004', aliases: ['jorge campos'] },
  { id: 'chicharito', name: 'Javier Hernández', country: 'México', position: 'Atacante', era: 'Ativo', aliases: ['chicharito', 'javier hernandez'] },

  // ── África ──────────────────────────────────────────────
  { id: 'milla', name: 'Roger Milla', country: 'Camarões', position: 'Atacante', era: '1965–1996', aliases: ['roger milla', 'milla'] },
  { id: 'etoo', name: "Samuel Eto'o", country: 'Camarões', position: 'Atacante', era: '1997–2019', aliases: ['etoo', 'eto o'] },
  { id: 'weah', name: 'George Weah', country: 'Libéria', position: 'Atacante', era: '1985–2001', aliases: ['weah'] },
  { id: 'abedi-pele', name: 'Abedi Pelé', country: 'Gana', position: 'Meia', era: '1980–2000', aliases: ['abedi pele', 'abedi'] },
  { id: 'drogba', name: 'Didier Drogba', country: 'Costa do Marfim', position: 'Atacante', era: '1998–2018', aliases: ['drogba'] },
  { id: 'yaya-toure', name: 'Yaya Touré', country: 'Costa do Marfim', position: 'Meia', era: '2001–2020', aliases: ['yaya toure', 'yaya'] },
  { id: 'salah', name: 'Mohamed Salah', country: 'Egito', position: 'Atacante', era: 'Ativo', aliases: ['salah', 'mo salah'] },
  { id: 'mahrez', name: 'Riyad Mahrez', country: 'Argélia', position: 'Atacante', era: 'Ativo', aliases: ['mahrez'] },
  { id: 'mane', name: 'Sadio Mané', country: 'Senegal', position: 'Atacante', era: 'Ativo', aliases: ['sadio mane'] },
  { id: 'okocha', name: 'Jay-Jay Okocha', country: 'Nigéria', position: 'Meia', era: '1990–2008', aliases: ['okocha', 'jay jay'] },
  { id: 'kanu', name: 'Nwankwo Kanu', country: 'Nigéria', position: 'Atacante', era: '1992–2012', aliases: ['kanu'] },
  { id: 'hakimi', name: 'Achraf Hakimi', country: 'Marrocos', position: 'Lateral', era: 'Ativo', aliases: ['hakimi'] },

  // ── Europa (outros) ─────────────────────────────────────
  { id: 'puskas', name: 'Ferenc Puskás', country: 'Hungria', position: 'Atacante', era: '1943–1966', aliases: ['puskas'] },
  { id: 'best', name: 'George Best', country: 'Irlanda do Norte', position: 'Atacante', era: '1963–1984', aliases: ['george best', 'best'] },
  { id: 'modric', name: 'Luka Modrić', country: 'Croácia', position: 'Meia', era: 'Ativo', aliases: ['modric'] },
  { id: 'hagi', name: 'Gheorghe Hagi', country: 'Romênia', position: 'Meia', era: '1982–2001', aliases: ['hagi'] },
  { id: 'stoichkov', name: 'Hristo Stoichkov', country: 'Bulgária', position: 'Atacante', era: '1984–2003', aliases: ['stoichkov'] },
  { id: 'nedved', name: 'Pavel Nedvěd', country: 'República Tcheca', position: 'Meia', era: '1991–2009', aliases: ['nedved'] },
  { id: 'lewandowski', name: 'Robert Lewandowski', country: 'Polônia', position: 'Atacante', era: 'Ativo', aliases: ['lewandowski', 'lewa'] },
  { id: 'shevchenko', name: 'Andriy Shevchenko', country: 'Ucrânia', position: 'Atacante', era: '1994–2012', aliases: ['shevchenko'] },
  { id: 'yashin', name: 'Lev Yashin', country: 'Rússia', position: 'Goleiro', era: '1950–1970', aliases: ['yashin', 'aranha negra'] },
  { id: 'schmeichel', name: 'Peter Schmeichel', country: 'Dinamarca', position: 'Goleiro', era: '1984–2003', aliases: ['schmeichel'] },
  { id: 'haaland', name: 'Erling Haaland', country: 'Noruega', position: 'Atacante', era: 'Ativo', aliases: ['haaland'] },
  { id: 'zlatan', name: 'Zlatan Ibrahimović', country: 'Suécia', position: 'Atacante', era: '1999–2023', aliases: ['zlatan', 'ibrahimovic', 'ibra'] },
  { id: 'bale', name: 'Gareth Bale', country: 'País de Gales', position: 'Atacante', era: '2006–2023', aliases: ['bale'] },
  { id: 'son', name: 'Son Heung-min', country: 'Coreia do Sul', position: 'Atacante', era: 'Ativo', aliases: ['son', 'heung min son'] },

  // ── Bélgica ─────────────────────────────────────────────
  { id: 'de-bruyne', name: 'Kevin De Bruyne', country: 'Bélgica', position: 'Meia', era: 'Ativo', aliases: ['de bruyne', 'kevin de bruyne'] },
  { id: 'hazard', name: 'Eden Hazard', country: 'Bélgica', position: 'Atacante', era: '2007–2023', aliases: ['hazard'] },
  { id: 'lukaku', name: 'Romelu Lukaku', country: 'Bélgica', position: 'Atacante', era: 'Ativo', aliases: ['lukaku'] },
  { id: 'courtois', name: 'Thibaut Courtois', country: 'Bélgica', position: 'Goleiro', era: 'Ativo', aliases: ['courtois'] },

  // ── EUA e Canadá ────────────────────────────────────────
  { id: 'donovan', name: 'Landon Donovan', country: 'Estados Unidos', position: 'Atacante', era: '2000–2019', aliases: ['donovan'] },
  { id: 'pulisic', name: 'Christian Pulisic', country: 'Estados Unidos', position: 'Atacante', era: 'Ativo', aliases: ['pulisic'] },
  { id: 'davies', name: 'Alphonso Davies', country: 'Canadá', position: 'Lateral', era: 'Ativo', aliases: ['davies', 'alphonso'] },

  // ── Futebol feminino ────────────────────────────────────
  { id: 'rapinoe', name: 'Megan Rapinoe', country: 'Estados Unidos', position: 'Atacante', era: '2009–2023', aliases: ['rapinoe'] },
  { id: 'putellas', name: 'Alexia Putellas', country: 'Espanha', position: 'Meia', era: 'Ativa', aliases: ['putellas', 'alexia'] },
  { id: 'aitana', name: 'Aitana Bonmatí', country: 'Espanha', position: 'Meia', era: 'Ativa', aliases: ['aitana', 'bonmati'] },
  { id: 'sam-kerr', name: 'Sam Kerr', country: 'Austrália', position: 'Atacante', era: 'Ativa', aliases: ['sam kerr', 'kerr'] },

  // ── Mais Brasil ─────────────────────────────────────────
  { id: 'bebeto', name: 'Bebeto', country: 'Brasil', position: 'Atacante', era: '1982–2002', aliases: ['bebeto'] },
  { id: 'dunga', name: 'Dunga', country: 'Brasil', position: 'Volante', era: '1982–2000', aliases: ['dunga'] },
  { id: 'jairzinho', name: 'Jairzinho', country: 'Brasil', position: 'Atacante', era: '1962–1983', aliases: ['jairzinho', 'furacao'] },
  { id: 'tostao', name: 'Tostão', country: 'Brasil', position: 'Atacante', era: '1962–1973', aliases: ['tostao'] },
  { id: 'didi', name: 'Didi', country: 'Brasil', position: 'Meia', era: '1946–1966', aliases: ['didi', 'waldyr pereira'] },
  { id: 'nilton-santos', name: 'Nílton Santos', country: 'Brasil', position: 'Lateral', era: '1948–1964', aliases: ['nilton santos'] },
  { id: 'carlos-alberto', name: 'Carlos Alberto Torres', country: 'Brasil', position: 'Lateral', era: '1963–1982', aliases: ['carlos alberto', 'capitao'] },
  { id: 'gilmar', name: 'Gilmar', country: 'Brasil', position: 'Goleiro', era: '1951–1969', aliases: ['gilmar', 'gilmar dos santos'] },
  { id: 'juninho-pernambucano', name: 'Juninho Pernambucano', country: 'Brasil', position: 'Meia', era: '1995–2013', aliases: ['juninho', 'juninho pernambucano'] },
  { id: 'adriano', name: 'Adriano Imperador', country: 'Brasil', position: 'Atacante', era: '2000–2016', aliases: ['adriano', 'imperador'] },
  { id: 'robinho', name: 'Robinho', country: 'Brasil', position: 'Atacante', era: '2002–2022', aliases: ['robinho'] },
  { id: 'alex-souza', name: 'Alex', country: 'Brasil', position: 'Meia', era: '1997–2016', aliases: ['alex'] },
  { id: 'ze-roberto', name: 'Zé Roberto', country: 'Brasil', position: 'Meia', era: '1994–2018', aliases: ['ze roberto'] },
  { id: 'raphinha', name: 'Raphinha', country: 'Brasil', position: 'Atacante', era: 'Ativo', aliases: ['raphinha'] },
  { id: 'gabriel-jesus', name: 'Gabriel Jesus', country: 'Brasil', position: 'Atacante', era: 'Ativo', aliases: ['gabriel jesus', 'gabriel'] },
  { id: 'richarlison', name: 'Richarlison', country: 'Brasil', position: 'Atacante', era: 'Ativo', aliases: ['richarlison', 'pombo'] },
  { id: 'marquinhos', name: 'Marquinhos', country: 'Brasil', position: 'Zagueiro', era: 'Ativo', aliases: ['marquinhos'] },
  { id: 'eder-militao', name: 'Éder Militão', country: 'Brasil', position: 'Zagueiro', era: 'Ativo', aliases: ['eder militao', 'militao'] },
  { id: 'dani-alves', name: 'Dani Alves', country: 'Brasil', position: 'Lateral', era: '2001–2023', aliases: ['dani alves', 'daniel alves'] },
  { id: 'fernandinho', name: 'Fernandinho', country: 'Brasil', position: 'Volante', era: '2002–2024', aliases: ['fernandinho'] },
  { id: 'endrick', name: 'Endrick', country: 'Brasil', position: 'Atacante', era: 'Ativo', aliases: ['endrick'] },
  { id: 'cristiane', name: 'Cristiane', country: 'Brasil', position: 'Atacante', era: 'Ativa', aliases: ['cristiane'] },
  { id: 'debinha', name: 'Debinha', country: 'Brasil', position: 'Atacante', era: 'Ativa', aliases: ['debinha'] },
  { id: 'formiga', name: 'Formiga', country: 'Brasil', position: 'Meia', era: '1995–2021', aliases: ['formiga', 'miraildes'] },

  // ── Mais Argentina ──────────────────────────────────────
  { id: 'veron', name: 'Juan Sebastián Verón', country: 'Argentina', position: 'Meia', era: '1993–2017', aliases: ['veron', 'la brujita'] },
  { id: 'aimar', name: 'Pablo Aimar', country: 'Argentina', position: 'Meia', era: '1996–2015', aliases: ['aimar', 'el mago'] },
  { id: 'saviola', name: 'Javier Saviola', country: 'Argentina', position: 'Atacante', era: '1998–2016', aliases: ['saviola', 'conejo'] },
  { id: 'simeone', name: 'Diego Simeone', country: 'Argentina', position: 'Volante', era: '1987–2006', aliases: ['simeone', 'cholo'] },
  { id: 'heinze', name: 'Gabriel Heinze', country: 'Argentina', position: 'Zagueiro', era: '1996–2014', aliases: ['heinze'] },
  { id: 'walter-samuel', name: 'Walter Samuel', country: 'Argentina', position: 'Zagueiro', era: '1996–2016', aliases: ['walter samuel', 'samuel'] },
  { id: 'diego-milito', name: 'Diego Milito', country: 'Argentina', position: 'Atacante', era: '1999–2016', aliases: ['diego milito', 'milito'] },
  { id: 'lautaro', name: 'Lautaro Martínez', country: 'Argentina', position: 'Atacante', era: 'Ativo', aliases: ['lautaro', 'lautaro martinez', 'el toro'] },
  { id: 'julian-alvarez', name: 'Julián Álvarez', country: 'Argentina', position: 'Atacante', era: 'Ativo', aliases: ['julian alvarez', 'julian', 'la arana'] },
  { id: 'enzo-fernandez', name: 'Enzo Fernández', country: 'Argentina', position: 'Volante', era: 'Ativo', aliases: ['enzo fernandez', 'enzo'] },
  { id: 'de-paul', name: 'Rodrigo De Paul', country: 'Argentina', position: 'Meia', era: 'Ativo', aliases: ['de paul', 'rodrigo de paul'] },
  { id: 'mac-allister', name: 'Alexis Mac Allister', country: 'Argentina', position: 'Meia', era: 'Ativo', aliases: ['mac allister', 'alexis mac allister'] },
  { id: 'otamendi', name: 'Nicolás Otamendi', country: 'Argentina', position: 'Zagueiro', era: 'Ativo', aliases: ['otamendi'] },

  // ── Mais Uruguai ────────────────────────────────────────
  { id: 'francescoli', name: 'Enzo Francescoli', country: 'Uruguai', position: 'Meia', era: '1979–1997', aliases: ['francescoli', 'principe'] },
  { id: 'recoba', name: 'Álvaro Recoba', country: 'Uruguai', position: 'Meia', era: '1994–2014', aliases: ['recoba', 'chino'] },
  { id: 'muslera', name: 'Fernando Muslera', country: 'Uruguai', position: 'Goleiro', era: '2004–2024', aliases: ['muslera'] },
  { id: 'valverde', name: 'Federico Valverde', country: 'Uruguai', position: 'Meia', era: 'Ativo', aliases: ['valverde', 'fede valverde'] },
  { id: 'lugano', name: 'Diego Lugano', country: 'Uruguai', position: 'Zagueiro', era: '1999–2017', aliases: ['lugano'] },
  { id: 'darwin-nunez', name: 'Darwin Núñez', country: 'Uruguai', position: 'Atacante', era: 'Ativo', aliases: ['darwin nunez', 'darwin'] },

  // ── Mais Portugal ───────────────────────────────────────
  { id: 'nani', name: 'Nani', country: 'Portugal', position: 'Atacante', era: '2003–2024', aliases: ['nani'] },
  { id: 'bernardo-silva', name: 'Bernardo Silva', country: 'Portugal', position: 'Meia', era: 'Ativo', aliases: ['bernardo silva', 'bernardo'] },
  { id: 'joao-felix', name: 'João Félix', country: 'Portugal', position: 'Atacante', era: 'Ativo', aliases: ['joao felix', 'felix'] },
  { id: 'ruben-dias', name: 'Rúben Dias', country: 'Portugal', position: 'Zagueiro', era: 'Ativo', aliases: ['ruben dias'] },
  { id: 'cancelo', name: 'João Cancelo', country: 'Portugal', position: 'Lateral', era: 'Ativo', aliases: ['cancelo', 'joao cancelo'] },
  { id: 'rafael-leao', name: 'Rafael Leão', country: 'Portugal', position: 'Atacante', era: 'Ativo', aliases: ['rafael leao', 'leao'] },
  { id: 'pauleta', name: 'Pauleta', country: 'Portugal', position: 'Atacante', era: '1992–2011', aliases: ['pauleta'] },
  { id: 'simao', name: 'Simão Sabrosa', country: 'Portugal', position: 'Atacante', era: '1996–2015', aliases: ['simao', 'simao sabrosa'] },

  // ── Mais Espanha ────────────────────────────────────────
  { id: 'david-silva', name: 'David Silva', country: 'Espanha', position: 'Meia', era: '2003–2023', aliases: ['david silva'] },
  { id: 'fabregas', name: 'Cesc Fàbregas', country: 'Espanha', position: 'Meia', era: '2003–2023', aliases: ['fabregas', 'cesc'] },
  { id: 'morata', name: 'Álvaro Morata', country: 'Espanha', position: 'Atacante', era: 'Ativo', aliases: ['morata'] },
  { id: 'carvajal', name: 'Dani Carvajal', country: 'Espanha', position: 'Lateral', era: 'Ativo', aliases: ['carvajal'] },
  { id: 'gavi', name: 'Gavi', country: 'Espanha', position: 'Meia', era: 'Ativo', aliases: ['gavi'] },
  { id: 'isco', name: 'Isco', country: 'Espanha', position: 'Meia', era: 'Ativo', aliases: ['isco'] },
  { id: 'koke', name: 'Koke', country: 'Espanha', position: 'Meia', era: 'Ativo', aliases: ['koke'] },
  { id: 'de-gea', name: 'David de Gea', country: 'Espanha', position: 'Goleiro', era: 'Ativo', aliases: ['de gea', 'david de gea'] },
  { id: 'hierro', name: 'Fernando Hierro', country: 'Espanha', position: 'Zagueiro', era: '1987–2003', aliases: ['hierro', 'fernando hierro'] },

  // ── Mais França ─────────────────────────────────────────
  { id: 'deschamps', name: 'Didier Deschamps', country: 'França', position: 'Volante', era: '1983–2001', aliases: ['deschamps', 'didier deschamps'] },
  { id: 'vieira', name: 'Patrick Vieira', country: 'França', position: 'Volante', era: '1994–2011', aliases: ['vieira', 'patrick vieira'] },
  { id: 'pires', name: 'Robert Pirès', country: 'França', position: 'Meia', era: '1992–2011', aliases: ['pires', 'robert pires'] },
  { id: 'trezeguet', name: 'David Trezeguet', country: 'França', position: 'Atacante', era: '1994–2015', aliases: ['trezeguet', 'trezegol'] },
  { id: 'anelka', name: 'Nicolas Anelka', country: 'França', position: 'Atacante', era: '1995–2015', aliases: ['anelka'] },
  { id: 'ribery', name: 'Franck Ribéry', country: 'França', position: 'Atacante', era: '2000–2019', aliases: ['ribery', 'franck ribery'] },
  { id: 'evra', name: 'Patrice Evra', country: 'França', position: 'Lateral', era: '1998–2019', aliases: ['evra', 'patrice evra'] },
  { id: 'varane', name: 'Raphaël Varane', country: 'França', position: 'Zagueiro', era: '2010–2024', aliases: ['varane'] },
  { id: 'pogba', name: 'Paul Pogba', country: 'França', position: 'Meia', era: 'Ativo', aliases: ['pogba', 'paul pogba'] },
  { id: 'giroud', name: 'Olivier Giroud', country: 'França', position: 'Atacante', era: 'Ativo', aliases: ['giroud'] },
  { id: 'dembele', name: 'Ousmane Dembélé', country: 'França', position: 'Atacante', era: 'Ativo', aliases: ['dembele', 'ousmane dembele'] },
  { id: 'tchouameni', name: 'Aurélien Tchouaméni', country: 'França', position: 'Volante', era: 'Ativo', aliases: ['tchouameni'] },
  { id: 'renard', name: 'Wendie Renard', country: 'França', position: 'Zagueira', era: 'Ativa', aliases: ['renard', 'wendie renard'] },

  // ── Mais Itália ─────────────────────────────────────────
  { id: 'vieri', name: 'Christian Vieri', country: 'Itália', position: 'Atacante', era: '1991–2009', aliases: ['vieri'] },
  { id: 'inzaghi', name: 'Filippo Inzaghi', country: 'Itália', position: 'Atacante', era: '1991–2012', aliases: ['inzaghi', 'pippo'] },
  { id: 'gattuso', name: 'Gennaro Gattuso', country: 'Itália', position: 'Volante', era: '1995–2013', aliases: ['gattuso', 'ringhio'] },
  { id: 'zambrotta', name: 'Gianluca Zambrotta', country: 'Itália', position: 'Lateral', era: '1994–2014', aliases: ['zambrotta'] },
  { id: 'materazzi', name: 'Marco Materazzi', country: 'Itália', position: 'Zagueiro', era: '1990–2011', aliases: ['materazzi'] },
  { id: 'bonucci', name: 'Leonardo Bonucci', country: 'Itália', position: 'Zagueiro', era: '2005–2024', aliases: ['bonucci'] },
  { id: 'verratti', name: 'Marco Verratti', country: 'Itália', position: 'Meia', era: 'Ativo', aliases: ['verratti'] },
  { id: 'immobile', name: 'Ciro Immobile', country: 'Itália', position: 'Atacante', era: 'Ativo', aliases: ['immobile'] },
  { id: 'barella', name: 'Nicolò Barella', country: 'Itália', position: 'Meia', era: 'Ativo', aliases: ['barella'] },
  { id: 'donnarumma', name: 'Gianluigi Donnarumma', country: 'Itália', position: 'Goleiro', era: 'Ativo', aliases: ['donnarumma', 'gigio'] },
  { id: 'toni', name: 'Luca Toni', country: 'Itália', position: 'Atacante', era: '1990–2016', aliases: ['luca toni'] },

  // ── Mais Alemanha ───────────────────────────────────────
  { id: 'klinsmann', name: 'Jürgen Klinsmann', country: 'Alemanha', position: 'Atacante', era: '1981–2003', aliases: ['klinsmann'] },
  { id: 'rummenigge', name: 'Karl-Heinz Rummenigge', country: 'Alemanha', position: 'Atacante', era: '1974–1989', aliases: ['rummenigge'] },
  { id: 'breitner', name: 'Paul Breitner', country: 'Alemanha', position: 'Meia', era: '1969–1983', aliases: ['breitner'] },
  { id: 'ballack', name: 'Michael Ballack', country: 'Alemanha', position: 'Meia', era: '1995–2012', aliases: ['ballack'] },
  { id: 'schweinsteiger', name: 'Bastian Schweinsteiger', country: 'Alemanha', position: 'Meia', era: '2002–2019', aliases: ['schweinsteiger'] },
  { id: 'thomas-muller', name: 'Thomas Müller', country: 'Alemanha', position: 'Meia', era: 'Ativo', aliases: ['thomas muller', 'muller'] },
  { id: 'boateng', name: 'Jérôme Boateng', country: 'Alemanha', position: 'Zagueiro', era: '2007–2024', aliases: ['boateng'] },
  { id: 'hummels', name: 'Mats Hummels', country: 'Alemanha', position: 'Zagueiro', era: '2006–2024', aliases: ['hummels'] },
  { id: 'gundogan', name: 'İlkay Gündoğan', country: 'Alemanha', position: 'Meia', era: 'Ativo', aliases: ['gundogan'] },
  { id: 'musiala', name: 'Jamal Musiala', country: 'Alemanha', position: 'Meia', era: 'Ativo', aliases: ['musiala'] },
  { id: 'wirtz', name: 'Florian Wirtz', country: 'Alemanha', position: 'Meia', era: 'Ativo', aliases: ['wirtz'] },

  // ── Mais Holanda ────────────────────────────────────────
  { id: 'kluivert', name: 'Patrick Kluivert', country: 'Países Baixos', position: 'Atacante', era: '1994–2008', aliases: ['kluivert'] },
  { id: 'davids', name: 'Edgar Davids', country: 'Países Baixos', position: 'Volante', era: '1991–2014', aliases: ['davids'] },
  { id: 'seedorf', name: 'Clarence Seedorf', country: 'Países Baixos', position: 'Meia', era: '1992–2014', aliases: ['seedorf'] },
  { id: 'overmars', name: 'Marc Overmars', country: 'Países Baixos', position: 'Atacante', era: '1990–2009', aliases: ['overmars'] },
  { id: 'van-der-sar', name: 'Edwin van der Sar', country: 'Países Baixos', position: 'Goleiro', era: '1990–2011', aliases: ['van der sar'] },
  { id: 'de-jong', name: 'Frenkie de Jong', country: 'Países Baixos', position: 'Meia', era: 'Ativo', aliases: ['de jong', 'frenkie'] },
  { id: 'depay', name: 'Memphis Depay', country: 'Países Baixos', position: 'Atacante', era: 'Ativo', aliases: ['depay', 'memphis'] },
  { id: 'gakpo', name: 'Cody Gakpo', country: 'Países Baixos', position: 'Atacante', era: 'Ativo', aliases: ['gakpo'] },
  { id: 'dumfries', name: 'Denzel Dumfries', country: 'Países Baixos', position: 'Lateral', era: 'Ativo', aliases: ['dumfries'] },

  // ── Mais Inglaterra ─────────────────────────────────────
  { id: 'scholes', name: 'Paul Scholes', country: 'Inglaterra', position: 'Meia', era: '1993–2013', aliases: ['scholes'] },
  { id: 'terry', name: 'John Terry', country: 'Inglaterra', position: 'Zagueiro', era: '1998–2017', aliases: ['john terry'] },
  { id: 'rio-ferdinand', name: 'Rio Ferdinand', country: 'Inglaterra', position: 'Zagueiro', era: '1996–2015', aliases: ['rio ferdinand'] },
  { id: 'ashley-cole', name: 'Ashley Cole', country: 'Inglaterra', position: 'Lateral', era: '1999–2019', aliases: ['ashley cole'] },
  { id: 'foden', name: 'Phil Foden', country: 'Inglaterra', position: 'Meia', era: 'Ativo', aliases: ['foden'] },
  { id: 'sterling', name: 'Raheem Sterling', country: 'Inglaterra', position: 'Atacante', era: 'Ativo', aliases: ['sterling'] },
  { id: 'rice', name: 'Declan Rice', country: 'Inglaterra', position: 'Volante', era: 'Ativo', aliases: ['declan rice'] },
  { id: 'pickford', name: 'Jordan Pickford', country: 'Inglaterra', position: 'Goleiro', era: 'Ativo', aliases: ['pickford'] },

  // ── Ilhas Britânicas ────────────────────────────────────
  { id: 'dalglish', name: 'Kenny Dalglish', country: 'Escócia', position: 'Atacante', era: '1968–1990', aliases: ['dalglish'] },
  { id: 'giggs', name: 'Ryan Giggs', country: 'País de Gales', position: 'Meia', era: '1990–2014', aliases: ['giggs'] },
  { id: 'roy-keane', name: 'Roy Keane', country: 'Irlanda', position: 'Volante', era: '1989–2006', aliases: ['roy keane'] },

  // ── Mais África ─────────────────────────────────────────
  { id: 'essien', name: 'Michael Essien', country: 'Gana', position: 'Volante', era: '2000–2020', aliases: ['essien'] },
  { id: 'mikel', name: 'John Obi Mikel', country: 'Nigéria', position: 'Volante', era: '2005–2022', aliases: ['mikel', 'john obi mikel'] },
  { id: 'osimhen', name: 'Victor Osimhen', country: 'Nigéria', position: 'Atacante', era: 'Ativo', aliases: ['osimhen'] },
  { id: 'aboutrika', name: 'Mohamed Aboutrika', country: 'Egito', position: 'Meia', era: '1997–2013', aliases: ['aboutrika'] },
  { id: 'seydou-keita', name: 'Seydou Keïta', country: 'Mali', position: 'Meia', era: '1999–2015', aliases: ['seydou keita'] },
  { id: 'kolo-toure', name: 'Kolo Touré', country: 'Costa do Marfim', position: 'Zagueiro', era: '1999–2017', aliases: ['kolo toure'] },
  { id: 'gyan', name: 'Asamoah Gyan', country: 'Gana', position: 'Atacante', era: '2003–2021', aliases: ['gyan', 'asamoah gyan'] },
  { id: 'benni-mccarthy', name: 'Benni McCarthy', country: 'África do Sul', position: 'Atacante', era: '1995–2013', aliases: ['benni mccarthy'] },
  { id: 'kalou', name: 'Salomon Kalou', country: 'Costa do Marfim', position: 'Atacante', era: '2002–2023', aliases: ['kalou'] },
  { id: 'aubameyang', name: 'Pierre-Emerick Aubameyang', country: 'Gabão', position: 'Atacante', era: 'Ativo', aliases: ['aubameyang', 'auba'] },
  { id: 'ziyech', name: 'Hakim Ziyech', country: 'Marrocos', position: 'Meia', era: 'Ativo', aliases: ['ziyech'] },
  { id: 'bounou', name: 'Yassine Bounou', country: 'Marrocos', position: 'Goleiro', era: 'Ativo', aliases: ['bounou', 'bono'] },
  { id: 'oshoala', name: 'Asisat Oshoala', country: 'Nigéria', position: 'Atacante', era: 'Ativa', aliases: ['oshoala'] },

  // ── Balcãs ──────────────────────────────────────────────
  { id: 'rakitic', name: 'Ivan Rakitić', country: 'Croácia', position: 'Meia', era: 'Ativo', aliases: ['rakitic'] },
  { id: 'suker', name: 'Davor Šuker', country: 'Croácia', position: 'Atacante', era: '1984–2003', aliases: ['suker'] },
  { id: 'mandzukic', name: 'Mario Mandžukić', country: 'Croácia', position: 'Atacante', era: '2004–2021', aliases: ['mandzukic'] },
  { id: 'gvardiol', name: 'Joško Gvardiol', country: 'Croácia', position: 'Zagueiro', era: 'Ativo', aliases: ['gvardiol'] },
  { id: 'vidic', name: 'Nemanja Vidić', country: 'Sérvia', position: 'Zagueiro', era: '2000–2016', aliases: ['vidic'] },
  { id: 'stankovic', name: 'Dejan Stanković', country: 'Sérvia', position: 'Meia', era: '1994–2013', aliases: ['stankovic'] },
  { id: 'mitrovic', name: 'Aleksandar Mitrović', country: 'Sérvia', position: 'Atacante', era: 'Ativo', aliases: ['mitrovic'] },

  // ── Polônia e Tchéquia ──────────────────────────────────
  { id: 'boniek', name: 'Zbigniew Boniek', country: 'Polônia', position: 'Meia', era: '1974–1988', aliases: ['boniek'] },
  { id: 'szczesny', name: 'Wojciech Szczęsny', country: 'Polônia', position: 'Goleiro', era: 'Ativo', aliases: ['szczesny'] },
  { id: 'zielinski', name: 'Piotr Zieliński', country: 'Polônia', position: 'Meia', era: 'Ativo', aliases: ['zielinski'] },
  { id: 'cech', name: 'Petr Čech', country: 'República Tcheca', position: 'Goleiro', era: '1999–2019', aliases: ['cech'] },
  { id: 'rosicky', name: 'Tomáš Rosický', country: 'República Tcheca', position: 'Meia', era: '1998–2017', aliases: ['rosicky'] },

  // ── Nórdicos ────────────────────────────────────────────
  { id: 'larsson', name: 'Henrik Larsson', country: 'Suécia', position: 'Atacante', era: '1988–2009', aliases: ['larsson', 'henke'] },
  { id: 'ljungberg', name: 'Freddie Ljungberg', country: 'Suécia', position: 'Meia', era: '1994–2012', aliases: ['ljungberg'] },
  { id: 'laudrup', name: 'Michael Laudrup', country: 'Dinamarca', position: 'Meia', era: '1981–1998', aliases: ['laudrup'] },
  { id: 'eriksen', name: 'Christian Eriksen', country: 'Dinamarca', position: 'Meia', era: 'Ativo', aliases: ['eriksen'] },
  { id: 'odegaard', name: 'Martin Ødegaard', country: 'Noruega', position: 'Meia', era: 'Ativo', aliases: ['odegaard'] },
  { id: 'solskjaer', name: 'Ole Gunnar Solskjær', country: 'Noruega', position: 'Atacante', era: '1990–2007', aliases: ['solskjaer'] },

  // ── Mais Bélgica ────────────────────────────────────────
  { id: 'kompany', name: 'Vincent Kompany', country: 'Bélgica', position: 'Zagueiro', era: '2003–2020', aliases: ['kompany'] },
  { id: 'mertens', name: 'Dries Mertens', country: 'Bélgica', position: 'Atacante', era: 'Ativo', aliases: ['mertens'] },
  { id: 'doku', name: 'Jérémy Doku', country: 'Bélgica', position: 'Atacante', era: 'Ativo', aliases: ['doku'] },

  // ── Europa Oriental ─────────────────────────────────────
  { id: 'arshavin', name: 'Andrey Arshavin', country: 'Rússia', position: 'Meia', era: '1998–2018', aliases: ['arshavin'] },

  // ── Ásia ────────────────────────────────────────────────
  { id: 'nakata', name: 'Hidetoshi Nakata', country: 'Japão', position: 'Meia', era: '1995–2006', aliases: ['nakata'] },
  { id: 'honda', name: 'Keisuke Honda', country: 'Japão', position: 'Meia', era: '2004–2021', aliases: ['honda', 'keisuke honda'] },
  { id: 'park', name: 'Park Ji-sung', country: 'Coreia do Sul', position: 'Meia', era: '2000–2014', aliases: ['park ji sung', 'park'] },
  { id: 'kubo', name: 'Takefusa Kubo', country: 'Japão', position: 'Atacante', era: 'Ativo', aliases: ['kubo'] },

  // ── Mais México ─────────────────────────────────────────
  { id: 'rafa-marquez', name: 'Rafael Márquez', country: 'México', position: 'Zagueiro', era: '1996–2018', aliases: ['rafa marquez', 'rafael marquez'] },
  { id: 'blanco', name: 'Cuauhtémoc Blanco', country: 'México', position: 'Atacante', era: '1992–2015', aliases: ['cuauhtemoc blanco', 'blanco'] },
  { id: 'ochoa', name: 'Guillermo Ochoa', country: 'México', position: 'Goleiro', era: 'Ativo', aliases: ['ochoa', 'memo ochoa'] },

  // ── Mais EUA ────────────────────────────────────────────
  { id: 'dempsey', name: 'Clint Dempsey', country: 'Estados Unidos', position: 'Atacante', era: '2003–2018', aliases: ['dempsey'] },
  { id: 'howard', name: 'Tim Howard', country: 'Estados Unidos', position: 'Goleiro', era: '1997–2019', aliases: ['tim howard'] },
  { id: 'morgan', name: 'Alex Morgan', country: 'Estados Unidos', position: 'Atacante', era: '2008–2024', aliases: ['alex morgan'] },
  { id: 'lloyd', name: 'Carli Lloyd', country: 'Estados Unidos', position: 'Meia', era: '2004–2021', aliases: ['carli lloyd'] },
  { id: 'solo', name: 'Hope Solo', country: 'Estados Unidos', position: 'Goleira', era: '2000–2016', aliases: ['hope solo'] },

  // ── Mais América do Sul ─────────────────────────────────
  { id: 'vidal', name: 'Arturo Vidal', country: 'Chile', position: 'Volante', era: 'Ativo', aliases: ['vidal', 'arturo vidal'] },
  { id: 'cuadrado', name: 'Juan Cuadrado', country: 'Colômbia', position: 'Lateral', era: 'Ativo', aliases: ['cuadrado'] },
  { id: 'pizarro', name: 'Claudio Pizarro', country: 'Peru', position: 'Atacante', era: '1996–2020', aliases: ['claudio pizarro'] },
  { id: 'guerrero', name: 'Paolo Guerrero', country: 'Peru', position: 'Atacante', era: 'Ativo', aliases: ['guerrero'] },
  { id: 'cubillas', name: 'Teófilo Cubillas', country: 'Peru', position: 'Meia', era: '1966–1989', aliases: ['cubillas'] },
  { id: 'chilavert', name: 'José Luis Chilavert', country: 'Paraguai', position: 'Goleiro', era: '1985–2004', aliases: ['chilavert'] },
  { id: 'santa-cruz', name: 'Roque Santa Cruz', country: 'Paraguai', position: 'Atacante', era: '1997–2024', aliases: ['santa cruz', 'roque santa cruz'] },
  { id: 'valencia', name: 'Antonio Valencia', country: 'Equador', position: 'Lateral', era: '2003–2020', aliases: ['antonio valencia'] },

  // ── Oceania e Turquia ───────────────────────────────────
  { id: 'cahill', name: 'Tim Cahill', country: 'Austrália', position: 'Atacante', era: '1998–2019', aliases: ['tim cahill'] },
  { id: 'kewell', name: 'Harry Kewell', country: 'Austrália', position: 'Atacante', era: '1996–2014', aliases: ['kewell'] },
  { id: 'hakan-sukur', name: 'Hakan Şükür', country: 'Turquia', position: 'Atacante', era: '1988–2008', aliases: ['hakan sukur'] },
  { id: 'rustu', name: 'Rüştü Reçber', country: 'Turquia', position: 'Goleiro', era: '1994–2012', aliases: ['rustu'] },
  { id: 'arda-turan', name: 'Arda Turan', country: 'Turquia', position: 'Meia', era: '2004–2022', aliases: ['arda turan'] },
];

const byId = new Map(FOOTBALLERS.map((footballer) => [footballer.id, footballer]));

function normalize(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const lookup = new Map();
for (const footballer of FOOTBALLERS) {
  for (const alias of [footballer.name, ...footballer.aliases]) {
    const key = normalize(alias);
    if (!key) continue;
    const matches = lookup.get(key) || [];
    if (!matches.includes(footballer)) matches.push(footballer);
    lookup.set(key, matches);
  }
}

function matchesFor(text) {
  return lookup.get(normalize(text)) || [];
}

function findFootballer(text) {
  const matches = matchesFor(text);
  return matches.length === 1 ? matches[0] : null;
}

function isAmbiguousGuess(text) {
  return matchesFor(text).length > 1;
}

function getFootballer(id) {
  return byId.get(id) || null;
}

function randomFootballer() {
  return FOOTBALLERS[Math.floor(Math.random() * FOOTBALLERS.length)];
}

module.exports = {
  FOOTBALLERS,
  normalize,
  findFootballer,
  isAmbiguousGuess,
  getFootballer,
  randomFootballer,
};
