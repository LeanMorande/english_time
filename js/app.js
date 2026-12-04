// Interfaz y navegación de English Time.
(() => {
  const languageStorageKey = "english-time-language-v1";
  const shortcutStorageKey = "english-time-shortcut-ready-v1";
  const numberLevelsStorageKey = "english-time-number-levels-v1";
  const asteroidFuelRefillDurationMs = 4000;
  const asteroidFinalFuelRefillDurationMs = 1800;
  const topicCompletionPhaseDurationMs = 4000;
  const dashboardUnlockDurationMs = 2200;
  const numberLevelTransitionDurationMs = 2600;
  const dashboardMusicVolume = 0.4;
  const asteroidMinutesExchangeDurationMs = 2500;
  const parentRedemptionDurationMs = 3200;
  const numberUnlockTransitionDurationMs = 2800;
  const pwaVersion = "1.3.21";
  const portuguese = Object.freeze({
    "Música": "Música",
    "Idioma": "Idioma",
    "Cambiar idioma": "Mudar idioma",
    "Actualizar": "Atualizar",
    "Actualizando…": "A atualizar…",
    "Práctica": "Treino",
    "Numbers keypad": "Teclado de números",
    "Marcador numérico": "Marcador numérico",
    "Greetings Minijuego 1": "Greetings Minijogo 1",
    "Greetings Minijuego 2": "Greetings Minijogo 2",
    "Days Minijuego 1": "Days Minijogo 1",
    "Days Minijuego 2": "Days Minijogo 2",
    "Months Minijuego 1": "Months Minijogo 1",
    "Months Minijuego 2": "Months Minijogo 2",
    "Alphabet Minijuego 1": "Alphabet Minijogo 1",
    "Alphabet Minijuego 2": "Alphabet Minijogo 2",
    "Numbers Minijuego 1": "Numbers Minijogo 1",
    "Numbers Minijuego 2": "Numbers Minijogo 2",
    "Number digits": "Algarismos do número",
    "Delete": "Apagar",
    "Listen": "Listen",
    "Recent numbers": "Números recentes",
    "No numbers yet": "Ainda não há números",
    "1 life": "1 vida",
    "{count} lives": "{count} vidas",
    "Listen to number {value}": "Ouve o número {value}",
    "Tool unlocked": "Ferramenta desbloqueada",
    "Numeric marker unlocked": "Marcador numérico desbloqueado",
    "Practice numbers": "Praticar números",
    "Numbers 1 to 100": "Números de 1 a 100",
    "Números de 1 a 100 más centenas": "Números de 1 a 100 mais centenas",
    "Number {position} of 100": "Número {position} de 100",
    "Number practice levels": "Níveis de prática dos números",
    "Numbers practice: listen to {reviewed}/{total} numbers.": "Prática dos números: ouve {reviewed}/{total} números.",
    "1–20 · easy": "1–20 · fácil",
    "Tens and hundreds · normal": "Dezenas e centenas · normal",
    "Combined numbers to 1000 · hard": "Combinações até 1000 · difícil",
    "1–20 · Fácil": "1–20 · Fácil",
    "Decenas y centenas · Normal": "Dezenas e centenas · Normal",
    "Combinaciones hasta 1000 · Difícil": "Combinações até 1000 · Difícil",
    "Level 1 · 1–20": "Nível 1 · 1–20",
    "Level 2 · tens and hundreds": "Nível 2 · dezenas e centenas",
    "Hard · combinations": "Difícil · combinações",
    "Level 1": "Nível 1",
    "Level 2": "Nível 2",
    "Hard mode": "Modo difícil",
    "Level 1 · Numbers 1–20": "Nível 1 · Números 1–20",
    "Level 2 · Tens and hundreds": "Nível 2 · Dezenas e centenas",
    "Hard · Number combinations": "Difícil · Combinações numéricas",
    "Level 1 complete": "Nível 1 concluído",
    "Level 2": "Nível 2",
    "Level 2 complete": "Nível 2 concluído",
    "Marcador numérico": "Marcador numérico",
    "Completa el Nivel 2 para desbloquear el Marcador numérico": "Conclui o Nível 2 para desbloquear o Marcador numérico",
    "Completando el Nivel 2…": "A concluir o Nível 2…",
    "Nivel 1 ya completado.": "Nível 1 já concluído.",
    "Nivel 2 ya completado.": "Nível 2 já concluído.",
    "Completando el Nivel 1…": "A concluir o Nível 1…",
    "¡Práctica completada! +{minutes} min. Numbers Minijuego 1 desbloqueado.": "Prática concluída! +{minutes} min. Numbers Minijogo 1 desbloqueado.",
    "¡Nivel 2 completado! Marcador numérico desbloqueado. Normal y Difícil están disponibles.": "Nível 2 concluído! Marcador numérico desbloqueado. Normal e Difícil estão disponíveis.",
    "La práctica se completó, pero no se pudieron guardar los minutos.": "A prática foi concluída, mas não foi possível guardar os minutos.",
    "Level 1 complete! The base game is unlocked.": "Nível 1 concluído! O jogo base está desbloqueado.",
    "Level 2 complete! The number keypad is ready.": "Nível 2 concluído! O teclado de números está pronto.",
    "2 or 3 digits": "2 ou 3 algarismos",
    "Place the Number": "Coloca o Número",
    "Number Match": "Correspondência Numérica",
    "Listen to the number, then place it.": "Ouve o número e coloca o dígito.",
    "Match the English number word with its digit.": "Associa o número escrito em inglês ao seu dígito.",
    "Choose the number.": "Escolhe o número.",
    "Match the English number.": "Associa o número em inglês.",
    "Listen to the number": "Ouve o número",
    "Escucha el número. Coloca su cifra.": "Ouve o número. Coloca o seu algarismo.",
    "Asocia el número escrito en inglés con su cifra.": "Associa o número escrito em inglês ao seu algarismo.",
    "🔊 Listen to the number": "🔊 Ouve o número",
    "Listen to the number again": "Ouve o número novamente",
    "Choose the number": "Escolhe o número",
    "Match the English number": "Associa o número em inglês",
    "Number {position} of 20": "Número {position} de 20",
    "Level 2 number {position}": "Número do nível 2: {position}",
    "Combination {position}": "Combinação {position}",
    "Espacio de grabación {position}": "Espaço de gravação {position}",
    "Numbers complete! You listened to all {total} numbers.": "Números concluídos! Ouviste todos os {total} números.",
    "Papá / Mamá": "Pai / Mãe",
    "{title}. Disabled by Papá / Mamá": "{title}. Desativado por Pai / Mãe",
    "Disabled by Papá / Mamá": "Desativado por Pai / Mãe",
    "Family controls": "Controlos para a família",
    "Controles para la familia": "Controlos para a família",
    "Choose which topics and exercises are available. At least one must stay enabled.": "Escolhe os temas e exercícios disponíveis. Mantém pelo menos um ativo.",
    "Elige qué temas y ejercicios estarán disponibles. Deja al menos uno activo.": "Escolhe os temas e exercícios disponíveis. Mantém pelo menos um ativo.",
    "Elige los temas de estudio que estarán disponibles. Numbers empieza como práctica y los temas existentes pueden incluir juegos asociados.": "Escolhe os temas de estudo disponíveis. Numbers começa como prática e os temas existentes podem incluir jogos associados.",
    "Elige los temas de estudio que estarán disponibles. Numbers comienza con 1–20, continúa con decenas y centenas y termina con combinaciones.": "Escolhe os temas de estudo disponíveis. Numbers começa no 1–20, continua com dezenas e centenas e termina com combinações.",
    "¿Cuántos temas quieres que practique antes de llegar al juego de Asteroid / nave?": "Quantos temas queres que pratique antes de chegar ao jogo Asteroid / nave?",
    "Temas requeridos": "Temas necessários",
    "Activar tema": "Ativar tema",
    "Mantén al menos un tema activo.": "Mantém pelo menos um tema ativo.",
    "Elige como máximo {count} temas para este ajuste.": "Escolhe no máximo {count} temas para este ajuste.",
    "Save settings": "Guardar ajustes",
    "Guardar ajustes": "Guardar ajustes",
    "Settings saved.": "Ajustes guardados.",
    "Ajustes guardados.": "Ajustes guardados.",
    "Keep at least one enabled topic.": "Mantém pelo menos um tema ativo.",
    "Mantén al menos un tema activo.": "Mantém pelo menos um tema ativo.",
    "Settings could not be saved. Try again.": "Não foi possível guardar os ajustes. Tenta novamente.",
    "No se pudieron guardar los ajustes. Inténtalo otra vez.": "Não foi possível guardar os ajustes. Tenta novamente.",
    "Enable column": "Ativar coluna",
    "Activar columna": "Ativar coluna",
    "Enable topic": "Ativar tema",
    "Enable exercise": "Ativar exercício",
    "Previous topic": "Tema anterior",
    "Next topic": "Tema seguinte",
    "Choose a topic": "Escolhe um tema",
    "Topic {current} of {total}": "Tema {current} de {total}",
    "Guided step {current} of {total}: tap the highlighted card.": "Passo {current} de {total}: toca no cartão destacado.",
    "Complete the highlighted card before moving on.": "Completa o cartão destacado antes de continuares.",
    "Guided practice complete. Choose another topic.": "Prática guiada concluída. Escolhe outro tema.",
    "No se pudo guardar el tema seleccionado.": "Não foi possível guardar o tema selecionado.",
    "Cambiar a español": "Mudar para espanhol",
    "Mudar para português": "Mudar para português",
    "LET'S LEARN TOGETHER": "VAMOS APRENDER JUNTOS",
    "Ready to": "Preparado para",
    "learn?": "aprender?",
    "Choose a topic and let's say it out loud!": "Escolhe um tema e vamos dizê-lo em voz alta!",
    "No cuenta para la columna": "Não conta para a coluna",
    "FUEL": "FUEL",
    "Tap any card to hear the word": "Toca em qualquer cartão para ouvir a palavra",
    "Completa las misiones y gana minutos libres de diversión.": "Completa as missões e ganha minutos de diversão livre.",
    "SAY IT WITH ME": "DIZ COMIGO",
    "DRAG AND CLASSIFY": "ARRASTA E CLASSIFICA",
    "Escucha el día. Elige School o Weekend.": "Ouve o dia. Escolhe School ou Weekend.",
    "día de escuela": "dia de escola",
    "Fin de semana": "Fim de semana",
    "Days in order": "Dias por ordem",
    "Sort the day": "Classifica o dia",
    "LISTEN AND CHOOSE": "OUVE E ESCOLHE",
    "Look at the time and see if someone is arriving or leaving. Choose the right greeting.": "Observa a hora e vê se alguém está a chegar ou a partir. Escolhe a saudação certa.",
    "🔊 Listen to the greeting": "🔊 Ouve a saudação",
    "Choose a greeting": "Escolhe uma saudação",
    "DRAG AND SORT": "ARRASTA E ORDENA",
    "Tap 📅 to listen, then send each month to its season.": "Toca em 📅 para ouvir e depois coloca cada mês na estação certa.",
    "Months by season": "Meses por estação",
    "🔊 Tap to listen or drag": "🔊 Toca para ouvir ou arrasta",
    "Choose the month’s season": "Escolhe a estação do mês",
    "Winter months": "Meses de inverno",
    "Spring months": "Meses de primavera",
    "Summer months": "Meses de verão",
    "Autumn months": "Meses de outono",
    "FIND THE MISSING FACT": "ENCONTRA O FACTO EM FALTA",
    "🔊 Listen again": "🔊 Ouve novamente",
    "Choose the missing fact": "Escolhe o facto em falta",
    "ALPHABET CHALLENGE": "DESAFIO DO ALFABETO",
    "Choose a letter": "Escolhe uma letra",
    "GRAN JUEGO": "GRANDE JOGO",
    "Listen again": "Ouve novamente",
    "Previous": "Anterior",
    "Next": "Seguinte",
    "minutos para diversión libre": "minutos de diversão livre",
    "ELIGE TU MODO": "ESCOLHE O TEU MODO",
    "How would you like to play?": "Como gostarias de jogar?",
    "Fácil": "Fácil",
    "Normal": "Normal",
    "Difícil": "Difícil",
    "Play in order": "Jogar por ordem",
    "En orden · con pistas": "Por ordem · com pistas",
    "Orden variado · recompensa doble": "Ordem variada · recompensa dupla",
    "Sin pista inicial · escucha con atención": "Sem pista inicial · ouve com atenção",
    "Con pistas": "Com pistas",
    "Orden variado": "Ordem variada",
    "Sin pista": "Sem pista",
    "1–20": "1–20",
    "Decenas y centenas": "Dezenas e centenas",
    "Hasta 1000": "Até 1000",
    "Números ocultos": "Números ocultos",
    "Escucha. Elige el saludo.": "Ouve. Escolhe a saudação.",
    "Mira. Elige el saludo.": "Olha. Escolhe a saudação.",
    "School: día de escuela. Weekend: Fin de semana.": "School: dia de escola. Weekend: Fim de semana.",
    "Oye el día. Toca su número.": "Ouve o dia. Toca no número.",
    "Oye el mes. Elige la estación.": "Ouve o mês. Escolhe a estação.",
    "Oye el mes. Toca su número.": "Ouve o mês. Toca no número.",
    "Oye. Toca la letra.": "Ouve. Toca na letra.",
    "Oye. Dispara a la letra.": "Ouve. Dispara contra a letra.",
    "TOCA AQUÍ": "TOCA AQUI",
    "Guía sencilla para padres": "Guia simples para pais",
    "Guía sencilla para acompañar a tu hijo": "Guia simples para acompanhar o teu filho",
    "Práctica guiada": "Prática guiada",
    "Toca la tarjeta amarilla, escucha la palabra en inglés, repítela despacio y pulsa Siguiente.": "Toca no cartão amarelo, ouve a palavra em inglês, repete-a devagar e carrega em Seguinte.",
    "Juegos de días y meses": "Jogos dos dias e dos meses",
    "Escucha antes de elegir o arrastrar. Repite la palabra con tu hijo y pídele que diga si es día de escuela, fin de semana o estación.": "Ouve antes de escolher ou arrastar. Repete a palavra com o teu filho e pede-lhe que explique se é dia de escola, fim de semana ou estação.",
    "Saludos, letras y juegos de detective": "Greetings, letras e jogos de detective",
    "Miren juntos la pista, escucha el inglés y pide la respuesta en voz alta. Fácil da pistas, Normal cambia el orden y Difícil oculta la pista.": "Observem a pista juntos, ouçam o inglês e peça a resposta em voz alta. Fácil dá pistas, Normal varia a ordem e Difícil esconde a pista.",
    "Usa el joystick para girar y avanzar o retroceder. El botón rojo dispara. También funcionan las flechas y WASD; S o Flecha abajo retrocede.": "Usa o joystick para girar e avançar ou recuar. O botão vermelho dispara. As setas e WASD também funcionam; S ou Seta para baixo faz a nave recuar.",
    "Minutos ganados": "Minutos ganhos",
    "Acuerden en familia 5–10 minutos, úsenlos como cierre motivador o recompensa pactada y repasen brevemente 2–3 palabras o sonidos antes de terminar.": "Acordem em família 5–10 minutos, usem-nos como encerramento motivador ou recompensa combinada e revejam rapidamente 2–3 palavras ou sons antes de terminar.",
    "Números ocultos en la referencia": "Números ocultos na referência",
    "RETO DE VUELO": "DESAFIO DE VOO",
    "Continuar": "Continuar",
    "+1 vida": "+1 vida",
    "Reto o 5 min → +1 min.": "Desafio ou 5 min → +1 min.",
    "Reto o 5 min → +1 vida.": "Desafio ou 5 min → +1 vida.",
    "Stock actual: {minutes} min": "Saldo atual: {minutes} min",
    "Canjeando 5 min…": "A trocar 5 min…",
    "Necesitas 5 minutos para continuar.": "Precisas de 5 minutos para continuares.",
    "No se pudieron descontar 5 minutos. Inténtalo otra vez.": "Não foi possível descontar 5 minutos. Tenta novamente.",
    "Canjeaste 5 min. +1 vida.": "Trocaste 5 min. +1 vida.",
    "Canjeaste 5 min. +1 min.": "Trocaste 5 min. +1 min.",
    "Continuar sin potenciador": "Continuar sem potenciador",
    "Omitir este reto opcional": "Ignorar este desafio opcional",
    "Volver al tablero": "Voltar ao painel",
    "MISIÓN TERMINADA": "MISSÃO CONCLUÍDA",
    "Reintentar": "Tentar novamente",
    "Volver al dashboard": "Voltar ao painel",
    "YOUR REWARD": "A TUA RECOMPENSA",
    "Minutos ganados para diversión libre": "Minutos ganhos para diversão livre",
    "Ask Mom or Dad to confirm your minutes.": "Pede a um adulto para confirmar os teus minutos.",
    "si eres papa o mama click aqui": "Se és pai ou mãe, clica aqui",
    "Type “si” and press Enter with a parent.": "Escreve «sim» e carrega em Enter com um adulto.",
    "Confirm with Mom or Dad": "Confirmar com um adulto",
    "ENGLISH TIME EN TU TABLET": "ENGLISH TIME NO TEU TABLET",
    "Guarda el acceso directo": "Guarda o atalho",
    "En el menú del navegador, elige «Añadir a pantalla de inicio» o «Instalar aplicación».": "No menu do navegador, escolhe «Adicionar ao ecrã principal» ou «Instalar aplicação».",
    "Instalar English Time": "Instalar o English Time",
    "Usar pantalla completa": "Usar ecrã inteiro",
    "Close": "Fechar",
    "Cerrar": "Fechar",
    "Cerrar reto": "Fechar desafio",
    "Cerrar resultado": "Fechar resultado",
    "Volver al inicio": "Voltar ao início",
    "Combustible de Asteroid": "Combustível do Asteroid",
    "Combustible al {level} por ciento": "Combustível a {level} por cento",
    "Silenciar música de fondo": "Desativar música de fundo",
    "Activar música de fondo": "Ativar música de fundo",
    "Reproducir música de fondo": "Reproduzir música de fundo",
    "Configura música de fondo en Admin": "Configura a música de fundo no Admin",
    "Pulsa Música para permitir la reproducción.": "Toca em Música para permitir a reprodução.",
    "No se pudo reproducir la música. Comprueba el archivo configurado en Admin.": "Não foi possível reproduzir a música. Verifica o ficheiro configurado no Admin.",
    "No se pudo cargar la música. Comprueba el archivo configurado en Admin.": "Não foi possível carregar a música. Verifica o ficheiro configurado no Admin.",
    "Practice complete: {total}/{total} {section} items heard. Your games are unlocked.": "Prática concluída: ouviste {total}/{total} itens de {section}. Os jogos estão desbloqueados.",
    "Alphabet complete! You explored and heard all {total} letters. Both games are unlocked.": "Alfabeto concluído! Exploraste e ouviste as {total} letras. Os dois jogos estão desbloqueados.",
    "Explore and listen to all 26 letters to unlock the games ({reviewed}/{total}).": "Explora e ouve as 26 letras para desbloquear os jogos ({reviewed}/{total}).",
    "Practice required: listen to every word to unlock the game ({reviewed}/{total}).": "É necessário praticar: ouve todas as palavras para desbloquear o jogo ({reviewed}/{total}).",
    "The audio could not be played. Try listening again.": "Não foi possível reproduzir o áudio. Tenta ouvi-lo novamente.",
    "The audio could not be played. Try again.": "Não foi possível reproduzir o áudio. Tenta novamente.",
    "Minijuego": "Minijogo",
    "Complete Practice: {practiceTitle} to unlock {title}.": "Conclui a prática de {practiceTitle} para desbloquear {title}.",
    "Complete the previous game in this path to unlock {title}.": "Conclui o jogo anterior deste percurso para desbloquear {title}.",
    "{title}: choose your mode": "{title}: escolhe o teu modo",
    "Practice: {practiceTitle} could not be saved; try again in this session.": "Não foi possível guardar a prática de {practiceTitle}; tenta novamente nesta sessão.",
    "Game over. Complete Practice: {practiceTitle} before trying {title} again.": "Fim de jogo. Conclui a prática de {practiceTitle} antes de tentares {title} novamente.",
    "Game over.": "Fim de jogo.",
    "{title} is still complete. You can play it again any time.": "{title} continua concluído. Podes voltar a jogar quando quiseres.",
    "Saldo disponible: {minutes} min": "Saldo disponível: {minutes} min",
    "＋ Guardar acceso directo": "＋ Guardar atalho",
    "✓ Atajo listo": "✓ Atalho pronto",
    "Atajo listo": "Atalho pronto",
    "Ya puedes salir del navegador. Se recomienda abrir English Time desde el acceso directo creado en la pantalla de inicio.": "Já podes sair do navegador. Recomendamos abrir o English Time através do atalho criado no ecrã principal.",
    "No se pudo iniciar la instalación. Usa el menú del navegador para añadir English Time a la pantalla de inicio.": "Não foi possível iniciar a instalação. Usa o menu do navegador para adicionar o English Time ao ecrã principal.",
    "Pide a un adulto que confirme tus minutos.": "Pede a um adulto para confirmar os teus minutos.",
    "Son los minutos negociables para acordar con Papá o Mamá un tiempo limitado de diversión.": "São os minutos negociáveis para combinar com o Pai ou a Mãe um tempo limitado de diversão.",
    "Si eres Papá o Mamá, haz clic aquí": "Se és Pai ou Mãe, clica aqui",
    "¿Confirmas el canje de todos los minutos disponibles?": "Confirmas a troca de todos os minutos disponíveis?",
    "Sí": "Sim",
    "Puntos canjeados: {points}": "Pontos trocados: {points}",
    "Aplicación reiniciada: para volver a jugar Asteroid deberás completar nuevamente las prácticas y los minijuegos.": "Aplicação reiniciada: para voltar a jogar Asteroid, terás de concluir novamente as práticas e os minijogos.",
    "Si quieres agregar o quitar temas, haz clic en el botón de Papá / Mamá para seleccionar los temas que prefieras que se estudien.": "Se quiseres adicionar ou remover temas, clica no botão Pai / Mãe para escolher os temas que preferires estudar.",
    "Papá / Mamá: acuerden con el niño cuándo usará {minutes} min. Pulsa Sí para canjearlos y reiniciar las misiones.": "Pai / Mãe: combinem com a criança quando vai usar {minutes} min. Carrega em Sim para trocar e reiniciar as missões.",
    "Restando {minutes} min…": "A descontar {minutes} min…",
    "Canje completado.": "Troca concluída.",
    "Papá / Mamá: acuerden con el niño cuándo usará {minutes} min. Al confirmar, se descuentan y las misiones se reinician.": "Pai / Mãe: combinem com a criança quando vai usar {minutes} min. Ao confirmar, são descontados e as missões recomeçam.",
    "Escribe “sí” con papá o mamá para descontar todo el saldo.": "Escreve «sim» com Pai ou Mãe para descontar todo o saldo.",
    "Pide a papá o mamá que confirme.": "Pede a Pai ou Mãe para confirmar.",
    "No hay minutos para canjear.": "Não há minutos para trocar.",
    "No se pudo descontar el saldo. Inténtalo otra vez.": "Não foi possível descontar o saldo. Tenta novamente.",
    "Confirmar canje": "Confirmar troca",
    "Restando {minutes} min…": "A descontar {minutes} min…",
    "Canjeados {minutes} min. ¡A jugar!": "{minutes} min trocados. Agora diverte-te!",
    "Completa un juego para ganar minutos de diversión libre.": "Conclui um jogo para ganhares minutos de diversão livre.",
    "Ask Mom or Dad, then type \"si\" and press Enter.": "Pede ajuda a um adulto e escreve «sim»; depois carrega em Enter.",
    "There are no earned minutes to confirm yet.": "Ainda não há minutos ganhos para confirmar.",
    "The minutes could not be updated. Please try again.": "Não foi possível atualizar os minutos. Tenta novamente.",
    "You earned {minutes} minutes for your effort! Come back when you run out.": "Ganhaste {minutes} minutos pelo teu esforço! Volta quando os terminares.",
    "¡Buen trabajo!": "Muito bem!",
    "¡Práctica completada! Ya puedes jugar {games}.": "Prática concluída! Já podes jogar: {games}.",
    "No se pudo guardar el progreso: {error}.": "Não foi possível guardar o progresso: {error}.",
    "¡Tema completado! +{minutes} min. Cargando combustible para Asteroid…": "Tema concluído! +{minutes} min. A carregar combustível para o Asteroid…",
    "¡Tema completado! +{minutes} min.": "Tema concluído! +{minutes} min.",
    "Ahora continúa con {topic}.": "Agora continua com {topic}.",
    "No hay retos disponibles para los temas activados. Continúas sin potenciador.": "Não há desafios disponíveis para os temas ativados. Continuas sem potenciador.",
    "No se pudo iniciar el reto de {topic}. Continúas sin potenciador.": "Não foi possível iniciar o desafio de {topic}. Continuas sem potenciador.",
    "Language changed, but couldn't save the preference.": "O idioma mudou, mas não foi possível guardar a preferência.",
    "No se pudo guardar el desbloqueo de {title}.": "Não foi possível guardar o desbloqueio de {title}.",
    "No se pudo guardar el bloqueo de práctica para {title}.": "Não foi possível guardar o bloqueio de prática para {title}.",
    "Done!": "Concluído!",
    "Falta práctica": "Falta praticar",
    "Falta el anterior": "Falta o anterior",
    "⬅ Practice": "⬅ Praticar",
    "No se pudo reproducir el aviso de bloqueo.": "Não foi possível reproduzir o aviso de bloqueio.",
    "El combustible se está recargando. Asteroid estará listo en unos segundos.": "O combustível está a ser recarregado. O Asteroid ficará pronto dentro de alguns segundos.",
    "Activa al menos {total} temas en Controles para la familia.": "Ativa pelo menos {total} temas nos Controlos para a família.",
    "Desbloquea Asteroid completando {total} temas ({completed}/{total}).": "Desbloqueia o Asteroid ao concluir {total} temas ({completed}/{total}).",
    "Asteroid no está disponible. Comprueba que js/asteroid-game.js esté cargado.": "O Asteroid não está disponível. Confirma se js/asteroid-game.js foi carregado.",
    "No se pudo iniciar Asteroid: {error}": "Não foi possível iniciar o Asteroid: {error}",
    "JOYSTICK · WASD / FLECHAS · S o Flecha abajo retrocede": "JOYSTICK · WASD / SETAS · S ou Seta para baixo recua",
    "GIRA · AVANZA / ATRÁS": "GIRA · AVANÇA / RECUA",
    "Jugar en modo normal": "Jogar no modo normal",
    "Gánalo para seguir": "Vence para continuares",
    "Minijuego aleatorio": "Minijogo aleatório",
    "Gánalo para sumar 60 segundos de vuelo": "Vence-o para somar 60 segundos de voo",
    "No hay minijuegos disponibles ahora.": "Não há minijogos disponíveis neste momento.",
    "¡Reto superado! {game} completado.": "Desafio concluído! {game} está concluído.",
    "Fin del vuelo": "Fim do voo",
    "Puntuación: {score} · Récord: {best} · Nivel: {level}": "Pontuação: {score} · Recorde: {best} · Nível: {level}",
    "Game over. Practice: {practiceTitle} could not be saved; try again in this session.": "Fim de jogo. Não foi possível guardar a prática de {practiceTitle}; tenta novamente nesta sessão.",
    "🔊 Escucha de nuevo": "🔊 Ouve novamente",
    "🔊 Escucha la letra {letter} otra vez": "🔊 Ouve novamente a letra {letter}",
    "🔊 Listen to the letter again": "🔊 Ouve novamente a letra",
    "Target letter {letter}": "Letra-alvo {letter}",
    "Letter {letter}": "Letra {letter}",
    "The letter {letter} audio is unavailable. Add its recording in Admin, then try again.": "O áudio da letra {letter} não está disponível. Adiciona a gravação no Admin e tenta novamente.",
    "Audio for {letter} is unavailable. Add its recording in Admin, then try again.": "O áudio de {letter} não está disponível. Adiciona a gravação no Admin e tenta novamente.",
    "Audio is unavailable. Try again or check the letter recording in Admin.": "O áudio não está disponível. Tenta novamente ou verifica a gravação da letra no Admin.",
    "Challenge {current} of {total} · choose the letter": "Desafio {current} de {total} · escolhe a letra",
    "Challenge {current} of {total}": "Desafio {current} de {total}",
    "Listen to the letter, then blast the matching target.": "Ouve a letra e dispara contra o alvo correspondente.",
    "Listen to the letter, then choose it.": "Ouve a letra e escolhe-a.",
    "Listen to letter {letter} again": "Ouve novamente a letra {letter}",
    "The audio could not be played. Try again or check the letter recording in Admin.": "Não foi possível reproduzir o áudio. Tenta novamente ou verifica a gravação da letra no Admin.",
    "You completed all 6 scenes! 🏆": "Concluíste as 6 cenas! 🏆",
    "Scene {current} of 6": "Cena {current} de 6",
    "Scene {current} of 6 · choose without a hint": "Cena {current} de 6 · escolhe sem uma pista",
    "Listen to the greeting": "Ouve a saudação",
    "Approaching": "A chegar",
    "Leaving": "A partir",
    "Day {current} of {total} · listen before sorting": "Dia {current} de {total} · ouve antes de classificar",
    "{day}. Tap to listen or drag to sort.": "{day}. Toca para ouvir ou arrasta para classificar.",
    "Day {current} of {total} · choose a category": "Dia {current} de {total} · escolhe uma categoria",
    "You sorted all 7 days! 🏆": "Ordenaste os 7 dias! 🏆",
    "Day {day} of 7": "Dia {day} de 7",
    "Weekend sun": "Sol de fim de semana",
    "School building": "Escola",
    "Day {position}: {day}{kind}": "{position}: {day}{kind}",
    ", weekend": ", fim de semana",
    ", school day": ", dia de escola",
    "month {position}": "mês {position}",
    "Month {position} of 12": "Mês {position} de 12",
    "Alphabet A to Z": "Alfabeto de A a Z",
    "Daily cycle: morning, afternoon, evening, night": "Ciclo diário: manhã, tarde, fim de tarde e noite",
    "Two people coming together to greet": "Duas pessoas aproximam-se para se cumprimentarem",
    "Two people moving apart to say goodbye": "Duas pessoas afastam-se para se despedirem",
    "Two people parting and meeting again later": "Duas pessoas despedem-se e voltam a encontrar-se mais tarde",
    "A to Z": "De A a Z",
    "{letter} is for {example}": "{letter} de {example}",
    "{example} starts with {letter}": "{example} começa com {letter}",
    "{position}. {month}": "{position}. {month}",
    "Choose the day's number.": "Escolhe o número do dia.",
    "Choose the month's number.": "Escolhe o número do mês.",
    "Which greeting did you hear?": "Que saudação ouviste?",
    "Days of the week reference": "Referência dos dias da semana",
    "Months reference": "Referência dos meses",
    "Listen for the day": "Ouve o dia",
    "Listen for the month": "Ouve o mês",
    "🔊 Hear the day again": "🔊 Ouve novamente o dia",
    "🔊 Hear the month again": "🔊 Ouve novamente o mês",
    "{word}, correct": "{word}, correto",
    "You solved all {total} challenges! 🏆": "Resolveste os {total} desafios! 🏆",
    "letter {letter}": "letra {letter}",
    "The audio for {letter} is unavailable. Add its recording in Admin, then try again.": "O áudio da letra {letter} não está disponível. Adiciona a gravação no Admin e tenta novamente.",
    "Asteroid. El combustible se está recargando.": "Asteroid. O combustível está a ser recarregado.",
    "Asteroid. Completa 1 tema para desbloquear.": "Asteroid. Conclui 1 tema para desbloquear.",
    "Asteroid. Completa {total} temas para desbloquear.": "Asteroid. Conclui {total} temas para desbloquear.",
    "▶ JUGAR": "▶ JOGAR",
    "ASTEROID": "ASTEROID",
    "ENGLISH TIME! · MISIÓN ESPACIAL": "ENGLISH TIME! · MISSÃO ESPACIAL",
    "TOCA PARA EMPEZAR": "TOCA PARA COMEÇAR",
    "TOCA PARA REINTENTAR": "TOCA PARA TENTAR NOVAMENTE",
    "PAUSA": "PAUSA",
    "TOCA PARA CONTINUAR": "TOCA PARA CONTINUAR",
    "PUNTOS": "PONTOS",
    "NIVEL": "NÍVEL",
    "RÉCORD": "RECORDE",
    "FIN DE LA MISIÓN": "FIM DA MISSÃO",
    "¡NECESITAS UNA VIDA!": "PRECISAS DE UMA VIDA!",
    "¡TIEMPO AGOTADO!": "TEMPO ESGOTADO!",
    "¡CÁPSULA DE PODER!": "CÁPSULA DE PODER!",
    "Supera el minijuego para continuar": "Conclui o minijogo para continuares",
    "Minijuego en curso…": "Minijogo em curso…",
    "¡NIVEL {n}!": "NÍVEL {n}!",
    "GIRO": "RODAR",
    "TURBO": "TURBO",
    "FUEGO": "Fire!",
    "GIRA · AVANZA": "RODA · AVANÇA",
    "COMBO": "COMBO",
    "ENFRIANDO": "A ARREFECER",
    "CALOR": "CALOR",
    "DISPARO DOBLE": "TIRO DUPLO",
    "ESCUDO": "ESCUDO",
    "LÁSER VELOZ": "LASER RÁPIDO",
    "Learning topics": "Temas de aprendizagem",
    "Home": "Início",
    "Asteroid": "Asteroid",
    "Gana una recompensa": "Ganha uma recompensa",
    "JOYSTICK · WASD / FLECHAS": "JOYSTICK · WASD / SETAS",
    "ESPACIO DISPARA · RECOGE CÁPSULAS": "ESPAÇO DISPARA · RECOLHE CÁPSULAS",
    "SOBREVIVE HASTA QUE EL TIEMPO ACABE": "SOBREVIVE ATÉ O TEMPO ACABAR",
    "Complete Practice: {practiceTitle} to unlock.": "Conclui a prática de {practiceTitle} para desbloquear.",
    "Complete the previous game to unlock.": "Conclui o jogo anterior para desbloquear.",
    "{title}. {status}": "{title}. {status}",
    "{title}. Done!": "{title}. Concluído!",
    "{position}: {day}{kind}": "{position}: {day}{kind}",
    "{month}, month {position}": "{month}, mês {position}",
    "{position}. {word}": "{position}. {word}",
    "Month {current} of {total}": "Mês {current} de {total}",
    "Month {current} of {total} · choose a season": "Mês {current} de {total} · escolhe uma estação",
    "{position}. {month}. Tap to listen or drag to a season.": "{position}. {month}. Toca para ouvir ou arrasta para uma estação.",
    "You sorted all {total} months! 🏆": "Ordenaste os {total} meses! 🏆",
    "Listen to the letter again": "Ouve novamente a letra",
    "¡Otra vida!": "Mais uma vida!",
    "¡Tiempo fuera!": "Tempo esgotado!",
    "¡Reto de potenciador!": "Desafio de potenciador!",
    "Supera un minijuego para activar el potenciador.": "Conclui um minijogo para ativares o potenciador.",
    "En Cloudflare Pages, abre el menú del navegador y elige «Añadir a pantalla de inicio» o «Instalar aplicación».": "No Cloudflare Pages, abre o menu do navegador e escolhe «Adicionar ao ecrã principal» ou «Instalar aplicação».",
    "Este navegador no permite activar pantalla completa. Usa la opción de instalación del menú.": "Este navegador não permite ativar o ecrã inteiro. Usa a opção de instalação do menu.",
    "No se pudo activar la pantalla completa. Usa el menú del navegador para añadir la app.": "Não foi possível ativar o ecrã inteiro. Usa o menu do navegador para adicionar a aplicação.",
    "Asteroid estará listo en unos segundos.": "O Asteroid ficará pronto dentro de alguns segundos."
  });
  let currentLanguage = "es";
  try {
    const storedLanguage = window.localStorage.getItem(languageStorageKey);
    if (storedLanguage === "es" || storedLanguage === "pt") {
      currentLanguage = storedLanguage;
    }
  } catch (error) {
    console.error("No se pudo leer el idioma guardado.", error);
  }

  const gameCatalog = window.EnglishTimeGameCatalog;

  /*
   * Convención i18n:
   * - Las etiquetas de tema se toman del catálogo compartido EnglishTimeGameCatalog.
   * - Asteroid es una marca/nombre propio y también se protege siempre.
   * - translate() conserva estas cadenas en inglés en ES/PT y en cualquier idioma
   *   futuro, aunque exista una entrada de traducción coincidente por accidente.
   * Al añadir un tema, registrar su title inglés en el catálogo evita traducirlo
   * por defecto; no hace falta duplicar la protección manualmente.
   */
  const nonTranslatableEnglishLabels = Object.freeze([
    "Asteroid",
    ...gameCatalog.topics.map((topic) => topic.title)
  ]);

  function isNonTranslatableEnglishLabel(text) {
    return typeof text === "string"
      && nonTranslatableEnglishLabels.includes(text);
  }

  function translate(text, variables = {}, preserveVariables = []) {
    let translated = isNonTranslatableEnglishLabel(text)
      ? text
      : currentLanguage === "pt"
        ? (portuguese[text] || text)
        : text;
    Object.entries(variables).forEach(([name, value]) => {
      const localize = currentLanguage === "pt"
        && !preserveVariables.includes(name);
      const replacement = Array.isArray(value)
        ? value.map((item) => localize
          && typeof item === "string"
          && !isNonTranslatableEnglishLabel(item)
          ? (portuguese[item] || item)
          : item).join(", ")
        : localize
          && typeof value === "string"
          && !isNonTranslatableEnglishLabel(value)
          ? (portuguese[value] || value)
          : value;
      translated = translated.replace(new RegExp(`\\{${name}\\}`, "g"), String(replacement));
    });
    return translated;
  }

  const gameDefinitionsById = Object.fromEntries(
    gameCatalog.games.map((game) => [game.id, game])
  );
  const sectionTitles = Object.fromEntries(
    gameCatalog.topics.map((topic) => [topic.id, topic.title])
  );

  const homePage = document.getElementById("home-page");
  const intro = homePage.querySelector(".intro");
  const introHero = document.getElementById("intro-hero");
  const sectionPage = document.getElementById("section-page");
  const practiceStatus = document.getElementById("practice-status");
  const homePracticeStatus = document.getElementById("practice-required-status");
  const practiceLinks = document.getElementById("practice-links");
  const topicMenu = document.querySelector(".topic-menu");
  const backpackGamePage = document.getElementById("backpack-game-page");
  const clockScannerPage = document.getElementById("clock-scanner-page");
  const seasonsElevatorPage = document.getElementById("seasons-elevator-page");
  const detectivePage = document.getElementById("detective-page");
  const alphabetGamePage = document.getElementById("alphabet-game-page");
  const alphabetGameTitle = document.getElementById("alphabet-game-title");
  const asteroidGamePage = document.getElementById("asteroid-game-page");
  const asteroidGameContainer = document.getElementById("asteroid-game-container");
  const asteroidGroup = document.querySelector(".asteroid-group");
  const asteroidGameButton = document.getElementById("asteroid-game-button");
  const asteroidGameStatus = document.getElementById("asteroid-game-status");
  const asteroidFuelSystem = document.getElementById("asteroid-fuel-system");
  const asteroidFuelTank = document.getElementById("asteroid-fuel-tank");
  const asteroidFuelFill = document.getElementById("asteroid-fuel-fill");
  const asteroidFuelPercent = document.getElementById("asteroid-fuel-percent");
  const dashboardMusicToggle = document.getElementById("dashboard-music-toggle");
  const dashboardMusicIcon = document.getElementById("dashboard-music-icon");
  const dashboardMusicStatus = document.getElementById("dashboard-music-status");
  const languageSelector = document.getElementById("language-selector");
  const languageCurrentButton = document.getElementById("language-current-button");
  const languageCurrentSvg = document.getElementById("language-current-svg");
  const languageCurrentCode = document.getElementById("language-current-code");
  const languageOptions = document.getElementById("language-options");
  const pwaUpdateButton = document.getElementById("pwa-update-button");
  const parentSettingsTrigger = document.getElementById("parent-settings-trigger");
  const parentSettingsOverlay = document.getElementById("parent-settings-overlay");
  const parentSettingsForm = document.getElementById("parent-settings-form");
  const parentSettingsOptions = document.getElementById("parent-settings-options");
  const parentSettingsRequiredCount = document.getElementById("parent-settings-required-count");
  const parentSettingsStatus = document.getElementById("parent-settings-status");
  const previousTopicButton = document.getElementById("previous-topic");
  const nextTopicButton = document.getElementById("next-topic");
  const selectedTopicTitle = document.getElementById("selected-topic-title");
  const topicColumns = [...document.querySelectorAll(".topic-column[data-topic-column]")];
  const asteroidChallengeOverlay = document.getElementById("asteroid-challenge-overlay");
  const asteroidChallengeTitle = document.getElementById("asteroid-challenge-title");
  const asteroidChallengeMessage = document.getElementById("asteroid-challenge-message");
  const asteroidChallengeOptions = document.getElementById("asteroid-challenge-options");
  const asteroidSpendMinuteButton = document.getElementById("asteroid-spend-minute");
  const asteroidSpendReward = document.getElementById("asteroid-spend-reward");
  const asteroidSpendAction = document.getElementById("asteroid-spend-action");
  const asteroidSpendStock = document.getElementById("asteroid-spend-stock");
  const asteroidSkipBoostButton = document.getElementById("asteroid-skip-boost");
  const asteroidResult = document.getElementById("asteroid-result");
  const asteroidResultTitle = document.getElementById("asteroid-result-title");
  const asteroidResultSummary = document.getElementById("asteroid-result-summary");
  const gameModeOverlay = document.getElementById("game-mode-overlay");
  const gameModeTitle = document.getElementById("game-mode-title");
  const normalGameModeButton = document.getElementById("normal-game-mode");
  const randomGameModeButton = document.getElementById("random-game-mode");
  const hardGameModeButton = document.getElementById("hard-game-mode");
  const gameModeGuide = document.getElementById("game-mode-guide");
  const easyModeRewardValue = document.getElementById("easy-mode-reward-value");
  const normalModeRewardValue = document.getElementById("normal-mode-reward-value");
  const hardModeRewardValue = document.getElementById("hard-mode-reward-value");
  const easyModeDetail = document.getElementById("easy-mode-detail");
  const normalModeDetail = document.getElementById("normal-mode-detail");
  const hardModeDetail = document.getElementById("hard-mode-detail");
  const mistakesCounter = document.getElementById("mistakes-counter");
  const mistakesCounterValue = document.getElementById("mistakes-counter-value");
  const backButton = document.getElementById("back-button");
  const sectionTitle = document.getElementById("section-title");
  const sectionGuide = document.getElementById("section-guide");
  const wordList = document.getElementById("word-list");
  const detailOverlay = document.getElementById("detail-overlay");
  const gameResult = document.getElementById("game-result");
  const minutesOverlay = document.getElementById("minutes-overlay");
  const minutesCounterValue = document.getElementById("minutes-counter-value");
  const minutesBalance = document.getElementById("minutes-balance");
  const minutesHelp = document.getElementById("minutes-help");
  const minutesStatus = document.getElementById("minutes-status");
  const closeMinutesButton = document.getElementById("close-minutes");
  const installButton = document.getElementById("install-app-button");
  const installOverlay = document.getElementById("install-overlay");
  const installTitle = document.getElementById("install-title");
  const installHelp = document.getElementById("install-help");
  const installAction = document.getElementById("install-action");
  const fullscreenAction = document.getElementById("fullscreen-action");
  const redeemForm = document.getElementById("redeem-form");
  const parentRedeemTrigger = document.getElementById("parent-redeem-trigger");
  const redeemButton = document.getElementById("redeem-minutes");
  const minutesRedemptionAnimation = document.getElementById("minutes-redemption-animation");
  const minutesRedemptionCost = document.getElementById("minutes-redemption-cost");
  const minutesRedemptionRemaining = document.getElementById("minutes-redemption-remaining");
  const minutesRedemptionCountdown = document.getElementById("minutes-redemption-countdown");
  const minutesRedemptionSummary = document.getElementById("minutes-redemption-summary");
  const minutesRedeemedPoints = document.getElementById("minutes-redeemed-points");
  const resultTitle = document.getElementById("result-title");
  const resultMinutes = document.getElementById("result-minutes");
  const resultBalance = document.getElementById("result-balance");
  const detailArt = document.getElementById("detail-art");
  const detailWord = document.getElementById("detail-word");
  const detailTranslation = document.getElementById("detail-translation");
  const detailContext = document.getElementById("detail-context");
  const wordPosition = document.getElementById("word-position");
  const previousButton = document.getElementById("previous-word");
  const nextButton = document.getElementById("next-word");
  const numberKeypad = document.getElementById("number-keypad");
  const numberKeypadDisplay = document.getElementById("number-keypad-display");
  const numberKeypadGrid = document.getElementById("number-keypad-grid");
  const numberKeypadDelete = document.getElementById("number-keypad-delete");
  const numberKeypadListen = document.getElementById("number-keypad-listen");
  const numberKeypadHistoryList = document.getElementById("number-keypad-history-list");
  const seasons = {
    winter: { en: "Winter", es: "Invierno", icon: "❄" },
    spring: { en: "Spring", es: "Primavera", icon: "✿" },
    summer: { en: "Summer", es: "Verano", icon: "☀" },
    autumn: { en: "Autumn", es: "Otoño", icon: "🍂" }
  };
  const periods = [
    { id: "morning", label: "Morning", color: "morning" },
    { id: "afternoon", label: "Afternoon", color: "afternoon" },
    { id: "evening", label: "Evening", color: "evening" },
    { id: "night", label: "Night", color: "night" }
  ];
  const weekDays = [
    { name: "Sunday", short: "Sun" },
    { name: "Monday", short: "Mon" },
    { name: "Tuesday", short: "Tue" },
    { name: "Wednesday", short: "Wed" },
    { name: "Thursday", short: "Thu" },
    { name: "Friday", short: "Fri" },
    { name: "Saturday", short: "Sat" }
  ];
  const numberPracticeStages = Object.freeze([
    Object.freeze({
      id: "level-1",
      label: "Level 1 · Numbers 1–20",
      values: window.EnglishTimeNumberCatalog.basic
    }),
    Object.freeze({
      id: "level-2",
      label: "Level 2 · Tens and hundreds",
      values: window.EnglishTimeNumberCatalog.levelTwo
    })
  ]);
  const games = {
    backpack: {
      ...gameDefinitionsById["mochila-o-pelota"],
      practiceTitle: "Days of the week",
      page: backpackGamePage,
      game: window.BackpackBallGame,
      button: document.getElementById("backpack-game-button"),
      focusTarget: document.getElementById("backpack-day-card")
    },
    clock: {
      ...gameDefinitionsById["escanner-del-reloj"],
      practiceTitle: "Greetings",
      page: clockScannerPage,
      game: window.ClockScannerGame,
      button: document.getElementById("clock-scanner-button"),
      focusTarget: document.getElementById("clock-scanner-scene")
    },
    seasons: {
      ...gameDefinitionsById["ascensor-de-las-estaciones"],
      practiceTitle: "Months",
      page: seasonsElevatorPage,
      game: window.SeasonsElevatorGame,
      button: document.getElementById("seasons-elevator-button"),
      focusTarget: document.getElementById("seasons-month-card")
    },
    soundMatch: {
      ...gameDefinitionsById["greetings-mini-games"],
      practiceTitle: "Greetings",
      page: detectivePage,
      game: window.MissingDataGame,
      button: document.getElementById("sound-match-button"),
      focusTarget: document.getElementById("detective-title")
    },
    daysDetective: {
      ...gameDefinitionsById["weekdays-detective"],
      practiceTitle: "Days of the week",
      page: detectivePage,
      game: window.MissingDataGame,
      button: document.getElementById("days-detective-button"),
      focusTarget: document.getElementById("detective-title")
    },
    monthsDetective: {
      ...gameDefinitionsById["months-detective"],
      practiceTitle: "Months",
      page: detectivePage,
      game: window.MissingDataGame,
      button: document.getElementById("months-detective-button"),
      focusTarget: document.getElementById("detective-title")
    },
    alphabetListen: {
      ...gameDefinitionsById["alphabet-listen-and-find"],
      practiceTitle: "Alphabet",
      page: alphabetGamePage,
      game: window.AlphabetGames,
      button: document.getElementById("alphabet-listen-button"),
      focusTarget: alphabetGameTitle
    },
    alphabetLetterBlaster: {
      ...gameDefinitionsById["alphabet-letter-blaster"],
      practiceTitle: "Alphabet",
      page: alphabetGamePage,
      game: window.AlphabetGames,
      button: document.getElementById("alphabet-letter-blaster-button"),
      focusTarget: alphabetGameTitle
    },
    numbersPlace: {
      ...gameDefinitionsById["numbers-place-the-number"],
      practiceTitle: "Numbers",
      page: detectivePage,
      game: window.MissingDataGame,
      button: document.getElementById("numbers-place-button"),
      focusTarget: document.getElementById("detective-title")
    },
    numbersMatch: {
      ...gameDefinitionsById["numbers-match"],
      practiceTitle: "Numbers",
      page: detectivePage,
      game: window.MissingDataGame,
      button: document.getElementById("numbers-match-button"),
      focusTarget: document.getElementById("detective-title")
    }
  };
  const gamesById = Object.fromEntries(Object.values(games).map((game) => [game.id, game]));
  function gameDisplayTitle(game) {
    return translate(game.title);
  }

  function sectionDisplayTitle(section) {
    return translate(sectionTitles[section]);
  }

  function getEnabledTopicSections(settings = window.EnglishTimeRewards.readParentSettings()) {
    return settings.enabledSections.filter((section) => (
      topicColumns.some((column) => column.dataset.topicColumn === section)
        && settings.enabledActivities.some((activity) => (
          activity === `practice:${section}`
            || gameChains.some((chain) => chain[0].practiceSection === section
              && chain.some((game) => game.id === activity))
        ))
    ));
  }

  function updateTopicSelection(animate = false) {
    const enabledSections = getEnabledTopicSections();
    if (!enabledSections.length) {
      return;
    }
    if (!enabledSections.includes(selectedTopic)) {
      selectedTopic = enabledSections[0];
    }
    selectedTopicTitle.textContent = sectionDisplayTitle(selectedTopic);
    previousTopicButton.disabled = enabledSections.length < 2;
    nextTopicButton.disabled = enabledSections.length < 2;
    topicColumns.forEach((column) => {
      const active = column.dataset.topicColumn === selectedTopic;
      column.hidden = !active;
      column.classList.toggle("is-active-column", active);
      if (animate && active) {
        column.classList.remove("is-topic-arriving");
        void column.offsetWidth;
        column.classList.add("is-topic-arriving");
        column.addEventListener("animationend", (event) => {
          if (event.target === column && event.animationName === "topic-arrive") {
            column.classList.remove("is-topic-arriving");
          }
        }, { once: true });
      }
    });
    updatePracticeConnections();
  }

  function saveSelectedTopic(section) {
    try {
      window.localStorage.setItem("english-time-selected-topic-v1", section);
    } catch (error) {
      console.error("No se pudo guardar el tema seleccionado.", error);
      setLocalizedText(homePracticeStatus, "No se pudo guardar el tema seleccionado.");
      homePracticeStatus.hidden = false;
    }
  }

  function selectTopic(section, { animate = false, focus = false } = {}) {
    const enabledSections = getEnabledTopicSections();
    if (!enabledSections.includes(section)) {
      return false;
    }
    selectedTopic = section;
    saveSelectedTopic(section);
    updateTopicSelection(animate);
    if (focus) {
      const practiceButton = document.querySelector(`.topic-button[data-section="${selectedTopic}"]`);
      if (practiceButton && !practiceButton.disabled) {
        practiceButton.focus();
      }
    }
    return true;
  }

  function moveSelectedTopic(direction) {
    cancelTopicCompletionSequence();
    const enabledSections = getEnabledTopicSections();
    if (enabledSections.length < 2) {
      return;
    }
    const currentIndex = enabledSections.indexOf(selectedTopic);
    const nextIndex = (currentIndex + direction + enabledSections.length) % enabledSections.length;
    selectTopic(enabledSections[nextIndex], { animate: true, focus: true });
  }

  function updateParentAccess() {
    const settings = window.EnglishTimeRewards.readParentSettings();
    topicColumns.forEach((column) => {
      const section = column.dataset.topicColumn;
      column.hidden = section !== selectedTopic || !settings.enabledSections.includes(section);
      column.querySelectorAll("[data-parent-activity]").forEach((button) => {
        const enabled = settings.enabledSections.includes(section)
          && settings.enabledActivities.includes(button.dataset.parentActivity);
        const wasEnabled = !button.disabled;
        button.disabled = !enabled;
        button.classList.toggle("is-parent-disabled", !enabled);
        if (!enabled) {
          button.setAttribute("aria-label", translate("{title}. Disabled by Papá / Mamá", {
            title: button.querySelector(".topic-label").textContent
          }));
          if (wasEnabled) {
            button.classList.remove("is-parent-locking");
            void button.offsetWidth;
            button.classList.add("is-parent-locking");
            button.addEventListener("animationend", (event) => {
              if (event.target === button && event.animationName === "parent-locking") {
                button.classList.remove("is-parent-locking");
              }
            }, { once: true });
          }
        } else {
          button.removeAttribute("aria-label");
        }
      });
    });
    updateTopicSelection();
    updatePracticeConnections();
  }

  function renderParentSettingsOptions() {
    const settings = window.EnglishTimeRewards.readParentSettings();
    parentSettingsOptions.replaceChildren();
    topicColumns.forEach((column) => {
      const section = column.dataset.topicColumn;
      const fieldset = document.createElement("fieldset");
      fieldset.className = "parent-settings-section";
      const legend = document.createElement("legend");
      legend.textContent = sectionDisplayTitle(section);
      fieldset.append(legend);

      const sectionLabel = document.createElement("label");
      sectionLabel.className = "parent-settings-choice parent-settings-column-choice";
      const sectionCheckbox = document.createElement("input");
      sectionCheckbox.type = "checkbox";
      sectionCheckbox.name = "enabledSections";
      sectionCheckbox.value = section;
      sectionCheckbox.checked = settings.enabledSections.includes(section);
      const sectionText = document.createElement("span");
      sectionText.textContent = translate("Activar tema");
      sectionLabel.append(sectionCheckbox, sectionText);
      fieldset.append(sectionLabel);
      sectionCheckbox.addEventListener("change", () => {
        syncParentRequiredCountOptions();
      });
      parentSettingsOptions.append(fieldset);
    });
    syncParentRequiredCountOptions(settings.requiredTopicCount);
  }

  function syncParentRequiredCountOptions(preferredCount) {
    const enabledCount = [...parentSettingsForm.querySelectorAll('input[name="enabledSections"]:checked')]
      .filter((checkbox) => gameChains.some((chain) => chain[0].practiceSection === checkbox.value))
      .length;
    const previousCount = Number(preferredCount || parentSettingsRequiredCount.value) || 1;
    parentSettingsRequiredCount.replaceChildren();
    for (let count = 1; count <= enabledCount; count += 1) {
      const option = document.createElement("option");
      option.value = String(count);
      option.textContent = String(count);
      parentSettingsRequiredCount.append(option);
    }
    if (!enabledCount) {
      parentSettingsRequiredCount.disabled = true;
      return;
    }
    parentSettingsRequiredCount.disabled = false;
    parentSettingsRequiredCount.value = String(Math.max(1, Math.min(enabledCount, previousCount)));
  }

  function openParentSettings() {
    cancelTopicCompletionSequence();
    parentSettingsReturnFocus = document.activeElement;
    parentSettingsStatus.textContent = "";
    renderParentSettingsOptions();
    parentSettingsOverlay.hidden = false;
    const firstOption = parentSettingsOptions.querySelector("input:not(:disabled)");
    if (firstOption) {
      firstOption.focus();
    } else {
      document.getElementById("close-parent-settings").focus();
    }
  }

  function closeParentSettings() {
    parentSettingsOverlay.hidden = true;
    if (parentSettingsReturnFocus && document.contains(parentSettingsReturnFocus)) {
      parentSettingsReturnFocus.focus();
    }
  }

  function saveParentSettings(event) {
    event.preventDefault();
    const enabledSections = [...parentSettingsForm.querySelectorAll('input[name="enabledSections"]:checked')]
      .map((checkbox) => checkbox.value);
    if (!enabledSections.length) {
      setLocalizedText(parentSettingsStatus, "Mantén al menos un tema activo.");
      return;
    }
    const eligibleEnabledCount = enabledSections.filter((section) => (
      gameChains.some((chain) => chain[0].practiceSection === section)
    )).length;
    const requiredTopicCount = Math.max(
      1,
      Math.min(eligibleEnabledCount || gameCatalog.topics.length, Number(parentSettingsRequiredCount.value) || 1)
    );
    if (requiredTopicCount > enabledSections.length) {
      setLocalizedText(parentSettingsStatus, "Elige como máximo {count} temas para este ajuste.", {
        count: enabledSections.length
      });
      return;
    }
    if (!window.EnglishTimeRewards.saveParentSettings({
      enabledSections,
      requiredTopicCount,
      enabledActivities: [],
      catalogVersion: 1
    })) {
      setLocalizedText(parentSettingsStatus, "No se pudieron guardar los ajustes. Inténtalo otra vez.");
      return;
    }
    closeParentSettings();
    setLocalizedText(homePracticeStatus, "Ajustes guardados.");
    homePracticeStatus.hidden = false;
  }

  const gameChains = gameCatalog.topics.map((topic) => (
    topic.gameIds.map((gameId) => gamesById[gameId]).filter(Boolean)
  )).filter((chain) => chain.length);
  const asteroidRequiredGames = gameChains.flat();
  const asteroidChallenges = new Map([
    ["life", { title: "¡Otra vida!", message: "Reto o 5 min → +1 vida." }],
    ["time", { title: "¡Tiempo fuera!", message: "Reto o 5 min → +1 min." }],
    ["boost", { title: "¡Reto de potenciador!", message: "Supera un minijuego para activar el potenciador." }]
  ]);

  let currentSection = "";
  let currentItems = [];
  let currentIndex = 0;
  let guidedPracticeIndex = 0;
  let guidedPracticeActive = false;
  let numberPracticeStageIndex = 0;
  let numberStageTransitionTimer = null;
  let numberDifficultyRedirectTimer = null;
  let numberLevelTwoIntroShown = false;
  let numberKeypadActive = false;
  let numberKeypadDigits = [];
  let numberKeypadHistory = [];
  let numberKeypadHistoryNewIndex = null;
  let numberKeypadHistoryTimer = null;
  let numberKeypadListenTimer = null;
  let pwaUpdateWaitingWorker = null;
  let pwaRegistration = null;
  let parentSettingsReturnFocus = null;
  let selectedTopic = "";
  let practiceAudioReady = false;
  let activeAudio = null;
  let playbackId = 0;
  let playbackGapTimer = null;
  let returnFocus = null;
  let minutesReturnFocus = null;
  let deferredInstallPrompt = null;
  let shortcutReady = false;
  let pendingGame = null;
  let asteroidGameApi = null;
  let activeAsteroidChallenge = null;
  let previousMistakesRemaining = null;
  let pendingDashboardUnlockSound = false;
  let pendingAsteroidUnlockCelebration = false;
  let hasAsteroidFuelBaseline = false;
  let asteroidFuelRequestedTopics = 0;
  let asteroidFuelDisplayedTopics = 0;
  let asteroidFuelAnimationFrame = 0;
  let asteroidFuelAnimationId = 0;
  let asteroidFuelAnimationRunning = false;
  let asteroidFuelAnimationTargetTopics = 0;
  let introCollapseTimer = 0;
  let introAutoCollapsed = false;
  let dashboardMusicAudio = null;
  let dashboardMusicPath = "";
  let dashboardMusicCandidates = [];
  let dashboardMusicCandidateIndex = 0;
  let dashboardMusicMuted = false;
  let dashboardMusicNeedsGesture = false;
  let dashboardMusicPlayRequest = 0;
  let dashboardMusicFadeTimer = 0;
  let pendingAudioGestureRetry = null;
  let screenWakeLock = null;
  let screenWakeLockDenied = false;
  let screenWakeLockRequestPending = false;
  let screenWakeLockRequestId = 0;
  let asteroidCelebrationId = 0;
  let dashboardUnlockSoundSuspended = false;
  let asteroidMinutesExchangePending = false;
  let minutesRedemptionPending = false;
  let minutesRedemptionFrame = 0;
  let topicCompletionSequenceActive = false;
  let topicCompletionSequenceId = 0;
  let topicCompletionSequenceAnimationFrame = 0;
  const topicCompletionSequenceTimers = new Set();
  const pendingUnlockedGameButtons = new Set();
  const asteroidFuelQueue = [];

  function setLocalizedText(element, text, variables = {}) {
    element.dataset.i18n = text;
    element.dataset.i18nVariables = JSON.stringify(variables);
    element.textContent = translate(text, variables);
  }

  function collapseDashboardIntro() {
    if (homePage.hidden || !intro || introAutoCollapsed) {
      return;
    }
    introAutoCollapsed = true;
    intro.classList.add("is-collapsed");
  }

  function scheduleDashboardIntroCollapse() {
    if (introCollapseTimer) {
      window.clearTimeout(introCollapseTimer);
    }
    introCollapseTimer = window.setTimeout(collapseDashboardIntro, 2800);
  }

  function updateStaticTranslations() {
    document.documentElement.lang = currentLanguage === "pt" ? "pt-PT" : "es";
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const variables = element.dataset.i18nVariables
        ? JSON.parse(element.dataset.i18nVariables)
        : {};
      element.textContent = translate(element.dataset.i18n, variables);
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
      element.setAttribute("aria-label", translate(element.dataset.i18nAriaLabel));
    });
    languageOptions.querySelectorAll("[data-language]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.language === currentLanguage));
      button.hidden = button.dataset.language === currentLanguage;
    });
    if (languageCurrentCode) {
      languageCurrentCode.textContent = currentLanguage === "pt" ? "PT" : "ES";
    }
    if (languageCurrentSvg) {
      languageCurrentSvg.innerHTML = currentLanguage === "pt"
        ? '<path fill="#046a38" d="M0 0h10v16H0z"/><path fill="#da291c" d="M10 0h14v16H10z"/><circle cx="10" cy="8" r="3.1" fill="#ffcd00"/><circle cx="10" cy="8" r="2.1" fill="#fff"/>'
        : '<path fill="#aa151b" d="M0 0h24v16H0z"/><path fill="#f1bf00" d="M0 4h24v8H0z"/>';
    }
    if (pwaUpdateButton) {
      const label = pwaUpdateButton.querySelector("span:last-child");
      if (label) {
        label.textContent = pwaUpdateButton.disabled
          ? translate("Actualizando…")
          : translate("Actualizar");
      }
    }
  }

  function closeLanguageMenu() {
    if (!languageOptions || !languageCurrentButton) {
      return;
    }
    languageOptions.hidden = true;
    languageSelector.classList.remove("is-open");
    languageCurrentButton.setAttribute("aria-expanded", "false");
  }

  function setInterfaceLanguage(language) {
    if (!["es", "pt"].includes(language)) {
      closeLanguageMenu();
      return;
    }
    closeLanguageMenu();
    if (language === currentLanguage) {
      return;
    }
    currentLanguage = language;
    let preferenceSaved = true;
    try {
      window.localStorage.setItem(languageStorageKey, currentLanguage);
    } catch (error) {
      preferenceSaved = false;
      console.error("No se pudo guardar el idioma seleccionado.", error);
    }
    updateStaticTranslations();
    updateDashboardMusicControl();
    updateGameProgression();
    updateParentAccess();
    updateTopicSelection();
    updateInstallButton();
    updateMinutesCounter();
    const asteroidRequirement = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    setAsteroidFuelLevel(asteroidFuelDisplayedTopics * 100 / asteroidRequirement);
    if (!parentSettingsOverlay.hidden) {
      renderParentSettingsOptions();
    }
    if (!preferenceSaved) {
      setLocalizedText(homePracticeStatus, "Language changed, but couldn't save the preference.");
      homePracticeStatus.hidden = false;
    }
  }

  function isDashboardMusicArea() {
    return !homePage.hidden || (!sectionPage.hidden && detailOverlay.hidden);
  }

  function isAudioPlaybackPolicyError(error) {
    return Boolean(error && (
      error.name === "NotAllowedError"
      || error.name === "AbortError"
    ));
  }

  function getAudioCandidates(path) {
    if (window.EnglishTimeRewards
      && typeof window.EnglishTimeRewards.getAudioCandidates === "function") {
      return window.EnglishTimeRewards.getAudioCandidates(path);
    }
    return typeof path === "string" && path ? [path] : [];
  }

  function updateDashboardMusicControl() {
    const available = Boolean(dashboardMusicAudio);
    dashboardMusicToggle.hidden = homePage.hidden;
    languageSelector.hidden = homePage.hidden;
    parentSettingsTrigger.hidden = homePage.hidden;
    dashboardMusicToggle.disabled = !available;
    dashboardMusicToggle.classList.toggle("is-muted", dashboardMusicMuted || !available);
    dashboardMusicToggle.setAttribute("aria-pressed", String(available && !dashboardMusicMuted));
    dashboardMusicIcon.textContent = dashboardMusicMuted || !available ? "🔇" : "♫";
    dashboardMusicToggle.setAttribute(
      "aria-label",
      !available
        ? translate("Configura música de fondo en Admin")
        : dashboardMusicNeedsGesture
          ? translate("Reproducir música de fondo")
          : dashboardMusicMuted
            ? translate("Activar música de fondo")
            : translate("Silenciar música de fondo")
    );
    dashboardMusicToggle.title = dashboardMusicToggle.getAttribute("aria-label");
  }

  function cancelDashboardMusicFade() {
    if (dashboardMusicFadeTimer) {
      window.clearInterval(dashboardMusicFadeTimer);
      dashboardMusicFadeTimer = 0;
      if (dashboardMusicAudio) {
        dashboardMusicAudio.volume = dashboardMusicVolume;
      }
    }
  }

  function pauseDashboardMusic() {
    cancelDashboardMusicFade();
    dashboardMusicPlayRequest += 1;
    if (dashboardMusicAudio && !dashboardMusicAudio.paused) {
      dashboardMusicAudio.pause();
    }
  }

  function fadeOutDashboardMusic() {
    const audio = dashboardMusicAudio;
    if (!audio || dashboardMusicMuted || audio.paused) {
      return;
    }
    if (dashboardMusicFadeTimer) {
      window.clearInterval(dashboardMusicFadeTimer);
    }
    const startVolume = audio.volume;
    const startedAt = Date.now();
    dashboardMusicFadeTimer = window.setInterval(() => {
      if (audio !== dashboardMusicAudio || dashboardMusicMuted) {
        cancelDashboardMusicFade();
        return;
      }
      const progress = Math.min((Date.now() - startedAt) / 2000, 1);
      audio.volume = startVolume * (1 - progress);
      if (progress === 1) {
        window.clearInterval(dashboardMusicFadeTimer);
        dashboardMusicFadeTimer = 0;
        dashboardMusicPlayRequest += 1;
        audio.pause();
        audio.volume = dashboardMusicVolume;
      }
    }, 40);
  }

  function startDashboardMusic(restart = false) {
    const audio = dashboardMusicAudio;
    if (!audio || !isDashboardMusicArea() || dashboardMusicMuted) {
      return;
    }
    cancelDashboardMusicFade();
    if (restart) {
      audio.currentTime = 0;
      audio.volume = dashboardMusicVolume;
    }
    if (!audio.paused) {
      return;
    }
    const requestId = ++dashboardMusicPlayRequest;
    try {
      const playback = audio.play();
      if (!playback || typeof playback.then !== "function") {
        dashboardMusicNeedsGesture = false;
        dashboardMusicStatus.hidden = true;
        updateDashboardMusicControl();
        return;
      }
      playback.then(() => {
        if (requestId !== dashboardMusicPlayRequest || audio !== dashboardMusicAudio) {
          return;
        }
        dashboardMusicNeedsGesture = false;
        dashboardMusicStatus.hidden = true;
        updateDashboardMusicControl();
      }).catch((error) => {
        if (requestId !== dashboardMusicPlayRequest || audio !== dashboardMusicAudio) {
          return;
        }
        dashboardMusicNeedsGesture = isAudioPlaybackPolicyError(error);
        dashboardMusicStatus.hidden = true;
        updateDashboardMusicControl();
        if (!dashboardMusicNeedsGesture && error && error.name !== "AbortError") {
          console.error("No se pudo reproducir la música del dashboard.", error);
        }
        if (dashboardMusicNeedsGesture) {
          pendingAudioGestureRetry = () => startDashboardMusic(restart);
        }
      });
    } catch (error) {
      dashboardMusicNeedsGesture = isAudioPlaybackPolicyError(error);
      dashboardMusicStatus.hidden = true;
      updateDashboardMusicControl();
      if (!dashboardMusicNeedsGesture) {
        console.error("No se pudo reproducir la música del dashboard.", error);
      } else {
        pendingAudioGestureRetry = () => startDashboardMusic(restart);
      }
    }
  }

  function fadeInDashboardMusic(durationMs) {
    const audio = dashboardMusicAudio;
    if (!audio || !isDashboardMusicArea() || dashboardMusicMuted) {
      return;
    }
    cancelDashboardMusicFade();
    audio.volume = 0;
    startDashboardMusic();
    const startedAt = Date.now();
    dashboardMusicFadeTimer = window.setInterval(() => {
      if (audio !== dashboardMusicAudio || dashboardMusicMuted || !isDashboardMusicArea()) {
        cancelDashboardMusicFade();
        return;
      }
      const progress = Math.min((Date.now() - startedAt) / durationMs, 1);
      audio.volume = dashboardMusicVolume * progress;
      if (progress === 1) {
        window.clearInterval(dashboardMusicFadeTimer);
        dashboardMusicFadeTimer = 0;
      }
    }, 40);
  }

  function tryNextDashboardCandidate(failedAudio) {
    if (!dashboardMusicCandidates.length || dashboardMusicAudio !== failedAudio) {
      return;
    }
    dashboardMusicCandidateIndex += 1;
    if (dashboardMusicCandidateIndex >= dashboardMusicCandidates.length) {
      setLocalizedText(dashboardMusicStatus, "No se pudo cargar la música. Comprueba el archivo configurado en Admin.");
      dashboardMusicStatus.hidden = false;
      updateDashboardMusicControl();
      console.error("No se pudo cargar la música del dashboard.", failedAudio.error);
      return;
    }
    const nextAudio = new Audio(dashboardMusicCandidates[dashboardMusicCandidateIndex]);
    nextAudio.loop = true;
    nextAudio.volume = dashboardMusicVolume;
    nextAudio.preload = "auto";
    nextAudio.addEventListener("error", () => {
      tryNextDashboardCandidate(nextAudio);
    }, { once: true });
    pauseDashboardMusic();
    dashboardMusicAudio = nextAudio;
    startDashboardMusic(true);
  }

  function syncDashboardMusic(restart = false) {
    const settings = window.EnglishTimeRewards.readSettings();
    const path = settings.feedbackAudios["dashboard-music"] || "";
    if (path !== dashboardMusicPath) {
      pauseDashboardMusic();
      dashboardMusicPath = path;
      dashboardMusicCandidates = getAudioCandidates(path);
      dashboardMusicCandidateIndex = 0;
      dashboardMusicAudio = dashboardMusicCandidates.length
        ? new Audio(dashboardMusicCandidates[0])
        : null;
      dashboardMusicNeedsGesture = false;
      dashboardMusicStatus.hidden = true;
      if (dashboardMusicAudio) {
        dashboardMusicAudio.loop = true;
        dashboardMusicAudio.volume = dashboardMusicVolume;
        dashboardMusicAudio.preload = "auto";
        const audio = dashboardMusicAudio;
        audio.addEventListener("error", () => {
          tryNextDashboardCandidate(audio);
        }, { once: true });
      }
    }

    updateDashboardMusicControl();
    if (topicCompletionSequenceActive) {
      pauseDashboardMusic();
    } else if (!isDashboardMusicArea() || dashboardMusicMuted || !dashboardMusicAudio) {
      if (!dashboardMusicMuted && dashboardMusicAudio && dashboardMusicFadeTimer) {
        return;
      }
      pauseDashboardMusic();
    } else if (restart || dashboardMusicAudio.paused || dashboardMusicFadeTimer) {
      startDashboardMusic(restart);
    }
  }

  dashboardMusicToggle.addEventListener("click", () => {
    if (!dashboardMusicAudio) {
      return;
    }
    if (dashboardMusicMuted) {
      dashboardMusicMuted = false;
      syncDashboardMusic();
      if (pendingAudioGestureRetry) {
        const retry = pendingAudioGestureRetry;
        pendingAudioGestureRetry = null;
        retry();
      }
      return;
    }
    if (dashboardMusicNeedsGesture) {
      dashboardMusicNeedsGesture = false;
      startDashboardMusic(true);
      updateDashboardMusicControl();
      if (pendingAudioGestureRetry) {
        const retry = pendingAudioGestureRetry;
        pendingAudioGestureRetry = null;
        retry();
      }
      return;
    }
    dashboardMusicMuted = true;
    pauseDashboardMusic();
    updateDashboardMusicControl();
  });

  document.addEventListener("pointerdown", () => {
    if (!pendingAudioGestureRetry) {
      return;
    }
    const retry = pendingAudioGestureRetry;
    pendingAudioGestureRetry = null;
    retry();
  }, { passive: true });

  // Mantiene el espacio de la imagen y muestra un marcador si el archivo no existe.
  function setImage(container, path) {
    container.replaceChildren();
    container.classList.remove("image-placeholder");

    const image = document.createElement("img");
    image.alt = "";
    image.src = path;
    image.addEventListener("error", () => {
      container.replaceChildren(document.createTextNode("✦"));
      container.classList.add("image-placeholder");
    }, { once: true });
    container.append(image);
  }

  function makeSvg(className, viewBox, label) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("class", className);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
    return svg;
  }

  function createGreetingCue(cue) {
    const labels = {
      meet: "Two people coming together to greet",
      part: "Two people moving apart to say goodbye",
      later: "Two people parting and meeting again later"
    };
    if (!labels[cue]) {
      return null;
    }

    const svg = makeSvg(`greeting-cue cue-${cue}`, "0 0 64 28", translate(labels[cue]));
    if (cue === "meet") {
      svg.innerHTML = `
        <circle cx="9" cy="7" r="4"></circle><path d="M2 25c0-6 3-10 7-10s7 4 7 10"></path>
        <circle cx="55" cy="7" r="4"></circle><path d="M48 25c0-6 3-10 7-10s7 4 7 10"></path>
        <path d="M20 20h9m-3-3 3 3-3 3M44 20h-9m3-3-3 3 3 3"></path>`;
    } else if (cue === "part") {
      svg.innerHTML = `
        <circle cx="9" cy="7" r="4"></circle><path d="M2 25c0-6 3-10 7-10s7 4 7 10"></path>
        <circle cx="55" cy="7" r="4"></circle><path d="M48 25c0-6 3-10 7-10s7 4 7 10"></path>
        <path d="M30 20h-9m3-3-3 3 3 3M34 20h9m-3-3 3 3-3 3"></path>`;
    } else {
      svg.innerHTML = `
        <circle cx="8" cy="8" r="4"></circle><path d="M1 25c0-6 3-9 7-9s7 3 7 9"></path>
        <circle cx="56" cy="8" r="4"></circle><path d="M49 25c0-6 3-9 7-9s7 3 7 9"></path>
        <path d="M21 8a11 11 0 0 1 21 0m-3-3 3 3 3-3"></path>
        <circle cx="32" cy="20" r="5"></circle><path d="M32 17v3l2 1"></path>`;
    }
    return svg;
  }

  function createTimeArc(activePeriod, showLabels = true) {
    const svg = makeSvg(
      `time-arc${activePeriod ? " is-active" : ""}`,
      "0 0 320 142",
      translate("Daily cycle: morning, afternoon, evening, night")
    );
    const centerX = 160;
    const centerY = 120;
    const outerRadius = 108;
    const innerRadius = 72;
    const point = (angle, radius) => {
      const radians = angle * Math.PI / 180;
      return {
        x: centerX + radius * Math.cos(radians),
        y: centerY - radius * Math.sin(radians)
      };
    };

    const widths = [45, 58.5, 31.5, 45];
    let angle = 180;
    periods.forEach((period, index) => {
      const startAngle = angle;
      const endAngle = startAngle - widths[index];
      angle = endAngle;
      const outerStart = point(startAngle, outerRadius);
      const outerEnd = point(endAngle, outerRadius);
      const innerEnd = point(endAngle, innerRadius);
      const innerStart = point(startAngle, innerRadius);
      const segment = document.createElementNS("http://www.w3.org/2000/svg", "path");
      segment.setAttribute(
        "d",
        `M ${outerStart.x} ${outerStart.y} A ${outerRadius} ${outerRadius} 0 0 1 ${outerEnd.x} ${outerEnd.y} L ${innerEnd.x} ${innerEnd.y} A ${innerRadius} ${innerRadius} 0 0 0 ${innerStart.x} ${innerStart.y} Z`
      );
      segment.setAttribute("class", `time-segment period-${period.color}${activePeriod === period.id ? " is-current" : ""}`);
      svg.append(segment);

      if (showLabels) {
        const labelPoint = point((startAngle + endAngle) / 2, 88);
        const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
        label.setAttribute("x", String(labelPoint.x));
        label.setAttribute("y", String(labelPoint.y));
        label.setAttribute("text-anchor", "middle");
        label.setAttribute("dominant-baseline", "middle");
        label.setAttribute("class", "time-label");
        label.textContent = period.label;
        svg.append(label);
      }

      const iconPoint = point((startAngle + endAngle) / 2, 101);
      const celestial = document.createElementNS("http://www.w3.org/2000/svg", "g");
      celestial.setAttribute("transform", `translate(${iconPoint.x} ${iconPoint.y})`);
      celestial.setAttribute("aria-hidden", "true");
      const symbol = document.createElementNS("http://www.w3.org/2000/svg", "g");
      symbol.setAttribute(
        "class",
        `time-celestial celestial-${period.id}${activePeriod === period.id ? " is-current" : ""}`
      );
      if (period.id === "morning") {
        symbol.innerHTML = '<path d="M-6 3A6 6 0 0 1 6 3"></path><path d="M-8 4H8M0-7v3M-6-5l2 2M6-5l-2 2"></path>';
      } else if (period.id === "afternoon") {
        symbol.innerHTML = '<circle r="4"></circle><path d="M0-8v2M0 6v2M-8 0h2M6 0h2M-6-6l2 2M4 4l2 2M6-6 4-4M-4 4l-2 2"></path>';
      } else if (period.id === "evening") {
        symbol.innerHTML = '<path d="M-6 2A6 6 0 0 1 6 2"></path><path d="M-9 4H9"></path>';
      } else {
        symbol.innerHTML = '<path d="M2-7A7 7 0 1 0 7 4A5.8 5.8 0 1 1 2-7Z"></path><circle cx="6" cy="-4" r="1"></circle>';
      }
      celestial.append(symbol);
      svg.append(celestial);
    });
    updatePracticeConnections();

    const horizon = document.createElementNS("http://www.w3.org/2000/svg", "path");
    horizon.setAttribute("d", "M 50 120 H 270");
    horizon.setAttribute("class", "time-horizon");
    svg.append(horizon);
    return svg;
  }

  function createDayIcon(isWeekend) {
    const svg = makeSvg("day-icon", "0 0 24 24", isWeekend ? "Weekend sun" : "School building");
    svg.setAttribute("aria-hidden", "true");
    svg.removeAttribute("role");
    svg.removeAttribute("aria-label");
    if (isWeekend) {
      svg.innerHTML = '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1m0-14.2L17 7M7 17l-2.1 2.1"></path>';
    } else {
      svg.innerHTML = '<path d="m3 10 9-7 9 7v11H3zM8 21v-7h8v7M7 11h.01M12 11h.01M17 11h.01"></path>';
    }
    return svg;
  }

  function createGuideCaption(icon, label, className) {
    const caption = document.createElement("div");
    caption.className = `guide-caption ${className || ""}`;
    if (icon instanceof SVGElement) {
      caption.append(icon);
    } else {
      const symbol = document.createElement("span");
      symbol.className = "guide-symbol";
      symbol.textContent = icon;
      symbol.setAttribute("aria-hidden", "true");
      caption.append(symbol);
    }
    const text = document.createElement("span");
    text.textContent = label;
    caption.append(text);
    return caption;
  }

  function createWeekGuide(activePosition, showLegend) {
    const guide = document.createElement("div");
    guide.className = "week-guide";
    const track = document.createElement("div");
    track.className = "week-track";

    weekDays.forEach((day, index) => {
      const position = index + 1;
      const isWeekend = position === 1 || position === 7;
      const step = document.createElement("div");
      step.className = `week-step${isWeekend ? " is-weekend" : ""}${activePosition === position ? " is-current" : ""}`;
      step.setAttribute("aria-label", translate("{position}: {day}{kind}", {
        position,
        day: day.name,
        kind: isWeekend ? translate(", weekend") : translate(", school day")
      }, ["day"]));
      const number = document.createElement("span");
      number.className = "week-number";
      number.textContent = String(position);
      const name = document.createElement("span");
      name.className = "week-day";
      name.textContent = day.short;
      step.append(number, name);
      track.append(step);
    });
    guide.append(track);

    if (showLegend) {
      const legend = document.createElement("div");
      legend.className = "guide-legend";
      legend.append(
        createGuideCaption(createDayIcon(false), translate("School")),
        createGuideCaption(createDayIcon(true), translate("Weekend"), "legend-weekend")
      );
      guide.append(legend);
    }
    return guide;
  }

  function createMonthGuide(activePosition, showLegend) {
    const guide = document.createElement("div");
    guide.className = "month-guide";
    const track = document.createElement("div");
    track.className = "month-track";
    WORDS.months.forEach((month, index) => {
      const position = index + 1;
      const dot = document.createElement("span");
      dot.className = `month-dot season-${month.season}${activePosition === position ? " is-current" : ""}`;
      dot.setAttribute("aria-label", translate("{month}, month {position}", {
        month: month.texto,
        position
      }, ["month"]));
      dot.textContent = String(position);
      track.append(dot);
    });
    guide.append(track);

    if (showLegend) {
      const legend = document.createElement("div");
      legend.className = "season-legend";
      Object.entries(seasons).forEach(([key, season]) => {
        const chip = document.createElement("span");
        chip.className = `season-chip season-${key}`;
        const icon = document.createElement("span");
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = season.icon;
        const label = document.createElement("span");
        label.textContent = season.en;
        chip.append(icon, label);
        legend.append(chip);
      });
      guide.append(legend);
    }
    return guide;
  }

  // Detiene tanto el archivo de audio como cualquier pronunciación anterior.
  function stopPlayback() {
    playbackId += 1;
    if (playbackGapTimer) {
      window.clearTimeout(playbackGapTimer);
      playbackGapTimer = null;
    }
    if (activeAudio) {
      activeAudio.onerror = null;
      activeAudio.onended = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    }

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speakWord(text, onComplete, onStarted) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      if (onComplete) {
        onComplete(false);
      }
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.88;
    if (onStarted) {
      utterance.addEventListener("start", onStarted, { once: true });
    }
    if (onComplete) {
      utterance.addEventListener("end", () => onComplete(true), { once: true });
      utterance.addEventListener("error", () => onComplete(false), { once: true });
    }
    window.speechSynthesis.speak(utterance);
  }

  function playSpeech(text, onComplete, onStarted) {
    stopPlayback();
    const thisPlayback = playbackId;
    speakWord(text, (played) => {
      if (thisPlayback === playbackId && onComplete) {
        onComplete(played);
      }
    }, () => {
      if (thisPlayback === playbackId && onStarted) {
        onStarted();
      }
    });
  }

  function numberAudioPartValues(value) {
    const safeValue = Number(value);
    if (!Number.isInteger(safeValue) || safeValue < 0 || safeValue > 1000) {
      return [];
    }
    if (safeValue <= 100 || safeValue === 1000) {
      return [safeValue];
    }
    if (safeValue % 100 === 0) {
      return [safeValue];
    }
    const hundreds = Math.floor(safeValue / 100) * 100;
    const remainder = safeValue % 100;
    return remainder ? [hundreds, remainder] : [safeValue];
  }

  function numberAudioLabel(value) {
    const item = WORDS.numbers.find((candidate) => candidate.value === value);
    if (item) {
      return item.texto;
    }
    if (value === 1000) {
      return "One thousand";
    }
    if (value === 100) {
      return "One hundred";
    }
    if (value > 100 && value < 1000) {
      const hundreds = Math.floor(value / 100) * 100;
      const remainder = value % 100;
      const hundredItem = WORDS.numbers.find((candidate) => candidate.value === hundreds);
      const remainderItem = WORDS.numbers.find((candidate) => candidate.value === remainder);
      if (hundredItem && remainderItem) {
        return `${hundredItem.texto} ${remainderItem.texto}`.toLowerCase();
      }
    }
    return String(value);
  }

  function playNumber(value, onComplete, onStarted, options = {}) {
    stopPlayback();
    const safeValue = Number(value);
    if (!Number.isInteger(safeValue) || safeValue < 0 || safeValue > 1000) {
      if (onComplete) {
        onComplete(false);
      }
      return;
    }

    const thisPlayback = playbackId;
    let completed = false;
    let started = false;
    let directFallbackUsed = false;

    const markStarted = () => {
      if (started || thisPlayback !== playbackId) {
        return;
      }
      started = true;
      if (onStarted) {
        onStarted();
      }
    };

    const complete = (played) => {
      if (completed || thisPlayback !== playbackId) {
        return;
      }
      completed = true;
      if (played) {
        markStarted();
      }
      if (onComplete) {
        onComplete(played);
      }
    };

    const speechFallback = (text) => {
      if (options.allowSpeechFallback === false) {
        complete(false);
        return;
      }
      speakWord(text, (played) => {
        if (thisPlayback !== playbackId) {
          return;
        }
        complete(played);
      }, markStarted);
    };

    const chainParts = (partValues) => {
      let partIndex = 0;

      const playPart = () => {
        if (thisPlayback !== playbackId) {
          return;
        }
        if (partIndex >= partValues.length) {
          complete(true);
          return;
        }

        const partValue = partValues[partIndex];
        const partPath = `audio/numbers/${partValue}.wav`;
        const partCandidates = getAudioCandidates(partPath);
        let partCandidateIndex = 0;
        let partAudio = null;
        let partFallbackUsed = false;

        const partFallback = () => {
          if (partFallbackUsed || thisPlayback !== playbackId) {
            return;
          }
          partFallbackUsed = true;
          if (activeAudio === partAudio) {
            activeAudio = null;
          }
          if (options.allowSpeechFallback === false) {
            complete(false);
            return;
          }
          speakWord(numberAudioLabel(partValue), (played) => {
            if (thisPlayback !== playbackId) {
              return;
            }
            if (!played) {
              complete(false);
              return;
            }
            partIndex += 1;
            playbackGapTimer = window.setTimeout(() => {
              playbackGapTimer = null;
              playPart();
            }, 35);
          }, markStarted);
        };

        const tryPartCandidate = () => {
          if (thisPlayback !== playbackId) {
            return;
          }
          if (partCandidateIndex >= partCandidates.length) {
            partFallback();
            return;
          }
          const candidate = partCandidates[partCandidateIndex];
          partCandidateIndex += 1;
          partAudio = new Audio(candidate);
          activeAudio = partAudio;
          const audio = partAudio;
          const tryNext = () => {
            if (activeAudio === audio) {
              activeAudio = null;
            }
            tryPartCandidate();
          };
          audio.addEventListener("error", tryNext, { once: true });
          audio.addEventListener("playing", markStarted, { once: true });
          audio.addEventListener("ended", () => {
            if (activeAudio === audio) {
              activeAudio = null;
            }
            partIndex += 1;
            playbackGapTimer = window.setTimeout(() => {
              playbackGapTimer = null;
              playPart();
            }, 35);
          }, { once: true });
          try {
            const playRequest = audio.play();
            if (playRequest && typeof playRequest.then === "function") {
              playRequest.then(markStarted, tryNext);
            }
          } catch (error) {
            console.error(`No se pudo reproducir el número ${partValue}.`, error);
            tryNext();
          }
        };
        tryPartCandidate();
      };

      playPart();
    };

    const directPath = `audio/numbers/${safeValue}.wav`;
    const directCandidates = getAudioCandidates(directPath);
    let directCandidateIndex = 0;
    let directAudio = null;
    let directLastError = null;

    const directFallback = (error) => {
      if (directFallbackUsed || thisPlayback !== playbackId) {
        return;
      }
      if (isAudioPlaybackPolicyError(error)) {
        pendingAudioGestureRetry = () => {
          if (thisPlayback !== playbackId) {
            return;
          }
          try {
            const retryRequest = directAudio && directAudio.play();
            if (retryRequest && typeof retryRequest.then === "function") {
              retryRequest.then(markStarted, directFallback);
            }
          } catch (retryError) {
            directFallback(retryError);
          }
        };
        return;
      }
      directFallbackUsed = true;
      if (activeAudio === directAudio) {
        activeAudio = null;
      }
      const parts = numberAudioPartValues(safeValue);
      if (parts.length > 1) {
        chainParts(parts);
        return;
      }
      speechFallback(numberAudioLabel(safeValue));
    };

    const tryDirectCandidate = () => {
      if (thisPlayback !== playbackId) {
        return;
      }
      if (directCandidateIndex >= directCandidates.length) {
        directFallback(directLastError);
        return;
      }
      const candidate = directCandidates[directCandidateIndex];
      directCandidateIndex += 1;
      directAudio = new Audio(candidate);
      activeAudio = directAudio;
      const audio = directAudio;
      const tryNext = (error) => {
        directLastError = error || null;
        if (activeAudio === audio) {
          activeAudio = null;
        }
        if (isAudioPlaybackPolicyError(error)) {
          directFallback(error);
          return;
        }
        tryDirectCandidate();
      };
      audio.addEventListener("error", () => {
        tryNext(audio.error || new Error("Media could not be loaded"));
      }, { once: true });
      audio.addEventListener("playing", markStarted, { once: true });
      audio.addEventListener("ended", () => {
        if (activeAudio === audio) {
          activeAudio = null;
        }
        complete(true);
      }, { once: true });
      try {
        const playRequest = audio.play();
        if (playRequest && typeof playRequest.then === "function") {
          playRequest.then(markStarted, tryNext);
        }
      } catch (error) {
        console.error(`No se pudo reproducir el número ${safeValue}.`, error);
        tryNext(error);
      }
    };
    tryDirectCandidate();
  }

  // Si no se solicita fallback, el juego informa que falta la grabación en vez de hablarla.
  function playWord(item, onComplete, onStarted, options = {}) {
    stopPlayback();
    const thisPlayback = playbackId;
    const audioPath = typeof item.audio === "string" && item.audio
      ? item.audio
      : typeof item.id === "string" && item.id
        ? `audio/${item.id}.wav`
        : "";
    if (!audioPath) {
      if (onComplete) {
        onComplete(false);
      }
      return;
    }
    let fallbackUsed = false;
    let completed = false;
    let started = false;
    const candidates = getAudioCandidates(audioPath);
    let candidateIndex = 0;
    let candidateAudio = null;
    const markStarted = () => {
      if (started || thisPlayback !== playbackId) {
        return;
      }
      started = true;
      if (onStarted) {
        onStarted();
      }
    };
    const complete = (played) => {
      if (completed || thisPlayback !== playbackId) {
        return;
      }
      completed = true;
      if (played) {
        markStarted();
      }
      if (onComplete) {
        onComplete(played);
      }
    };

    const useSpeechFallback = () => {
      if (fallbackUsed || thisPlayback !== playbackId) {
        return;
      }

      fallbackUsed = true;
      activeAudio = null;
      if (options.allowSpeechFallback === false) {
        complete(false);
        return;
      }
      speakWord(item.texto, complete, markStarted);
    };

    const tryNextCandidate = () => {
      if (thisPlayback !== playbackId) {
        return;
      }
      if (candidateIndex >= candidates.length) {
        useSpeechFallback();
        return;
      }
      const candidate = candidates[candidateIndex];
      candidateIndex += 1;
      candidateAudio = new Audio(candidate);
      activeAudio = candidateAudio;
      const audio = candidateAudio;
      const tryNext = () => {
        if (activeAudio === audio) {
          activeAudio = null;
        }
        tryNextCandidate();
      };
      audio.addEventListener("error", tryNext, { once: true });
      audio.addEventListener("playing", markStarted, { once: true });
      audio.addEventListener("ended", () => {
        if (activeAudio === audio) {
          activeAudio = null;
        }
        complete(true);
      }, { once: true });
      try {
        const playRequest = audio.play();
        if (playRequest && typeof playRequest.then === "function") {
          playRequest.then(markStarted, tryNext);
        }
      } catch (error) {
        console.error(`No se pudo reproducir el audio de ${item.texto}.`, error);
        tryNext();
      }
    };
    tryNextCandidate();
  }

  function playLetter(letter, onComplete, onStarted, options = {}) {
    const normalizedLetter = String(letter).trim().toUpperCase();
    if (!/^[A-Z]$/.test(normalizedLetter)) {
      stopPlayback();
      if (onComplete) {
        onComplete(false);
      }
      return;
    }
    const dataLetter = WORDS.alphabet.find((item) => item.texto === normalizedLetter);
    const audioMap = window.EnglishTimeRewards.readSettings().asteroid.audioMap;
    const audio = typeof audioMap[`letter${normalizedLetter}`] === "string"
      ? audioMap[`letter${normalizedLetter}`]
      : dataLetter && typeof dataLetter.audio === "string"
        ? dataLetter.audio
        : `audio/letters/${normalizedLetter.toLowerCase()}.wav`;
    if (audio) {
      playWord({ texto: normalizedLetter, audio }, onComplete, onStarted, options);
      return;
    }

    if (options.allowSpeechFallback === false) {
      stopPlayback();
      if (onComplete) {
        onComplete(false);
      }
      return;
    }
    playSpeech(letter, onComplete, onStarted);
  }

  function makeWordCard(item, index, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `word-card ${className}`;
    if (className === "day-card" && item.weekend) {
      button.classList.add("weekend-day");
    }
    if (item.season) {
      button.classList.add(`season-${item.season}`);
    }
    button.dataset.index = String(index);

    const art = document.createElement("span");
    art.className = "card-art image-placeholder";
    art.setAttribute("aria-hidden", "true");
    if (className === "alphabet-card") {
      art.classList.add("alphabet-card-letter");
      art.textContent = item.texto;
    } else if (className === "number-card") {
      art.classList.add("number-card-number");
      art.textContent = String(item.value);
    } else {
      art.textContent = "✦";
      setImage(art, item.imagen);
    }

    const label = document.createElement("span");
    label.className = "card-label";
    label.textContent = className === "alphabet-card"
      ? `${item.texto} · ${item.example}`
      : item.texto;
    button.append(art, label);

    if (className === "greeting-card" && item.cue) {
      const cue = createGreetingCue(item.cue);
      if (cue) {
        button.append(cue);
      }
    }

    if (className === "day-card") {
      const position = document.createElement("span");
      position.className = "card-position";
      position.textContent = String(item.position || index + 1);
      position.setAttribute("aria-label", translate("Day {day} of 7", {
        day: item.position || index + 1
      }));
      const kind = document.createElement("span");
      kind.className = `day-kind${item.weekend ? " is-weekend" : ""}`;
      kind.append(createDayIcon(Boolean(item.weekend)));
      const kindLabel = document.createElement("span");
      kindLabel.textContent = item.weekend ? "Weekend" : "School";
      kind.append(kindLabel);
      button.append(position, kind);
    }

    if (className === "month-card") {
      const season = seasons[item.season];
      const meta = document.createElement("span");
      meta.className = `month-card-meta season-${item.season}`;
      const position = document.createElement("span");
      position.className = "month-position";
      position.textContent = String(item.position || index + 1).padStart(2, "0");
      position.setAttribute("aria-label", translate("Month {position} of 12", {
        position: item.position || index + 1
      }));
      const icon = document.createElement("span");
      icon.className = "month-season-icon";
      icon.textContent = season.icon;
      icon.setAttribute("aria-label", translate(season.en));
      meta.append(position, icon);
      button.append(meta);
    }
    button.addEventListener("click", () => openDetail(index, button));
    return button;
  }

  function renderWords(section) {
    wordList.replaceChildren();

    if (section === "numbers") {
      wordList.className = "word-list numbers-list";
      const cards = document.createElement("div");
      cards.className = "number-card-grid";
      currentItems.forEach((item, index) => {
        cards.append(makeWordCard(item, index, "number-card"));
      });
      wordList.append(cards);
      return;
    }

    if (section === "alphabet") {
      wordList.className = "word-list alphabet-list";
      const cards = document.createElement("div");
      cards.className = "alphabet-card-grid";
      currentItems.forEach((item, index) => {
        cards.append(makeWordCard(item, index, "alphabet-card"));
      });
      wordList.append(cards);
      return;
    }

    if (section === "greetings") {
      wordList.className = "word-list greetings-list";
      const cards = document.createElement("div");
      cards.className = "greeting-card-grid";
      currentItems.forEach((item, index) => {
        cards.append(makeWordCard(item, index, "greeting-card"));
      });
      wordList.append(cards);
      return;
    }

    if (section === "days") {
      wordList.className = "word-list days-list";
      currentItems.forEach((item, index) => {
        wordList.append(makeWordCard(item, index, "day-card"));
      });
      return;
    }

    wordList.className = "word-list month-list";
    currentItems.forEach((item, index) => {
      wordList.append(makeWordCard(item, index, "month-card"));
    });
  }

  function renderSectionGuide(section) {
    sectionGuide.replaceChildren();
    sectionGuide.className = `section-guide ${section}-guide`;
    if (section === "numbers") {
      sectionGuide.setAttribute("aria-hidden", "false");
      const guide = document.createElement("div");
      guide.className = "numbers-reference-guide";
      guide.setAttribute("aria-label", translate("Number practice levels"));
      const tabs = document.createElement("div");
      tabs.className = "number-practice-stage-tabs";
      tabs.setAttribute("role", "group");
      numberPracticeStages.forEach((stage, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "number-practice-stage-button";
        button.classList.toggle("is-active", index === numberPracticeStageIndex);
        button.setAttribute("aria-pressed", index === numberPracticeStageIndex ? "true" : "false");
        button.disabled = index > 0 && !isNumberPracticeStageUnlocked(index);
        button.textContent = translate(stage.label);
        button.addEventListener("click", () => setNumberPracticeStage(index));
        tabs.append(button);
      });
      guide.append(tabs);
      const keypadUnlocked = isNumberPracticeLevelCompleted(2);
      const keypadAchievement = document.createElement("button");
      keypadAchievement.type = "button";
      keypadAchievement.className = "number-keypad-achievement";
      keypadAchievement.classList.toggle("is-unlocked", keypadUnlocked);
      keypadAchievement.disabled = !keypadUnlocked;
      keypadAchievement.setAttribute("aria-label", keypadUnlocked
        ? translate("Marcador numérico")
        : translate("Completa el Nivel 2 para desbloquear el Marcador numérico"));
      const icon = document.createElement("span");
      icon.className = "number-keypad-achievement-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "🔢";
      const label = document.createElement("span");
      label.textContent = translate("Marcador numérico");
      keypadAchievement.append(icon, label);
      keypadAchievement.addEventListener("click", openNumberKeypad);
      guide.append(keypadAchievement);
      sectionGuide.append(guide);
    } else if (section === "greetings") {
      sectionGuide.setAttribute("aria-hidden", "true");
      sectionGuide.append(createTimeArc(""));
    } else if (section === "days") {
      sectionGuide.setAttribute("aria-hidden", "true");
      sectionGuide.append(createWeekGuide(null, true));
    } else if (section === "months") {
      sectionGuide.setAttribute("aria-hidden", "true");
      sectionGuide.append(createMonthGuide(null, true));
    } else if (section === "alphabet") {
      sectionGuide.setAttribute("aria-hidden", "true");
      const guide = document.createElement("div");
      guide.className = "alphabet-reference-guide";
      guide.setAttribute("aria-label", translate("Alphabet A to Z"));
      currentItems.forEach((item) => {
        const letter = document.createElement("span");
        letter.textContent = item.texto;
        guide.append(letter);
      });
      sectionGuide.append(guide);
    }
  }

  function enterAsteroidCleanView() {
    document.body.classList.add("is-asteroid-fullscreen");
    if (!isNativeFullscreenRestrictedDevice()
      && !document.fullscreenElement
      && document.documentElement.requestFullscreen
      && document.fullscreenEnabled !== false) {
      const fullscreenRequest = document.documentElement.requestFullscreen();
      if (fullscreenRequest && typeof fullscreenRequest.catch === "function") {
        fullscreenRequest.catch((error) => {
          console.warn("No se pudo activar la vista completa de Asteroid.", error);
        });
      }
    }
  }

  function isNativeFullscreenRestrictedDevice() {
    const narrowViewport = window.matchMedia
      && window.matchMedia("(max-width: 650px)").matches;
    const coarsePointer = window.matchMedia
      && window.matchMedia("(pointer: coarse)").matches;
    const touchCapable = typeof navigator.maxTouchPoints === "number"
      && navigator.maxTouchPoints > 0;
    return Boolean(narrowViewport || coarsePointer || touchCapable);
  }

  function leaveAsteroidCleanView() {
    document.body.classList.remove("is-asteroid-fullscreen");
    if (document.fullscreenElement
      && document.exitFullscreen
      && typeof document.exitFullscreen === "function") {
      const exitRequest = document.exitFullscreen();
      if (exitRequest && typeof exitRequest.catch === "function") {
        exitRequest.catch((error) => {
          console.warn("No se pudo salir de la vista completa de Asteroid.", error);
        });
      }
    }
  }

  function getNumberPracticeStageItems(stageIndex) {
    const stage = numberPracticeStages[stageIndex];
    if (!stage) {
      return [];
    }
    return stage.values
      .map((value) => WORDS.numbers.find((item) => item.value === value))
      .filter(Boolean);
  }

  function getNumberPracticeItemIds() {
    return [...new Set(numberPracticeStages.flatMap((stage) => (
      stage.values
        .map((value) => WORDS.numbers.find((item) => item.value === value))
        .filter(Boolean)
        .map((item) => item.id)
    )))];
  }

  function getNumberPracticeStageItemIds(stageIndex) {
    return getNumberPracticeStageItems(stageIndex).map((item) => item.id);
  }

  function loadNumberPracticeLevels() {
    try {
      const stored = JSON.parse(window.localStorage.getItem(numberLevelsStorageKey) || "{}");
      return {
        level1: stored.level1 === true,
        level2: stored.level2 === true
      };
    } catch (error) {
      console.error("No se pudo leer el progreso de niveles de Numbers.", error);
      return { level1: false, level2: false };
    }
  }

  function saveNumberPracticeLevels(levels) {
    try {
      window.localStorage.setItem(numberLevelsStorageKey, JSON.stringify({
        level1: levels.level1 === true,
        level2: levels.level2 === true
      }));
      return true;
    } catch (error) {
      console.error("No se pudo guardar el progreso de niveles de Numbers.", error);
      return false;
    }
  }

  function isNumberPracticeLevelCompleted(level) {
    const levels = loadNumberPracticeLevels();
    return level === 1 ? levels.level1 : level === 2 ? levels.level2 : false;
  }

  function completeNumberPracticeLevel(level) {
    const levels = loadNumberPracticeLevels();
    const alreadyCompleted = level === 1
      ? levels.level1
      : level === 2
        ? levels.level2
        : true;
    if (alreadyCompleted) {
      return false;
    }
    if (level === 1) {
      levels.level1 = true;
    } else if (level === 2) {
      levels.level2 = true;
    } else {
      return false;
    }
    return saveNumberPracticeLevels(levels);
  }

  function resetNumberPracticeLevels() {
    saveNumberPracticeLevels({ level1: false, level2: false });
  }

  function isNumberPracticeStageUnlocked(stageIndex) {
    if (stageIndex <= 0) {
      return true;
    }
    return isNumberPracticeLevelCompleted(1);
  }

  function isNumberPracticeStageCompleted(stageIndex) {
    if (stageIndex === 0) {
      return isNumberPracticeLevelCompleted(1);
    }
    if (stageIndex === 1) {
      return isNumberPracticeLevelCompleted(2);
    }
    return false;
  }

  function setNumberPracticeStage(stageIndex) {
    if (!isNumberPracticeStageUnlocked(stageIndex)) {
      return;
    }
    if (numberStageTransitionTimer) {
      window.clearTimeout(numberStageTransitionTimer);
      numberStageTransitionTimer = null;
    }
    numberPracticeStageIndex = stageIndex;
    document.getElementById("section-page").classList.add("is-numbers-section");
    guidedPracticeIndex = 0;
    guidedPracticeActive = !isNumberPracticeStageCompleted(stageIndex);
    practiceAudioReady = false;
    currentIndex = 0;
    currentItems = getNumberPracticeStageItems(stageIndex);
    renderSectionGuide("numbers");
    renderWords("numbers");
    updateGuidedPractice();
    updatePracticeStatus("numbers");
    if (stageIndex === 1 && !numberLevelTwoIntroShown) {
      numberLevelTwoIntroShown = true;
      showNumberLevelTwoIntroTransition();
    }
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(() => {
        const firstCard = wordList.querySelector(`.word-card[data-index="0"]`);
        if (firstCard) {
          firstCard.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
          firstCard.focus({ preventScroll: true });
        }
      });
    }
  }

  function openSection(section, preferredNumberStageIndex = null) {
    cancelTopicCompletionSequence();
    leaveAsteroidCleanView();
    if (numberStageTransitionTimer) {
      window.clearTimeout(numberStageTransitionTimer);
      numberStageTransitionTimer = null;
    }
    numberKeypadActive = false;
    if (!window.EnglishTimeRewards.isParentSectionEnabled(section)
      || !window.EnglishTimeRewards.isParentActivityEnabled(`practice:${section}`)) {
      notifyBlocked([document.querySelector(`.topic-button[data-section="${section}"]`)]);
      setLocalizedText(homePracticeStatus, "Mantén al menos un tema activo.");
      homePracticeStatus.hidden = false;
      return;
    }
    stopPlayback();
    window.BackpackBallGame.stop();
    window.ClockScannerGame.stop();
    window.SeasonsElevatorGame.stop();
    window.MissingDataGame.stop();
    window.AlphabetGames.stop();
    homePracticeStatus.hidden = true;
    mistakesCounter.hidden = true;
    practiceAudioReady = false;
    currentSection = section;
    document.getElementById("section-page").classList.toggle("is-numbers-section", section === "numbers");
    selectedTopic = section;
    guidedPracticeIndex = 0;
    numberPracticeStageIndex = section === "numbers"
      && preferredNumberStageIndex === 1
      && isNumberPracticeStageUnlocked(1)
      ? 1
      : 0;
    guidedPracticeActive = section === "numbers"
      ? !isNumberPracticeStageCompleted(numberPracticeStageIndex)
      : !window.EnglishTimeRewards.isPracticeCompleted(section);
    numberLevelTwoIntroShown = numberPracticeStageIndex !== 1;
    currentItems = section === "numbers"
      ? getNumberPracticeStageItems(numberPracticeStageIndex)
      : WORDS[section];
    sectionTitle.textContent = sectionDisplayTitle(section);
    updatePracticeStatus(section);
    renderSectionGuide(section);
    renderWords(section);
    updateGuidedPractice();
    pauseAsteroidFuelAnimation();
    if (section === "numbers" && numberPracticeStageIndex === 1) {
      numberLevelTwoIntroShown = true;
      showNumberLevelTwoIntroTransition();
    }
    homePage.hidden = true;
    parentSettingsTrigger.hidden = true;
    backpackGamePage.hidden = true;
    clockScannerPage.hidden = true;
    seasonsElevatorPage.hidden = true;
    detectivePage.hidden = true;
    alphabetGamePage.hidden = true;
    sectionPage.hidden = false;
    syncDashboardMusic();
    backButton.hidden = false;
    backButton.disabled = false;
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(() => {
        const firstCard = wordList.querySelector(`.word-card[data-index="${guidedPracticeIndex}"]`);
        if (firstCard) {
          firstCard.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
          firstCard.focus({ preventScroll: true });
        }
      });
    }
    backButton.focus();
  }

  function openHome(options = {}) {
    const preserveTopicCompletionSequence = options
      && options.preserveTopicCompletionSequence === true;
    if (numberStageTransitionTimer) {
      window.clearTimeout(numberStageTransitionTimer);
      numberStageTransitionTimer = null;
    }
    if (numberDifficultyRedirectTimer) {
      window.clearTimeout(numberDifficultyRedirectTimer);
      numberDifficultyRedirectTimer = null;
    }
    if (numberKeypadListenTimer) {
      window.clearTimeout(numberKeypadListenTimer);
      numberKeypadListenTimer = null;
    }
    if (numberKeypadHistoryTimer) {
      window.clearTimeout(numberKeypadHistoryTimer);
      numberKeypadHistoryTimer = null;
    }
    numberKeypadActive = false;
    if (!preserveTopicCompletionSequence) {
      cancelTopicCompletionSequence();
    }
    leaveAsteroidCleanView();
    if (asteroidGameApi && (activeAsteroidChallenge || !asteroidGamePage.hidden)) {
      activeAsteroidChallenge = null;
      asteroidChallengeOverlay.hidden = true;
      window.AsteroidGame.destroy();
      asteroidGameApi = null;
    }
    stopPlayback();
    window.BackpackBallGame.stop();
    window.ClockScannerGame.stop();
    window.SeasonsElevatorGame.stop();
    window.MissingDataGame.stop();
    window.AlphabetGames.stop();
    gameModeOverlay.hidden = true;
    pendingGame = null;
    detailOverlay.hidden = true;
    sectionPage.hidden = true;
    practiceStatus.hidden = true;
    mistakesCounter.hidden = true;
    backpackGamePage.hidden = true;
    clockScannerPage.hidden = true;
    seasonsElevatorPage.hidden = true;
    detectivePage.hidden = true;
    alphabetGamePage.hidden = true;
    asteroidGamePage.hidden = true;
    asteroidChallengeOverlay.hidden = true;
    asteroidResult.hidden = true;
    homePage.hidden = false;
    scheduleDashboardIntroCollapse();
    backButton.hidden = true;
    backButton.disabled = false;
    currentSection = "";
    currentItems = [];
    guidedPracticeActive = false;
    sectionGuide.replaceChildren();
    updateGameProgression();
    if (topicCompletionSequenceActive && preserveTopicCompletionSequence) {
      pauseDashboardMusic();
    } else {
      syncDashboardMusic(true);
    }
    const activePracticeButton = document.querySelector(`.topic-button[data-section="${selectedTopic}"]`);
    (activePracticeButton && !activePracticeButton.disabled
      ? activePracticeButton
      : parentSettingsTrigger).focus();
  }

  function updateGuidedPractice() {
    wordList.querySelectorAll(".word-card").forEach((card) => {
      card.classList.remove("is-guided-step");
      const existingBadge = card.querySelector(".guided-card-badge");
      if (existingBadge) {
        existingBadge.remove();
      }
    });
    if (!guidedPracticeActive || !currentItems.length) {
      return;
    }
    wordList.querySelectorAll(".word-card").forEach((card, index) => {
      const isGuidedStep = index === guidedPracticeIndex;
      card.classList.toggle("is-guided-step", isGuidedStep);
      const existingBadge = card.querySelector(".guided-card-badge");
      if (existingBadge) {
        existingBadge.remove();
      }
      if (isGuidedStep) {
        const badge = document.createElement("span");
        badge.className = "guided-card-badge";
        badge.setAttribute("aria-hidden", "true");
        badge.textContent = translate("TOCA AQUÍ");
        card.append(badge);
        if (window.requestAnimationFrame) {
          window.requestAnimationFrame(() => {
            card.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
          });
        }
      }
    });
    if (currentSection === "numbers") {
      practiceStatus.hidden = true;
      practiceStatus.classList.remove("is-unlocked");
      return;
    }
    const stepText = translate("Guided step {current} of {total}: tap the highlighted card.", {
      current: guidedPracticeIndex + 1,
      total: currentItems.length
    });
    practiceStatus.textContent = currentSection === "numbers"
      ? `${translate(numberPracticeStages[numberPracticeStageIndex].label)} · ${stepText}`
      : stepText;
    practiceStatus.hidden = false;
  }

  function updatePracticeStatus(section, completed = false) {
    if (section === "numbers") {
      practiceStatus.hidden = true;
      practiceStatus.classList.remove("is-unlocked");
      return;
    }
    practiceStatus.classList.toggle("is-unlocked", completed);
    if (completed) {
      if (section === "numbers") {
        setLocalizedText(
          practiceStatus,
          numberPracticeStageIndex === 0
            ? "Level 1 complete! The base game is unlocked."
            : "Level 2 complete! The number keypad is ready.",
          {}
        );
      } else {
        const total = WORDS[section].length;
        setLocalizedText(
          practiceStatus,
          section === "alphabet"
            ? "Alphabet complete! You explored and heard all {total} letters. Both games are unlocked."
            : "Practice complete: {total}/{total} {section} items heard. Your games are unlocked.",
          { total, section: sectionTitles[section] }
        );
      }
      practiceStatus.hidden = false;
      return;
    }
    if (!window.EnglishTimeRewards.hasPracticeRequirement(section)) {
      practiceStatus.hidden = true;
      return;
    }
    const itemIds = section === "numbers"
      ? getNumberPracticeStageItemIds(numberPracticeStageIndex)
      : WORDS[section].map((item) => item.id);
    const total = itemIds.length;
    const reviewed = window.EnglishTimeRewards.getPracticeProgress(section, itemIds);
    if (section === "numbers") {
      setLocalizedText(
        practiceStatus,
        "Numbers practice: listen to {reviewed}/{total} numbers.",
        { reviewed, total }
      );
    } else {
      setLocalizedText(
        practiceStatus,
        section === "alphabet"
          ? "Explore and listen to all 26 letters to unlock the games ({reviewed}/{total})."
          : "Practice required: listen to every word to unlock the game ({reviewed}/{total}).",
        { reviewed, total }
      );
    }
    practiceStatus.hidden = false;
  }

  function playPracticeItem(item) {
    const section = currentSection;
    const itemIds = section === "numbers"
      ? getNumberPracticeStageItemIds(numberPracticeStageIndex)
      : currentItems.map((practiceItem) => practiceItem.id);
    let recorded = false;
    const recordPracticeItem = () => {
      if (recorded
        || currentSection !== section
        || !window.EnglishTimeRewards.hasPracticeRequirement(section)) {
        return;
      }
      recorded = true;
      const completed = window.EnglishTimeRewards.recordPractice(section, item.id, itemIds);
      updatePracticeStatus(section, completed);
    };
    practiceAudioReady = false;
    updatePracticeNavigation();
    const onComplete = (played) => {
      if (currentSection !== section) {
        return;
      }
      practiceAudioReady = true;
      updatePracticeNavigation();
      if (!played) {
        setLocalizedText(practiceStatus, "The audio could not be played. Try listening again.");
        return;
      }
      recordPracticeItem();
    };
    if (section === "alphabet") {
      playLetter(item.texto, onComplete, recordPracticeItem, { allowSpeechFallback: false });
    } else if (section === "numbers") {
      playNumber(item.value, onComplete, recordPracticeItem, { allowSpeechFallback: false });
    } else {
      playWord(item, onComplete, recordPracticeItem, { allowSpeechFallback: false });
    }
  }

  function requestGame(game) {
    cancelTopicCompletionSequence();
    const blockInfo = getGameBlockInfo(game);
    if (!blockInfo.available) {
      notifyBlocked(blockInfo.pendingSteps.length ? blockInfo.pendingSteps : [game.button], {
        nextGame: getNextUnlockableGame(game)
      });
      if (blockInfo.reason === "parent") {
      setLocalizedText(homePracticeStatus, "Mantén al menos un tema activo.");
      homePracticeStatus.hidden = false;
      return;
      }
      setLocalizedText(
        homePracticeStatus,
        blockInfo.needsPractice
          ? "Complete Practice: {practiceTitle} to unlock {title}."
          : "Complete the previous game in this path to unlock {title}.",
        {
          practiceTitle: blockInfo.prerequisite ? blockInfo.prerequisite.practiceTitle : game.practiceTitle,
          title: game.title
        }
      );
      homePracticeStatus.hidden = false;
      return;
    }
    homePracticeStatus.hidden = true;
    pendingGame = game;
    showGameMode(game);
  }

  function showGameMode(game) {
    gameModeTitle.textContent = game.title;
    gameModeGuide.replaceChildren();
    gameModeGuide.hidden = !game.guide;
    if (game.guide) {
      const demo = document.createElement("div");
      demo.className = "game-mode-guide-demo";
      game.guide.icons.forEach((icon, index) => {
        const step = document.createElement("span");
        step.className = `game-mode-guide-step${icon === "→" ? " is-arrow" : ""}`;
        step.style.setProperty("--guide-index", index);
        step.textContent = icon;
        demo.append(step);
      });
      const help = document.createElement("p");
      help.className = "game-mode-guide-help";
      help.textContent = translate(game.guide.help);
      gameModeGuide.append(demo, help);
    }
    const easyMinutes = window.EnglishTimeRewards.getRewardMinutes(game.id, "normal");
    const normalMinutes = window.EnglishTimeRewards.getRewardMinutes(game.id, "random");
    const hardMinutes = window.EnglishTimeRewards.getRewardMinutes(game.id, "hard");
    easyModeRewardValue.textContent = `+${easyMinutes} min`;
    normalModeRewardValue.textContent = `+${normalMinutes} min`;
    hardModeRewardValue.textContent = `+${hardMinutes} min`;
    if (game.practiceSection === "numbers") {
      easyModeDetail.textContent = translate("1–20");
      normalModeDetail.textContent = translate("Decenas y centenas");
    } else {
      easyModeDetail.textContent = translate("Con pistas");
      normalModeDetail.textContent = translate("Orden variado");
    }
    const hideReferenceNumbers = game.id === games.daysDetective.id
      || game.id === games.monthsDetective.id
      || game.practiceSection === "numbers";
    hardGameModeButton.hidden = game.challengeMode !== "hard";
    if (game.practiceSection === "numbers") {
      hardModeDetail.textContent = translate("Hasta 1000");
    } else {
      hardModeDetail.textContent = `${hideReferenceNumbers
        ? translate("Números ocultos")
        : translate("Sin pista")}`;
    }
    const numberLevelTwoLocked = game.practiceSection === "numbers"
      && !isNumberPracticeLevelCompleted(2);
    const numberSecondGameLocked = numberLevelTwoLocked
      && game.id === games.numbersMatch.id;
    randomGameModeButton.classList.toggle("is-number-level-lock", numberLevelTwoLocked);
    hardGameModeButton.classList.toggle("is-number-level-lock", numberLevelTwoLocked);
    normalGameModeButton.classList.toggle("is-number-level-lock", numberSecondGameLocked);
    gameModeOverlay.hidden = false;
    normalGameModeButton.focus();
  }

  function shakePrerequisites(elements) {
    [...new Set(elements.filter(Boolean))].forEach((element) => {
      element.classList.remove("is-missing-prerequisite");
      void element.offsetWidth;
      element.classList.add("is-missing-prerequisite");
      element.addEventListener("animationend", (event) => {
        if (event.target === element && event.animationName === "missing-prerequisite-shake") {
          element.classList.remove("is-missing-prerequisite");
        }
      }, { once: true });
    });
  }

  function notifyBlocked(elements, options = {}) {
    const visualTargets = options.nextGame && options.nextGame.button
      ? [...elements, options.nextGame.button]
      : elements;
    shakePrerequisites(visualTargets);
    if (typeof navigator.vibrate === "function") {
      navigator.vibrate(options.vibrate || [70, 40, 70]);
    }
    window.EnglishTimeRewards.playBlockedFeedback();
  }

  function setButtonCue(button, className, label) {
    button.classList.remove("is-practice-required", "is-game-unlocked", "is-game-completed");
    button.classList.add(className);
    let cue = button.querySelector(".game-state-cue");
    if (!cue) {
      cue = document.createElement("span");
      cue.className = "game-state-cue";
      cue.setAttribute("aria-hidden", "true");
      button.append(cue);
    }
    cue.textContent = label;
  }

  function setGameLockOverlay(button) {
    button.querySelectorAll(".dashboard-unlock-overlay").forEach((overlay) => overlay.remove());
    button.classList.remove("is-dashboard-unlocking", "is-asteroid-unlocking");
    if (button === asteroidGameButton) {
      asteroidGroup.classList.remove("is-unlocking");
    }
    button.disabled = false;
    let overlay = button.querySelector(".game-lock-overlay:not(.dashboard-unlock-overlay)");
    if (overlay) {
      return;
    }
    overlay = document.createElement("span");
    overlay.className = "game-lock-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = '<span class="lock-padlock">🔒</span>';
    button.append(overlay);
  }

  function removeGameLockOverlay(button) {
    const overlay = button.querySelector(".game-lock-overlay:not(.dashboard-unlock-overlay)");
    if (!overlay) {
      return;
    }
    overlay.classList.add("is-unlocking");
    const removeOverlay = () => overlay.remove();
    overlay.addEventListener("animationend", removeOverlay, { once: true });
    window.setTimeout(removeOverlay, dashboardUnlockDurationMs + 200);
  }

  function isGameCompleted(game) {
    return window.EnglishTimeRewards.isGameCompleted(game.id);
  }

  function getGameChain(game) {
    return gameChains.find((items) => items.includes(game)) || null;
  }

  function getGameBlockInfo(game) {
    const rewards = window.EnglishTimeRewards;
    if (!rewards.isParentActivityEnabled(game.id)
      || !rewards.isParentSectionEnabled(game.practiceSection)) {
      return {
        available: false,
        reason: "parent",
        prerequisite: null,
        needsPractice: false,
        pendingSteps: [game.button]
      };
    }
    if (isGameCompleted(game)) {
      return {
        available: true,
        reason: "completed",
        prerequisite: null,
        needsPractice: false,
        pendingSteps: []
      };
    }

    const chain = getGameChain(game);
    if (!chain) {
      return {
        available: false,
        reason: "missing-chain",
        prerequisite: game,
        needsPractice: false,
        pendingSteps: [game.button]
      };
    }

    const requestedIndex = chain.indexOf(game);
    const previousIncomplete = chain
      .slice(0, requestedIndex)
      .find((item) => !isGameCompleted(item));
    if (previousIncomplete) {
      const needsPractice = rewards.hasGamePracticeRequirement(previousIncomplete.id);
      const pendingSteps = chain
        .slice(0, requestedIndex)
        .filter((item) => !isGameCompleted(item))
        .flatMap((item) => [
          rewards.hasGamePracticeRequirement(item.id)
            ? document.querySelector(`.topic-button[data-section="${item.practiceSection}"]`)
            : null,
          item.button
        ])
        .filter(Boolean);
      return {
        available: false,
        reason: "previous-game",
        prerequisite: previousIncomplete,
        needsPractice,
        pendingSteps: [...new Set(pendingSteps)]
      };
    }

    if (game.practiceSection === "numbers") {
      const numberIndex = chain.indexOf(game);
      if (numberIndex === 0 && !isNumberPracticeLevelCompleted(1)) {
        return {
          available: false,
          reason: "numbers-level-1",
          prerequisite: game,
          needsPractice: true,
          pendingSteps: [
            document.querySelector('.topic-button[data-section="numbers"]'),
            game.button
          ].filter(Boolean)
        };
      }
      if (numberIndex > 0) {
        const previousNumberGame = chain[numberIndex - 1];
        const level1Complete = isNumberPracticeLevelCompleted(1);
        const easyBaseCompleted = window.EnglishTimeRewards.isGameCompletedInMode(
          previousNumberGame.id,
          "normal"
        );
        if (!level1Complete || !easyBaseCompleted) {
          return {
            available: false,
            reason: "numbers-level-1",
            prerequisite: level1Complete ? previousNumberGame : game,
            needsPractice: !level1Complete,
            pendingSteps: [
              document.querySelector('.topic-button[data-section="numbers"]'),
              level1Complete ? previousNumberGame.button : game.button
            ].filter(Boolean)
          };
        }
      }
    }

    if (rewards.hasGamePracticeRequirement(game.id)) {
      return {
        available: false,
        reason: "practice",
        prerequisite: game,
        needsPractice: true,
        pendingSteps: [
          document.querySelector(`.topic-button[data-section="${game.practiceSection}"]`),
          game.button
        ].filter(Boolean)
      };
    }

    return {
      available: true,
      reason: "ready",
      prerequisite: null,
      needsPractice: false,
      pendingSteps: []
    };
  }

  function isGameAvailable(game) {
    return getGameBlockInfo(game).available;
  }

  function getNextUnlockableGame(game) {
    const chain = getGameChain(game);
    if (!chain) {
      return null;
    }
    return chain.find((item) => !isGameCompleted(item) && isGameAvailable(item)) || null;
  }

  function addRewardBadge(game) {
    if (!game.button.querySelector(".game-reward-badge")) {
      const badge = document.createElement("span");
      badge.className = "game-reward-badge";
      game.button.append(badge);
    }
    const settings = window.EnglishTimeRewards.readSettings();
    const minutes = Number.isInteger(settings.gameMinutes[game.id])
      ? settings.gameMinutes[game.id]
      : settings.defaultMinutes;
    game.button.querySelector(".game-reward-badge").textContent = `🏆 +${minutes} min`;
  }

  function syncCatalogGameChain(chain, rewards) {
    const nextGame = chain.find((game) => !isGameCompleted(game));
    if (!nextGame) {
      return;
    }
    const nextIndex = chain.indexOf(nextGame);
    const previousGamesCompleted = chain
      .slice(0, nextIndex)
      .every((game) => isGameCompleted(game));
    if (!previousGamesCompleted) {
      return;
    }

    if (rewards.isPracticeCompleted(nextGame.practiceSection)) {
      if (rewards.hasGamePracticeRequirement(nextGame.id)
        && !rewards.isPracticeRetryRequired(nextGame.id)) {
        rewards.clearPracticeRequirement(nextGame.id);
      }
      return;
    }

    if (!rewards.hasGamePracticeRequirement(nextGame.id)
      && !rewards.isGamePracticeUnlocked(nextGame.id)
      && !rewards.isPracticeRetryRequired(nextGame.id)) {
      const saved = rewards.requirePractice(nextGame.id, nextGame.practiceSection);
      if (!saved) {
        setLocalizedText(homePracticeStatus, "No se pudo guardar el bloqueo de práctica para {title}.", {
          title: gameDisplayTitle(nextGame)
        });
        homePracticeStatus.hidden = false;
      }
    }
  }

  function syncNumberGameChain(chain, rewards) {
    const baseGame = chain[0];
    const nextGame = chain[1];
    const level1Complete = isNumberPracticeLevelCompleted(1);
    const level2Complete = isNumberPracticeLevelCompleted(2);

    if (baseGame && !isGameCompleted(baseGame) && !level1Complete) {
      if (!rewards.hasGamePracticeRequirement(baseGame.id)
        && !rewards.isGamePracticeUnlocked(baseGame.id)) {
        rewards.requirePractice(baseGame.id, baseGame.practiceSection);
      }
      if (nextGame && rewards.hasGamePracticeRequirement(nextGame.id)) {
        rewards.clearPracticeRequirement(nextGame.id);
      }
      return;
    }

    if (baseGame
      && level1Complete
      && rewards.hasGamePracticeRequirement(baseGame.id)
      && !rewards.isPracticeRetryRequired(baseGame.id)) {
      rewards.clearPracticeRequirement(baseGame.id);
    }

    if (nextGame
      && level1Complete
      && baseGame
      && window.EnglishTimeRewards.isGameCompletedInMode(baseGame.id, "normal")
      && rewards.hasGamePracticeRequirement(nextGame.id)
      && !rewards.isPracticeRetryRequired(nextGame.id)) {
      rewards.clearPracticeRequirement(nextGame.id);
    }

    if (nextGame
      && level2Complete
      && rewards.hasGamePracticeRequirement(nextGame.id)
      && !rewards.isPracticeRetryRequired(nextGame.id)) {
      rewards.clearPracticeRequirement(nextGame.id);
    }
  }

  function updateGameProgression() {
    const rewards = window.EnglishTimeRewards;
    gameChains.forEach((chain) => {
      const firstIncomplete = chain.find((game) => !isGameCompleted(game));
      const isNumberChain = chain.length
        && chain.every((game) => game.practiceSection === "numbers");
      if (isNumberChain) {
        syncNumberGameChain(chain, rewards);
      } else {
        syncCatalogGameChain(chain, rewards);
      }
      chain.forEach((game) => {
        const completed = isGameCompleted(game);
        const parentEnabled = rewards.isParentSectionEnabled(game.practiceSection)
          && rewards.isParentActivityEnabled(game.id);
        const locked = !completed && !isGameAvailable(game);
        const wasLocked = game.button.classList.contains("is-game-locked");
        game.button.classList.toggle("is-game-completed", completed);
        game.button.classList.toggle("is-game-locked", locked);
        game.button.classList.toggle("is-game-unlocked", !locked && !completed);
        if (wasLocked && !locked && !completed) {
          pendingUnlockedGameButtons.add(game.button);
          pendingDashboardUnlockSound = true;
        }
        if (completed) {
          game.button.setAttribute("aria-label", translate("{title}. Done!", {
            title: gameDisplayTitle(game)
          }));
          setButtonCue(game.button, "is-game-completed", `✓ ${translate("Done!")}`);
          removeGameLockOverlay(game.button);
        } else if (locked) {
          game.button.setAttribute(
            "aria-label",
            parentEnabled
              ? translate("{title}. {status}", {
                title: gameDisplayTitle(game),
                status: rewards.hasGamePracticeRequirement(game.id)
                  ? translate("Complete Practice: {practiceTitle} to unlock.", {
                    practiceTitle: translate(game.practiceTitle)
                  })
                  : translate("Complete the previous game to unlock.")
              })
              : translate("{title}. Disabled by Papá / Mamá", {
                title: gameDisplayTitle(game)
              })
          );
          const cue = game.button.querySelector(".game-state-cue");
          if (cue) {
            cue.remove();
          }
          setButtonCue(
            game.button,
            "is-game-locked",
            !parentEnabled
              ? translate("Disabled by Papá / Mamá")
              : rewards.hasGamePracticeRequirement(game.id)
                ? translate("Falta práctica")
                : translate("Falta el anterior")
          );
          setGameLockOverlay(game.button);
        } else {
          game.button.removeAttribute("aria-label");
          const cue = game.button.querySelector(".game-state-cue");
          if (cue) {
            cue.remove();
          }
          removeGameLockOverlay(game.button);
        }
        addRewardBadge(game);
      });

      const nextUnlockableGame = chain.find((game) => (
        !isGameCompleted(game) && isGameAvailable(game)
      ));
      if (nextUnlockableGame) {
        setButtonCue(
          nextUnlockableGame.button,
          "is-game-unlocked",
          `➜ ${gameDisplayTitle(nextUnlockableGame)}`
        );
      }

      const practiceButton = document.querySelector(`.topic-button[data-section="${chain[0].practiceSection}"]`);
      const practiceRequired = Boolean(firstIncomplete
        && rewards.hasGamePracticeRequirement(firstIncomplete.id));
      if (practiceButton) {
        if (practiceRequired) {
          setButtonCue(practiceButton, "is-practice-required", translate("⬅ Practice"));
        } else {
          practiceButton.classList.remove("is-practice-required");
          const cue = practiceButton.querySelector(".game-state-cue");
          if (cue) {
            cue.remove();
          }
        }
      }
    });
    updateAsteroidAccess();
    updatePracticeConnections();
    showDashboardUnlockCelebration();
  }

  function updatePracticeConnections() {
    practiceLinks.replaceChildren();
    const menuBounds = topicMenu.getBoundingClientRect();
    practiceLinks.setAttribute("viewBox", `0 0 ${menuBounds.width} ${menuBounds.height}`);
    if (!menuBounds.width || !menuBounds.height) {
      return;
    }
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    ["greetings", "days", "months", "alphabet", "numbers"].forEach((section) => {
      const marker = document.createElementNS("http://www.w3.org/2000/svg", "marker");
      marker.setAttribute("id", `practice-arrow-${section}`);
      marker.setAttribute("viewBox", "0 0 8 8");
      marker.setAttribute("refX", "7");
      marker.setAttribute("refY", "4");
      marker.setAttribute("markerWidth", "8");
      marker.setAttribute("markerHeight", "8");
      marker.setAttribute("orient", "auto");
      marker.setAttribute("markerUnits", "userSpaceOnUse");
      const arrow = document.createElementNS("http://www.w3.org/2000/svg", "path");
      arrow.setAttribute("d", "M 0 0 L 8 4 L 0 8 Z");
      arrow.setAttribute("class", `practice-link-arrow practice-link-arrow-${section}`);
      marker.append(arrow);
      defs.append(marker);
    });
    practiceLinks.append(defs);
    const drawLink = (source, target, section, completed) => {
      if (!source || !target) {
        return;
      }
      const sourceBounds = source.getBoundingClientRect();
      const targetBounds = target.getBoundingClientRect();
      if (!sourceBounds.width || !sourceBounds.height || !targetBounds.width || !targetBounds.height) {
        return;
      }
      const startX = sourceBounds.left + sourceBounds.width / 2 - menuBounds.left;
      const startY = sourceBounds.bottom - menuBounds.top;
      const endX = targetBounds.left + targetBounds.width / 2 - menuBounds.left;
      const endY = targetBounds.top - menuBounds.top;
      const bend = Math.max(12, (endY - startY) * 0.45);
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", `M ${startX} ${startY} C ${startX} ${startY + bend}, ${endX} ${endY - bend}, ${endX} ${endY}`);
      path.setAttribute("pathLength", "1");
      path.setAttribute("class", `practice-link practice-link-${section}`);
      path.classList.toggle("is-completed", completed);
      path.setAttribute("marker-end", `url(#practice-arrow-${section})`);
      practiceLinks.append(path);
    };
    gameChains.filter((chain) => chain[0].practiceSection === selectedTopic).forEach((chain) => {
      const practiceButton = document.querySelector(`.topic-button[data-section="${chain[0].practiceSection}"]`);
      drawLink(
        practiceButton,
        chain[0].button,
        chain[0].practiceSection,
        isGameAvailable(chain[0]) || isGameCompleted(chain[0])
      );
      chain.slice(1).forEach((game, index) => {
        drawLink(chain[index].button, game.button, game.practiceSection, isGameCompleted(chain[index]));
      });
    });
  }

  function getAsteroidTopicProgress() {
    const parentSettings = window.EnglishTimeRewards.readParentSettings();
    const requiredGameIds = new Set(
      window.EnglishTimeRewards.readSettings().asteroid.requiredGames
    );
    const enabledTopics = topicColumns
      .filter((column) => parentSettings.enabledSections.includes(column.dataset.topicColumn))
      .map((column) => {
        const section = column.dataset.topicColumn;
        const chain = (gameChains.find((items) => items[0].practiceSection === section) || [])
          .filter((game) => requiredGameIds.has(game.id));
        return {
          section,
          title: sectionDisplayTitle(section),
          games: chain,
          completed: chain.length > 0 && chain.every(isGameCompleted)
        };
      })
      .filter((topic) => topic.games.length > 0);
    const completedTopics = enabledTopics.filter((topic) => topic.completed);
    const incompleteTopics = enabledTopics.filter((topic) => !topic.completed);
    return {
      completedTopics,
      configuredTopicCount: topicColumns.length,
      enabledTopicCount: enabledTopics.length,
      enabledTopics,
      incompleteTopics
    };
  }

  function setAsteroidFuelLevel(percent) {
    const level = Math.max(0, Math.min(100, Math.round(percent)));
    asteroidFuelFill.style.transform = `scaleY(${level / 100})`;
    asteroidFuelPercent.textContent = `${level}%`;
    asteroidFuelTank.setAttribute("aria-valuenow", String(level));
    asteroidFuelTank.setAttribute("aria-valuetext", translate("Combustible al {level} por ciento", { level }));
  }

  function pauseAsteroidFuelAnimation() {
    if (!asteroidFuelAnimationRunning) {
      return;
    }
    asteroidFuelAnimationId += 1;
    if (asteroidFuelAnimationFrame) {
      window.cancelAnimationFrame(asteroidFuelAnimationFrame);
    }
    asteroidFuelAnimationFrame = 0;
    asteroidFuelAnimationRunning = false;
    asteroidFuelQueue.unshift(asteroidFuelAnimationTargetTopics);
    asteroidFuelAnimationTargetTopics = 0;
    asteroidFuelSystem.classList.remove("is-refueling", "is-final-refuel");
    asteroidFuelTank.setAttribute("aria-busy", "false");
    const requiredTopics = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    setAsteroidFuelLevel(asteroidFuelDisplayedTopics * 100 / requiredTopics);
  }

  function clearTopicCompletionTransitionClasses() {
    document.body.classList.remove("is-topic-completion-sequence");
    topicColumns.forEach((column) => {
      column.classList.remove("is-topic-departing", "is-topic-arriving");
    });
  }

  function scheduleTopicCompletionStep(callback, delay, sequenceId) {
    const timerId = window.setTimeout(() => {
      topicCompletionSequenceTimers.delete(timerId);
      if (!topicCompletionSequenceActive || sequenceId !== topicCompletionSequenceId) {
        return;
      }
      callback();
    }, delay);
    topicCompletionSequenceTimers.add(timerId);
    return timerId;
  }

  function cancelTopicCompletionSequence() {
    if (!topicCompletionSequenceActive) {
      return;
    }
    topicCompletionSequenceActive = false;
    topicCompletionSequenceId += 1;
    topicCompletionSequenceTimers.forEach((timerId) => window.clearTimeout(timerId));
    topicCompletionSequenceTimers.clear();
    if (topicCompletionSequenceAnimationFrame) {
      window.cancelAnimationFrame(topicCompletionSequenceAnimationFrame);
      topicCompletionSequenceAnimationFrame = 0;
    }
    pauseAsteroidFuelAnimation();
    asteroidFuelQueue.length = 0;
    asteroidFuelDisplayedTopics = asteroidFuelRequestedTopics;
    const requiredTopics = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    setAsteroidFuelLevel(asteroidFuelDisplayedTopics * 100 / requiredTopics);
    cancelDashboardMusicFade();
    window.EnglishTimeRewards.stopFeedback();
    homePracticeStatus.hidden = true;
    pendingDashboardUnlockSound = false;
    dashboardUnlockSoundSuspended = false;
    clearTopicCompletionTransitionClasses();
    syncDashboardMusic();
  }

  function finishTopicCompletionSequence(sequenceId) {
    if (!topicCompletionSequenceActive || sequenceId !== topicCompletionSequenceId) {
      return;
    }
    topicCompletionSequenceActive = false;
    topicCompletionSequenceId += 1;
    if (topicCompletionSequenceAnimationFrame) {
      window.cancelAnimationFrame(topicCompletionSequenceAnimationFrame);
      topicCompletionSequenceAnimationFrame = 0;
    }
    clearTopicCompletionTransitionClasses();
    cancelDashboardMusicFade();
    dashboardUnlockSoundSuspended = true;
    updateGameProgression();
    dashboardUnlockSoundSuspended = false;
    pendingDashboardUnlockSound = false;
    syncDashboardMusic();
  }

  function startTopicCompletionSequence(minutes, unlocksAsteroids = false) {
    if (topicCompletionSequenceActive) {
      cancelTopicCompletionSequence();
    }
    const sequenceId = topicCompletionSequenceId + 1;
    topicCompletionSequenceId = sequenceId;
    topicCompletionSequenceActive = true;
    document.body.classList.add("is-topic-completion-sequence");
    pauseDashboardMusic();
    openHome({ preserveTopicCompletionSequence: true });
    setLocalizedText(
      homePracticeStatus,
      "¡Tema completado! +{minutes} min. Cargando combustible para Asteroid…",
      { minutes }
    );
    homePracticeStatus.hidden = false;
    topicCompletionSequenceAnimationFrame = window.requestAnimationFrame(() => {
      topicCompletionSequenceAnimationFrame = 0;
      if (!topicCompletionSequenceActive || sequenceId !== topicCompletionSequenceId) {
        return;
      }
      asteroidFuelSystem.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest"
      });
      asteroidFuelTank.focus({ preventScroll: true });
    });

    const isFinalFuelLoad = Boolean(unlocksAsteroids);
    const initialDelay = isFinalFuelLoad ? 600 : topicCompletionPhaseDurationMs;
    scheduleTopicCompletionStep(() => {
      window.EnglishTimeRewards.stopFeedback();
      animateNextAsteroidFuelRefill({
        guideAfterRefill: false,
        continueQueue: false,
        onComplete: () => {
          window.EnglishTimeRewards.stopFeedback();
          if (isFinalFuelLoad) {
            const finishDelay = 900;
            fadeInDashboardMusic(finishDelay);
            scheduleTopicCompletionStep(
              () => finishTopicCompletionSequence(sequenceId),
              finishDelay,
              sequenceId
            );
            return;
          }
          fadeInDashboardMusic(topicCompletionPhaseDurationMs);
          scheduleTopicCompletionStep(() => {
            const guided = guideToNextPendingAsteroidTopic(topicCompletionPhaseDurationMs);
            if (!guided) {
              setLocalizedText(homePracticeStatus, "Asteroid estará listo en unos segundos.");
              homePracticeStatus.hidden = false;
              asteroidGroup.scrollIntoView({
                behavior: "smooth",
                block: "center",
                inline: "nearest"
              });
            }
            scheduleTopicCompletionStep(
              () => finishTopicCompletionSequence(sequenceId),
              topicCompletionPhaseDurationMs,
              sequenceId
            );
          }, topicCompletionPhaseDurationMs, sequenceId);
        }
      });
    }, initialDelay, sequenceId);
  }

  function queueAsteroidFuelRefill(completedTopics, requiredTopics) {
    const targetTopics = Math.min(completedTopics, requiredTopics);
    if (!hasAsteroidFuelBaseline) {
      hasAsteroidFuelBaseline = true;
      asteroidFuelRequestedTopics = targetTopics;
      asteroidFuelDisplayedTopics = targetTopics;
      setAsteroidFuelLevel(targetTopics * 100 / requiredTopics);
      return;
    }

    if (targetTopics < asteroidFuelRequestedTopics) {
      asteroidFuelAnimationId += 1;
      if (asteroidFuelAnimationFrame) {
        window.cancelAnimationFrame(asteroidFuelAnimationFrame);
      }
      asteroidFuelAnimationFrame = 0;
      asteroidFuelAnimationRunning = false;
      asteroidFuelAnimationTargetTopics = 0;
      asteroidFuelQueue.length = 0;
      asteroidFuelRequestedTopics = targetTopics;
      asteroidFuelDisplayedTopics = targetTopics;
      asteroidFuelSystem.classList.remove("is-refueling", "is-final-refuel");
      asteroidFuelTank.setAttribute("aria-busy", "false");
      setAsteroidFuelLevel(targetTopics * 100 / requiredTopics);
      return;
    }

    for (let nextTopic = asteroidFuelRequestedTopics + 1; nextTopic <= targetTopics; nextTopic += 1) {
      asteroidFuelQueue.push(nextTopic);
    }
    asteroidFuelRequestedTopics = targetTopics;
  }

  function animateNextAsteroidFuelRefill(options = {}) {
    const guideAfterRefill = options.guideAfterRefill !== false;
    const continueQueue = options.continueQueue !== false;
    if (homePage.hidden
      || asteroidFuelAnimationRunning
      || (topicCompletionSequenceActive && guideAfterRefill)) {
      return;
    }
    if (!asteroidFuelQueue.length) {
      if (typeof options.onComplete === "function") {
        options.onComplete();
      }
      return;
    }

    const nextTopic = asteroidFuelQueue.shift();
    const requiredTopics = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    const startLevel = asteroidFuelDisplayedTopics * 100 / requiredTopics;
    const targetLevel = nextTopic * 100 / requiredTopics;
    const isFinalRefill = targetLevel >= 100;
    const refillDurationMs = isFinalRefill
      ? asteroidFinalFuelRefillDurationMs
      : asteroidFuelRefillDurationMs;
    const animationId = ++asteroidFuelAnimationId;
    const startedAt = window.performance.now();
    asteroidFuelAnimationRunning = true;
    asteroidFuelAnimationTargetTopics = nextTopic;
    asteroidFuelTank.setAttribute("aria-busy", "true");
    asteroidFuelSystem.classList.remove("is-refueling", "is-final-refuel");
    void asteroidFuelSystem.offsetWidth;
    asteroidFuelSystem.classList.toggle("is-final-refuel", isFinalRefill);
    asteroidFuelSystem.classList.add("is-refueling");

    const animate = (timestamp) => {
      if (animationId !== asteroidFuelAnimationId) {
        return;
      }
      const progress = Math.min((timestamp - startedAt) / refillDurationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAsteroidFuelLevel(startLevel + (targetLevel - startLevel) * eased);
      if (progress < 1) {
        asteroidFuelAnimationFrame = window.requestAnimationFrame(animate);
        return;
      }

      asteroidFuelAnimationFrame = 0;
      asteroidFuelDisplayedTopics = nextTopic;
      asteroidFuelAnimationRunning = false;
      asteroidFuelAnimationTargetTopics = 0;
      asteroidFuelSystem.classList.remove("is-refueling", "is-final-refuel");
      asteroidFuelTank.setAttribute("aria-busy", "false");
      setAsteroidFuelLevel(targetLevel);
      if (guideAfterRefill) {
        guideToNextPendingAsteroidTopic();
      }
      if (continueQueue && asteroidFuelQueue.length) {
        animateNextAsteroidFuelRefill(options);
      } else {
        updateGameProgression();
      }
      if (typeof options.onComplete === "function") {
        options.onComplete();
      }
    };
    asteroidFuelAnimationFrame = window.requestAnimationFrame(animate);
  }

  function guideToNextPendingAsteroidTopic(transitionDurationMs = 0) {
    const progress = getAsteroidTopicProgress();
    const requiredTopics = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    if (progress.completedTopics.length >= requiredTopics) {
      return false;
    }
    const enabledTopics = progress.enabledTopics;
    const currentIndex = enabledTopics.findIndex((topic) => topic.section === selectedTopic);
    for (let offset = 1; offset <= enabledTopics.length; offset += 1) {
      const topic = enabledTopics[(currentIndex + offset + enabledTopics.length) % enabledTopics.length];
      if (!topic || topic.completed) {
        continue;
      }
      const moveToTopic = () => {
        if (!selectTopic(topic.section, { animate: true })) {
          return;
        }
        const column = topicColumns.find((item) => item.dataset.topicColumn === topic.section);
        if (column) {
          column.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
        }
        const firstIncompleteGame = topic.games.find((game) => !isGameCompleted(game));
        const focusTarget = firstIncompleteGame
          && !window.EnglishTimeRewards.hasGamePracticeRequirement(firstIncompleteGame.id)
          ? firstIncompleteGame.button
          : document.querySelector(`.topic-button[data-section="${topic.section}"]`);
        if (focusTarget && !focusTarget.disabled) {
          focusTarget.focus({ preventScroll: true });
        }
        setLocalizedText(homePracticeStatus, "Ahora continúa con {topic}.", { topic: topic.title });
        homePracticeStatus.hidden = false;
      };
      if (transitionDurationMs > 0 && topicCompletionSequenceActive) {
        const currentColumn = topicColumns.find((item) => (
          item.dataset.topicColumn === selectedTopic
        ));
        if (currentColumn) {
          currentColumn.classList.add("is-topic-departing");
          scheduleTopicCompletionStep(
            moveToTopic,
            transitionDurationMs / 2,
            topicCompletionSequenceId
          );
        } else {
          moveToTopic();
        }
      } else {
        moveToTopic();
      }
      return true;
    }
    return false;
  }

  function updateAsteroidAccess() {
    const asteroidSettings = window.EnglishTimeRewards.readSettings().asteroid;
    const progress = getAsteroidTopicProgress();
    const requiredTopics = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    const wasLocked = asteroidGameButton.classList.contains("is-game-locked");
    queueAsteroidFuelRefill(progress.completedTopics.length, requiredTopics);
    const fuelUnlockPending = !asteroidSettings.allowDirectAccess
      && progress.completedTopics.length >= requiredTopics
      && (asteroidFuelDisplayedTopics < requiredTopics
        || asteroidFuelAnimationRunning
        || asteroidFuelQueue.length > 0
        || topicCompletionSequenceActive);
    const unlocked = asteroidSettings.allowDirectAccess
      || (progress.completedTopics.length >= requiredTopics && !fuelUnlockPending);
    asteroidGroup.classList.toggle("has-completed-column", progress.completedTopics.length > 0);
    asteroidGroup.classList.toggle("is-asteroid-unlocked", unlocked);
    asteroidGameButton.classList.toggle("is-game-locked", !unlocked);
    asteroidGameButton.classList.toggle("is-game-unlocked", unlocked);
    asteroidGameButton.querySelector(".topic-label").textContent = translate("Asteroid");
    if (unlocked) {
      asteroidGameButton.setAttribute("aria-label", translate("Asteroid"));
      removeGameLockOverlay(asteroidGameButton);
      if (wasLocked) {
        pendingAsteroidUnlockCelebration = true;
        pendingDashboardUnlockSound = true;
      }
    } else {
      asteroidGameButton.setAttribute(
        "aria-label",
        fuelUnlockPending
          ? translate("Asteroid. El combustible se está recargando.")
          : requiredTopics === 1
            ? translate("Asteroid. Completa 1 tema para desbloquear.")
            : translate("Asteroid. Completa {total} temas para desbloquear.", { total: requiredTopics })
      );
      setGameLockOverlay(asteroidGameButton);
    }
    animateNextAsteroidFuelRefill();
  }

  function showDashboardUnlockCelebration() {
    if (homePage.hidden || topicCompletionSequenceActive) {
      return;
    }

    const buttonsToUnlock = [...pendingUnlockedGameButtons]
      .filter((button) => !button.classList.contains("is-game-locked")
        && !button.classList.contains("is-game-completed"));
    pendingUnlockedGameButtons.clear();
    const asteroidJustUnlocked = pendingAsteroidUnlockCelebration
      && asteroidGameButton.classList.contains("is-game-unlocked");
    if (asteroidJustUnlocked) {
      pendingAsteroidUnlockCelebration = false;
      buttonsToUnlock.push(asteroidGameButton);
    }
    const playUnlockSound = !dashboardUnlockSoundSuspended
      && pendingDashboardUnlockSound
      && buttonsToUnlock.length > 0;
    if (!buttonsToUnlock.length && !playUnlockSound) {
      return;
    }
    pendingDashboardUnlockSound = false;

    const celebrationId = ++asteroidCelebrationId;
    document.querySelectorAll(".dashboard-unlock-overlay").forEach((overlay) => {
      const button = overlay.closest(".topic-button");
      overlay.remove();
      if (button) {
        button.disabled = button.classList.contains("is-game-locked");
        button.classList.remove("is-dashboard-unlocking", "is-asteroid-unlocking");
      }
    });
    asteroidGroup.classList.remove("is-unlocking");
    const overlays = buttonsToUnlock.map((button) => {
      const overlay = document.createElement("span");
      const isAsteroid = button === asteroidGameButton;
      overlay.className = `game-lock-overlay dashboard-unlock-overlay${isAsteroid ? " asteroid-unlock-overlay" : ""}`;
      overlay.setAttribute("aria-hidden", "true");
      overlay.innerHTML = '<span class="lock-padlock">🔒</span>';
      button.append(overlay);
      button.disabled = true;
      button.classList.add(isAsteroid ? "is-asteroid-unlocking" : "is-dashboard-unlocking");
      if (isAsteroid) {
        asteroidGroup.classList.add("is-unlocking");
      }
      return { button, overlay, isAsteroid };
    });
    let celebrationFinished = false;
    const finishCelebration = () => {
      if (celebrationFinished || celebrationId !== asteroidCelebrationId) {
        return;
      }
      celebrationFinished = true;
      overlays.forEach(({ button, overlay, isAsteroid }) => {
        overlay.remove();
        button.disabled = button.classList.contains("is-game-locked");
        button.classList.remove(isAsteroid ? "is-asteroid-unlocking" : "is-dashboard-unlocking");
        if (isAsteroid) {
          asteroidGroup.classList.remove("is-unlocking");
        }
      });
    };

    window.requestAnimationFrame(() => {
      overlays.forEach(({ overlay }) => {
        overlay.classList.add("is-opening");
        overlay.addEventListener("animationend", finishCelebration, { once: true });
      });
      if (playUnlockSound) {
        window.EnglishTimeRewards.playFeedback("unlock");
      }
      window.setTimeout(() => {
        overlays.forEach(({ overlay }) => {
          if (overlay.isConnected) {
            overlay.querySelector(".lock-padlock").textContent = "🔓";
            overlay.classList.add("is-open");
          }
        });
      }, 720);
      window.setTimeout(finishCelebration, dashboardUnlockDurationMs + 200);
    });
  }

  function startAsteroidGame() {
    if (topicCompletionSequenceActive) {
      notifyBlocked([asteroidFuelSystem]);
      setLocalizedText(homePracticeStatus, "El combustible se está recargando. Asteroid estará listo en unos segundos.");
      homePracticeStatus.hidden = false;
      return;
    }
    const asteroidSettings = window.EnglishTimeRewards.readSettings().asteroid;
    const progress = getAsteroidTopicProgress();
    const requiredTopics = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    const fuelUnlockPending = !asteroidSettings.allowDirectAccess
      && progress.completedTopics.length >= requiredTopics
      && (asteroidFuelDisplayedTopics < requiredTopics || asteroidFuelAnimationRunning || asteroidFuelQueue.length > 0);
    if (fuelUnlockPending) {
      notifyBlocked([asteroidFuelSystem]);
      setLocalizedText(homePracticeStatus, "El combustible se está recargando. Asteroid estará listo en unos segundos.");
      homePracticeStatus.hidden = false;
      return;
    }
    if (progress.completedTopics.length < requiredTopics && !asteroidSettings.allowDirectAccess) {
      const missingTopics = progress.incompleteTopics;
      const missingSteps = [asteroidFuelSystem];
      missingTopics.forEach((topic) => {
        missingSteps.push(document.querySelector(`.topic-button[data-section="${topic.section}"]`));
        topic.games.forEach((game) => missingSteps.push(game.button));
      });
      notifyBlocked(missingSteps);
      setLocalizedText(
        homePracticeStatus,
        progress.enabledTopicCount < requiredTopics
          ? "Activa al menos {total} temas en Controles para la familia."
          : "Desbloquea Asteroid completando {total} temas ({completed}/{total}).",
        {
          completed: Math.min(progress.completedTopics.length, requiredTopics),
          total: requiredTopics
        }
      );
      homePracticeStatus.hidden = false;
      return;
    }

    cancelTopicCompletionSequence();
    pauseAsteroidFuelAnimation();
    homePage.hidden = true;
    parentSettingsTrigger.hidden = true;
    fadeOutDashboardMusic();
    sectionPage.hidden = true;
    backpackGamePage.hidden = true;
    clockScannerPage.hidden = true;
    seasonsElevatorPage.hidden = true;
    detectivePage.hidden = true;
    alphabetGamePage.hidden = true;
    asteroidGamePage.hidden = false;
    enterAsteroidCleanView();
    asteroidResult.hidden = true;
    backButton.hidden = false;
    if (!asteroidGameApi) {
      if (!window.AsteroidGame || typeof window.AsteroidGame.init !== "function") {
        leaveAsteroidCleanView();
        asteroidGamePage.hidden = true;
        homePage.hidden = false;
        backButton.hidden = true;
        updateGameProgression();
        syncDashboardMusic(true);
        setLocalizedText(homePracticeStatus, "Asteroid no está disponible. Comprueba que js/asteroid-game.js esté cargado.");
        homePracticeStatus.hidden = false;
        return;
      }
      const callbacks = {
        onNeedLife: (info, api) => showAsteroidChallenge("life", api),
        onTimeExpired: (info, api) => showAsteroidChallenge("time", api),
        onBoostChallenge: (boostType, info, api) => showAsteroidChallenge("boost", api, boostType),
        onGameOver: showAsteroidGameOver
      };
      try {
        const settings = window.EnglishTimeRewards.readSettings();
        const engine = window.AsteroidGame;
        // El renderizador llama a `font`, aunque el motor solo expone `_font`.
        if (typeof engine.font !== "function" && typeof engine._font === "function") {
          engine.font = engine._font;
        }
        engine.init(asteroidGameContainer, callbacks, {
          audioMap: settings.asteroid.audioMap,
          texts: {
            title: translate("Asteroid"),
            subtitle: translate("ENGLISH TIME! · MISIÓN ESPACIAL"),
            tapToStart: translate("TOCA PARA EMPEZAR"),
            tapToRetry: translate("TOCA PARA REINTENTAR"),
            paused: translate("PAUSA"),
            tapToResume: translate("TOCA PARA CONTINUAR"),
            score: translate("PUNTOS"),
            level: translate("NIVEL"),
            best: translate("RÉCORD"),
            gameOver: translate("FIN DE LA MISIÓN"),
            challengeLife: translate("¡NECESITAS UNA VIDA!"),
            challengeTime: translate("¡TIEMPO AGOTADO!"),
            challengeBoost: translate("¡CÁPSULA DE PODER!"),
            challengeHint: translate("Supera el minijuego para continuar"),
            waiting: translate("Minijuego en curso…"),
            levelUp: translate("¡NIVEL {n}!"),
            rotate: translate("GIRO"),
            thrust: translate("TURBO"),
            fire: "Fire!",
            menuHelp: [
              translate("JOYSTICK · WASD / FLECHAS · S o Flecha abajo retrocede"),
              translate("ESPACIO DISPARA · RECOGE CÁPSULAS"),
              translate("SOBREVIVE HASTA QUE EL TIEMPO ACABE")
            ],
            combo: translate("COMBO"),
            cooling: translate("ENFRIANDO"),
            heat: translate("CALOR"),
            turnThrust: translate("GIRA · AVANZA / ATRÁS"),
            boostDouble: translate("DISPARO DOBLE"),
            boostShield: translate("ESCUDO"),
            boostLaser: translate("LÁSER VELOZ")
          },
          keepAspect: false
        });
        asteroidGameApi = window.AsteroidGame.api;
      } catch (error) {
        console.error("No se pudo iniciar Asteroid.", error);
        leaveAsteroidCleanView();
        asteroidGamePage.hidden = true;
        homePage.hidden = false;
        backButton.hidden = true;
        updateGameProgression();
        syncDashboardMusic(true);
        setLocalizedText(homePracticeStatus, "No se pudo iniciar Asteroid: {error}", { error: error.message });
        homePracticeStatus.hidden = false;
        return;
      }
    } else if (window.AsteroidGame.state === "gameover") {
      asteroidGameApi.start();
    }
    asteroidGameStatus.hidden = true;
    asteroidGameStatus.textContent = "";
  }

  function showAsteroidChallenge(kind, api, boostType) {
    const challenge = asteroidChallenges.get(kind);
    if (!challenge) {
      api.gameOver();
      return;
    }
    if (kind === "boost") {
      startAsteroidBoostChallenge(api, boostType);
      return;
    }
    asteroidMinutesExchangePending = false;
    asteroidChallengeOverlay.classList.remove("is-minutes-spending");
    asteroidSpendMinuteButton.classList.remove("is-spending");
    asteroidChallengeOverlay.querySelectorAll("button").forEach((button) => {
      button.disabled = false;
    });
    activeAsteroidChallenge = { kind, api, boostType };
    asteroidChallengeTitle.textContent = translate(challenge.title);
    asteroidChallengeMessage.textContent = translate(challenge.message);
    asteroidChallengeOptions.replaceChildren();
    const challengeGames = kind === "time"
      ? [getAsteroidChallengeSelection()].filter(Boolean)
      : asteroidRequiredGames.filter(isGameAvailable).map((game) => ({ game }));
    challengeGames.forEach((selection) => {
      const game = selection.game;
      const button = document.createElement("button");
      button.className = "game-mode-button asteroid-challenge-game";
      button.type = "button";
      const title = document.createElement("strong");
      title.textContent = kind === "time"
        ? `🎲 ${translate("Minijuego aleatorio")}`
        : gameDisplayTitle(game);
      const detail = document.createElement("span");
      detail.textContent = translate(kind === "time"
        ? "Gánalo para seguir"
        : "Jugar en modo normal");
      button.append(title, detail);
      button.addEventListener("click", () => {
        if (!activeAsteroidChallenge || activeAsteroidChallenge.kind !== kind) {
          return;
        }
        if (kind !== "time") {
          startGame(game, "normal");
          return;
        }
        const mode = game.challengeMode === "hard" ? "hard" : "random";
        activeAsteroidChallenge = {
          ...activeAsteroidChallenge,
          gameId: game.id,
          mode
        };
        try {
          startGame(game, mode);
        } catch (error) {
          console.error("No se pudo iniciar el reto de tiempo de Asteroid.", error);
          window.BackpackBallGame.stop();
          window.ClockScannerGame.stop();
          window.SeasonsElevatorGame.stop();
          window.MissingDataGame.stop();
          window.AlphabetGames.stop();
          activeAsteroidChallenge = null;
          new Set(Object.values(games).map((item) => item.page)).forEach((page) => {
            page.hidden = true;
          });
          asteroidGamePage.hidden = false;
          api.gameOver();
        }
      });
      asteroidChallengeOptions.append(button);
    });
    if (!asteroidChallengeOptions.childElementCount) {
      const unavailable = document.createElement("p");
      unavailable.className = "asteroid-no-challenges";
      unavailable.textContent = translate("No hay minijuegos disponibles ahora.");
      asteroidChallengeOptions.append(unavailable);
    }
    asteroidSpendMinuteButton.hidden = !["time", "life"].includes(kind);
    asteroidSpendReward.textContent = translate(kind === "life" ? "+1 vida" : "+1 min");
    asteroidSpendAction.textContent = translate("Continuar");
    const availableMinutes = window.EnglishTimeRewards.readSettings().availableMinutes;
    setLocalizedText(asteroidSpendStock, "Stock actual: {minutes} min", {
      minutes: availableMinutes
    });
    asteroidSpendMinuteButton.disabled = availableMinutes < 5;
    asteroidSkipBoostButton.hidden = kind !== "boost";
    asteroidChallengeOverlay.hidden = false;
    const firstOption = asteroidChallengeOptions.querySelector("button");
    if (firstOption) {
      firstOption.focus();
    } else {
      const fallbackButton = kind === "boost"
        ? asteroidSkipBoostButton
        : (["time", "life"].includes(kind) && !asteroidSpendMinuteButton.disabled
          ? asteroidSpendMinuteButton
          : document.getElementById("asteroid-end-run"));
      fallbackButton.focus();
    }
  }

  function getAsteroidChallengeSelection() {
    const settings = window.EnglishTimeRewards;
    const playableTopics = getEnabledTopicSections()
      .map((section) => ({
        section,
        games: asteroidRequiredGames.filter((game) => (
          game.practiceSection === section
          && settings.isParentSectionEnabled(section)
          && settings.isParentActivityEnabled(game.id)
          && game.game
          && typeof game.game.start === "function"
        ))
      }))
      .filter((topic) => topic.games.length > 0);
    if (!playableTopics.length) {
      return null;
    }
    const topic = settings.shuffle(playableTopics)[0];
    return {
      topic: topic.section,
      game: settings.shuffle(topic.games)[0]
    };
  }

  function startAsteroidBoostChallenge(api, boostType) {
    const selection = getAsteroidChallengeSelection();
    if (!selection) {
      asteroidChallengeOverlay.hidden = true;
      api.denyBoost();
      setLocalizedText(
        asteroidGameStatus,
        "No hay retos disponibles para los temas activados. Continúas sin potenciador."
      );
      asteroidGameStatus.hidden = false;
      window.requestAnimationFrame(() => asteroidGameContainer.focus({ preventScroll: true }));
      return;
    }
    activeAsteroidChallenge = {
      kind: "boost",
      api,
      boostType,
      gameId: selection.game.id,
      mode: selection.game.challengeMode === "hard" ? "hard" : "random"
    };
    asteroidChallengeOverlay.hidden = true;
    try {
      startGame(selection.game, activeAsteroidChallenge.mode);
    } catch (error) {
      console.error("No se pudo iniciar el reto de Asteroid.", error);
      window.BackpackBallGame.stop();
      window.ClockScannerGame.stop();
      window.SeasonsElevatorGame.stop();
      window.MissingDataGame.stop();
      window.AlphabetGames.stop();
      activeAsteroidChallenge = null;
      new Set(Object.values(games).map((game) => game.page)).forEach((page) => { page.hidden = true; });
      asteroidGamePage.hidden = false;
      api.denyBoost();
      setLocalizedText(
        asteroidGameStatus,
        "No se pudo iniciar el reto de {topic}. Continúas sin potenciador.",
        { topic: sectionDisplayTitle(selection.topic) }
      );
      asteroidGameStatus.hidden = false;
      window.requestAnimationFrame(() => asteroidGameContainer.focus({ preventScroll: true }));
    }
  }

  function finishAsteroidChallenge(won, outcome) {
    const challenge = activeAsteroidChallenge;
    if (!challenge) {
      return false;
    }
    activeAsteroidChallenge = null;
    asteroidChallengeOverlay.hidden = true;
    new Set(Object.values(games).map((game) => game.page)).forEach((page) => { page.hidden = true; });
    asteroidGamePage.hidden = false;
    backButton.hidden = false;
    if (won) {
      if (challenge.kind === "life") {
        challenge.api.addLife();
      } else if (challenge.kind === "time") {
        challenge.api.addTime(60);
      } else {
        challenge.api.activateBoost(challenge.boostType);
      }
      const completedGame = outcome.gameId ? gamesById[outcome.gameId] : null;
      setLocalizedText(asteroidGameStatus, "¡Reto superado! {game} completado.", {
        game: completedGame ? completedGame.title : "Minijuego"
      });
      asteroidGameStatus.hidden = false;
    } else if (challenge.kind === "boost") {
      challenge.api.denyBoost();
    } else {
      challenge.api.gameOver();
    }
    window.requestAnimationFrame(() => {
      asteroidGameContainer.focus({ preventScroll: true });
    });
    return true;
  }

  function showAsteroidGameOver(info) {
    activeAsteroidChallenge = null;
    asteroidChallengeOverlay.hidden = true;
    asteroidGamePage.hidden = false;
    backButton.hidden = false;
    setLocalizedText(asteroidResultTitle, "Fin del vuelo");
    setLocalizedText(asteroidResultSummary, "Puntuación: {score} · Récord: {best} · Nivel: {level}", info);
    asteroidResult.hidden = false;
    document.getElementById("asteroid-retry").focus();
  }

  function startGame(game, mode) {
    cancelTopicCompletionSequence();
    gameModeOverlay.hidden = true;
    asteroidChallengeOverlay.hidden = true;
    pendingGame = null;
    stopPlayback();
    window.BackpackBallGame.stop();
    window.ClockScannerGame.stop();
    window.SeasonsElevatorGame.stop();
    window.MissingDataGame.stop();
    window.AlphabetGames.stop();
    currentSection = "";
    currentItems = [];
    sectionPage.hidden = true;
    pauseAsteroidFuelAnimation();
    homePage.hidden = true;
    parentSettingsTrigger.hidden = true;
    fadeOutDashboardMusic();
    const gamePages = new Set(Object.values(games).map((item) => item.page));
    gamePages.forEach((page) => { page.hidden = true; });
    asteroidGamePage.hidden = true;
    game.page.hidden = false;
    backButton.hidden = false;
    mistakesCounter.hidden = false;
    game.game.start(mode, game.variant);
    game.focusTarget.focus();
  }

  function closeGameMode() {
    if (numberDifficultyRedirectTimer) {
      window.clearTimeout(numberDifficultyRedirectTimer);
      numberDifficultyRedirectTimer = null;
    }
    gameModeOverlay.querySelector(".game-mode-card").classList.remove("is-number-prerequisite-redirect");
    const redirectStatus = document.getElementById("number-level-redirect-status");
    if (redirectStatus) {
      redirectStatus.hidden = true;
    }
    randomGameModeButton.classList.remove("is-missing-prerequisite");
    hardGameModeButton.classList.remove("is-missing-prerequisite");
    gameModeOverlay.hidden = true;
    if (pendingGame) {
      (pendingGame.button || games.clock.button).focus();
    }
    pendingGame = null;
  }

  function startPendingGame(mode) {
    if (!pendingGame) {
      return;
    }
    const numberModeRedirect = getNumberModeRedirectTarget(pendingGame, mode);
    if (numberModeRedirect !== null) {
      redirectNumberLevelRequirement(mode === "hard"
        ? hardGameModeButton
        : mode === "random"
          ? randomGameModeButton
          : normalGameModeButton,
      numberModeRedirect);
      return;
    }
    startGame(pendingGame, mode);
  }

  function getNumberModeRedirectTarget(game, mode) {
    if (game.practiceSection !== "numbers"
      || isNumberPracticeLevelCompleted(2)) {
      return null;
    }
    const chain = getGameChain(game);
    const numberIndex = chain ? chain.indexOf(game) : -1;
    if (numberIndex > 0) {
      return 1;
    }
    if (numberIndex === 0 && ["random", "hard"].includes(mode)) {
      return isNumberPracticeLevelCompleted(1) ? 1 : 0;
    }
    return null;
  }

  function getNumberLossRedirectTarget(game, outcome) {
    if (!game || game.practiceSection !== "numbers") {
      return null;
    }
    const mode = outcome && outcome.mode ? outcome.mode : "normal";
    const chain = getGameChain(game);
    const numberIndex = chain ? chain.indexOf(game) : -1;
    if (numberIndex > 0 && !isNumberPracticeLevelCompleted(2)) {
      return 1;
    }
    if (numberIndex === 0) {
      if (mode === "normal" && !isNumberPracticeLevelCompleted(1)) {
        return 0;
      }
      if (["random", "hard"].includes(mode)
        && !isNumberPracticeLevelCompleted(2)) {
        return isNumberPracticeLevelCompleted(1) ? 1 : 0;
      }
    }
    return null;
  }

  function redirectNumberLevelRequirement(button, targetStage) {
    if (numberDifficultyRedirectTimer) {
      window.clearTimeout(numberDifficultyRedirectTimer);
    }
    const card = gameModeOverlay.querySelector(".game-mode-card");
    card.classList.remove("is-number-prerequisite-redirect");
    button.classList.remove("is-missing-prerequisite");
    void card.offsetWidth;
    card.classList.add("is-number-prerequisite-redirect");
    button.classList.add("is-missing-prerequisite");
    notifyBlocked([button]);
    const redirectStatus = document.getElementById("number-level-redirect-status");
    if (redirectStatus) {
      redirectStatus.textContent = translate(
        targetStage === 1 ? "Completando el Nivel 2…" : "Completando el Nivel 1…"
      );
      redirectStatus.hidden = false;
    }

    numberDifficultyRedirectTimer = window.setTimeout(() => {
      numberDifficultyRedirectTimer = null;
      card.classList.remove("is-number-prerequisite-redirect");
      button.classList.remove("is-missing-prerequisite");
      closeGameMode();
      openSection("numbers", targetStage === null ? 0 : targetStage);
    }, numberLevelTransitionDurationMs);
  }

  function openBackpackGame() {
    requestGame(games.backpack);
  }

  function openClockScannerGame() {
    requestGame(games.clock);
  }

  function openSeasonsElevatorGame() {
    requestGame(games.seasons);
  }

  function openDetail(index, focusTarget) {
    if (guidedPracticeActive && index !== guidedPracticeIndex) {
      const nextCard = wordList.querySelector(`.word-card[data-index="${guidedPracticeIndex}"]`);
      notifyBlocked([nextCard]);
      setLocalizedText(practiceStatus, "Complete the highlighted card before moving on.");
      practiceStatus.hidden = false;
      if (nextCard) {
        nextCard.focus();
      }
      return;
    }
    currentIndex = index;
    practiceAudioReady = false;
    returnFocus = focusTarget || document.activeElement;
    updateDetail();
    detailOverlay.hidden = false;
    fadeOutDashboardMusic();
    document.getElementById("close-detail").focus();
    playPracticeItem(currentItems[currentIndex]);
  }

  function updateDetail() {
    const item = currentItems[currentIndex];
    const isAlphabetLetter = Boolean(item.example);
    const isNumber = currentSection === "numbers";
    detailWord.hidden = isAlphabetLetter;
    detailWord.textContent = isAlphabetLetter ? "" : item.texto;
    detailTranslation.textContent = item.example
      ? translate("{letter} is for {example}", { letter: item.texto, example: item.example }, ["letter", "example"])
      : currentLanguage === "pt" ? (item.pt || item.es) : item.es;
    wordPosition.textContent = `${currentIndex + 1} / ${currentItems.length}`;
    updatePracticeNavigation();
    updateContext(item);
    detailArt.classList.toggle("alphabet-detail-art", Boolean(item.example));
    detailArt.classList.toggle("number-detail-art", isNumber);
    if (item.example) {
      detailArt.textContent = item.texto;
    } else if (isNumber) {
      detailArt.classList.remove("image-placeholder");
      detailArt.replaceChildren(document.createTextNode(String(item.value)));
    } else {
      setImage(detailArt, item.imagen);
    }
  }

  function updatePracticeNavigation() {
    previousButton.disabled = !practiceAudioReady || currentIndex === 0;
    nextButton.disabled = !practiceAudioReady || currentItems.length === 0;
    const showGuidedNext = guidedPracticeActive && practiceAudioReady;
    nextButton.classList.toggle("is-guided-next", showGuidedNext);
  }

  function updateContext(item) {
    detailContext.replaceChildren();

    if (currentSection === "numbers") {
      const position = document.createElement("strong");
      position.className = "number-detail-position";
      if (numberPracticeStageIndex === 0) {
        position.textContent = translate("Number {position} of 20", {
          position: currentIndex + 1
        });
      } else if (numberPracticeStageIndex === 1) {
        position.textContent = translate("Level 2 number {position}", {
          position: item.value
        });
      } else {
        position.textContent = translate("Combination {position}", {
          position: item.value
        });
      }
      detailContext.hidden = false;
      detailContext.append(position);
      return;
    }

    if (currentSection === "greetings") {
      if (item.timeOfDay) {
        detailContext.append(createTimeArc(item.timeOfDay));
        detailContext.hidden = false;
        return;
      }

      const cue = createGreetingCue(item.cue);
      detailContext.hidden = !cue;
      if (cue) {
        detailContext.append(cue);
      }
      return;
    }

    if (currentSection === "days") {
      const position = item.position || currentIndex + 1;
      const isWeekend = Boolean(item.weekend);
      detailContext.hidden = false;
      detailContext.append(
        createWeekGuide(position, false),
        createGuideCaption(createDayIcon(isWeekend), translate(isWeekend ? "Weekend" : "School"), isWeekend ? "legend-weekend" : "")
      );
      return;
    }

    if (currentSection === "months" && seasons[item.season]) {
      const position = item.position || currentIndex + 1;
      const season = seasons[item.season];
      detailContext.hidden = false;
      detailContext.append(
        createMonthGuide(position, false),
        createGuideCaption(season.icon, translate(season.en), `season-caption season-${item.season}`)
      );
      return;
    }

    if (currentSection === "alphabet") {
      const exampleIcon = document.createElement("span");
      exampleIcon.className = "alphabet-example-icon";
      exampleIcon.setAttribute("aria-hidden", "true");
      exampleIcon.textContent = item.exampleIcon;
      const example = document.createElement("strong");
      example.className = "alphabet-example-word";
      example.textContent = translate(
        "{letter} is for {example}",
        { letter: item.texto, example: item.example },
        ["letter", "example"]
      );
      const hint = document.createElement("span");
      hint.className = "alphabet-example-hint";
      hint.textContent = translate(
        "{example} starts with {letter}",
        { example: item.example, letter: item.texto },
        ["example", "letter"]
      );
      detailContext.hidden = false;
      detailContext.append(exampleIcon, example, hint);
      return;
    }

    detailContext.hidden = true;
  }

  function moveDetail(direction) {
    if (!practiceAudioReady) {
      return;
    }
    if (guidedPracticeActive && direction > 0 && currentIndex !== guidedPracticeIndex) {
      notifyBlocked([wordList.querySelector(`.word-card[data-index="${guidedPracticeIndex}"]`)]);
      return;
    }
    const nextIndex = currentIndex + direction;
    if (nextIndex < 0) {
      return;
    }
    if (nextIndex >= currentItems.length) {
      if (currentSection === "numbers" && numberPracticeStageIndex === 0) {
        const newlyCompleted = completeNumberPracticeLevel(1);
        if (games.numbersPlace
          && window.EnglishTimeRewards.hasGamePracticeRequirement(games.numbersPlace.id)) {
          window.EnglishTimeRewards.clearPracticeRequirement(games.numbersPlace.id);
        }
        updateGameProgression();
        practiceAudioReady = false;
        guidedPracticeIndex = 0;
        guidedPracticeActive = false;
        closeDetail(false);
        openHome();
        if (newlyCompleted) {
          const minutes = window.EnglishTimeRewards.getRewardMinutes(games.numbersPlace.id, "normal");
          const grantedMinutes = window.EnglishTimeRewards.grantMinutes(minutes);
          if (grantedMinutes !== false) {
            setLocalizedText(
              homePracticeStatus,
              "¡Práctica completada! +{minutes} min. Numbers Minijuego 1 desbloqueado.",
              { minutes }
            );
          } else {
            setLocalizedText(homePracticeStatus, "La práctica se completó, pero no se pudieron guardar los minutos.");
          }
        } else {
          setLocalizedText(homePracticeStatus, "Nivel 1 ya completado.");
        }
        homePracticeStatus.hidden = false;
        return;
      }
      if (currentSection === "numbers" && numberPracticeStageIndex === 1) {
        const newlyCompleted = completeNumberPracticeLevel(2);
        if (games.numbersMatch
          && window.EnglishTimeRewards.hasGamePracticeRequirement(games.numbersMatch.id)) {
          window.EnglishTimeRewards.clearPracticeRequirement(games.numbersMatch.id);
        }
        updateGameProgression();
        practiceAudioReady = false;
        guidedPracticeIndex = 0;
        guidedPracticeActive = false;
        closeDetail(false);
        if (newlyCompleted) {
          showNumberLevelTwoCompletionTransition();
        } else {
          openHome();
          setLocalizedText(homePracticeStatus, "Nivel 2 ya completado.");
          homePracticeStatus.hidden = false;
        }
        return;
      }
      guidedPracticeActive = false;
      backButton.disabled = false;
      closeDetail(false);
      openHome();
      homePracticeStatus.hidden = true;
      return;
    }
    practiceAudioReady = false;
    currentIndex = nextIndex;
    if (guidedPracticeActive) {
      guidedPracticeIndex = nextIndex;
      updateGuidedPractice();
    }
    updateDetail();
    playPracticeItem(currentItems[currentIndex]);
  }

  function showNumberLevelTwoIntroTransition() {
    if (numberStageTransitionTimer) {
      window.clearTimeout(numberStageTransitionTimer);
    }
    const transition = document.createElement("div");
    transition.className = "number-stage-transition is-keypad-achievement";
    transition.setAttribute("role", "status");
    transition.setAttribute("aria-live", "polite");

    const completed = document.createElement("strong");
    completed.textContent = translate("Level 2");
    const icon = document.createElement("span");
    icon.className = "number-stage-transition-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "🔢";
    const arrow = document.createElement("span");
    arrow.className = "number-stage-transition-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    const next = document.createElement("strong");
    next.textContent = translate("Marcador numérico");
    transition.append(completed, icon, arrow, next);
    sectionGuide.append(transition);
    sectionPage.classList.add("is-number-stage-transitioning");
    window.requestAnimationFrame(() => {
      transition.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    });

    numberStageTransitionTimer = window.setTimeout(() => {
      numberStageTransitionTimer = null;
      sectionPage.classList.remove("is-number-stage-transitioning");
      transition.remove();
    }, numberLevelTransitionDurationMs);
  }

  function showNumberLevelTwoCompletionTransition() {
    if (numberStageTransitionTimer) {
      window.clearTimeout(numberStageTransitionTimer);
    }
    renderSectionGuide("numbers");
    const sectionElement = document.getElementById("section-page");
    const achievement = sectionElement.querySelector(".number-keypad-achievement");
    sectionElement.classList.add("is-marker-unlock-focus");
    if (achievement) {
      achievement.classList.add("is-level2-unlocking");
      const lock = document.createElement("span");
      lock.className = "number-keypad-unlock-lock";
      lock.setAttribute("aria-hidden", "true");
      lock.textContent = "🔒";
      achievement.append(lock);
      window.requestAnimationFrame(() => {
        achievement.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
        window.setTimeout(() => {
          lock.textContent = "🔓";
        }, 420);
      });
    }
    window.EnglishTimeRewards.playFeedback("unlock");

    numberStageTransitionTimer = window.setTimeout(() => {
      numberStageTransitionTimer = null;
      sectionElement.classList.remove("is-marker-unlock-focus");
      if (achievement) {
        achievement.classList.remove("is-level2-unlocking");
        achievement.querySelector(".number-keypad-unlock-lock")?.remove();
      }
      openHome();
      setLocalizedText(
        homePracticeStatus,
        "¡Nivel 2 completado! Marcador numérico desbloqueado. Normal y Difícil están disponibles."
      );
      homePracticeStatus.hidden = false;
    }, numberUnlockTransitionDurationMs);
  }

  function updateNumberKeypad() {
    if (!numberKeypad) {
      return;
    }
    const digits = numberKeypadDigits.join("");
    numberKeypadDisplay.textContent = digits || "—";
    const atThreeDigits = numberKeypadDigits.length >= 3;
    numberKeypadDelete.hidden = numberKeypadDigits.length === 0;
    numberKeypadListen.hidden = numberKeypadDigits.length < 1;
    numberKeypad.classList.toggle("is-three-digits", atThreeDigits);
    numberKeypadGrid.querySelectorAll("button").forEach((button) => {
      button.disabled = atThreeDigits;
    });
  }

  function renderNumberKeypadHistory() {
    if (!numberKeypadHistoryList) {
      return;
    }
    if (numberKeypadHistoryList.querySelectorAll(".number-keypad-history-slot").length !== 3) {
      numberKeypadHistoryList.replaceChildren();
      for (let slotIndex = 0; slotIndex < 3; slotIndex += 1) {
        const slot = document.createElement("div");
        slot.className = "number-keypad-history-slot";
        slot.dataset.slot = String(slotIndex);
        const placeholder = document.createElement("span");
        placeholder.className = "number-keypad-history-placeholder";
        placeholder.setAttribute("aria-hidden", "true");
        placeholder.textContent = "—";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "number-keypad-history-button";
        button.hidden = true;
        slot.append(placeholder, button);
        numberKeypadHistoryList.append(slot);
      }
    }
    [...numberKeypadHistoryList.querySelectorAll(".number-keypad-history-slot")].forEach((slot, slotIndex) => {
      const button = slot.querySelector(".number-keypad-history-button");
      const placeholder = slot.querySelector(".number-keypad-history-placeholder");
      const value = numberKeypadHistory[slotIndex];
      button.classList.remove("is-exploding");
      button.classList.remove("is-entering");
      button.hidden = value === undefined;
      placeholder.hidden = value !== undefined;
      if (value === undefined) {
        button.onclick = null;
        button.removeAttribute("aria-label");
        return;
      }
      button.textContent = String(value);
      button.setAttribute("aria-label", translate("Listen to number {value}", { value }));
      button.onclick = () => listenToHistoryNumber(value);
      if (numberKeypadHistoryNewIndex === slotIndex) {
        button.classList.add("is-entering");
        window.requestAnimationFrame(() => button.classList.remove("is-entering"));
      }
    });
    numberKeypadHistoryNewIndex = null;
  }

  function addNumberKeypadHistory(value) {
    const safeValue = Number(value);
    if (!Number.isInteger(safeValue) || safeValue < 0 || safeValue > 1000) {
      return;
    }
    if (numberKeypadHistory.length >= 3) {
      const outgoingSlot = numberKeypadHistoryList.querySelector('.number-keypad-history-slot[data-slot="0"]');
      const outgoingButton = outgoingSlot
        ? outgoingSlot.querySelector(".number-keypad-history-button")
        : null;
      if (outgoingButton) {
        outgoingButton.classList.add("is-exploding");
        for (let particleIndex = 0; particleIndex < 8; particleIndex += 1) {
          const particle = document.createElement("span");
          particle.className = "number-history-particle";
          particle.setAttribute("aria-hidden", "true");
          const angle = (Math.PI * 2 * particleIndex) / 8;
          particle.style.setProperty("--particle-x", `${Math.cos(angle) * 34}px`);
          particle.style.setProperty("--particle-y", `${Math.sin(angle) * 34}px`);
          outgoingSlot.append(particle);
        }
      }
      if (numberKeypadHistoryTimer) {
        window.clearTimeout(numberKeypadHistoryTimer);
      }
      numberKeypadHistoryTimer = window.setTimeout(() => {
        numberKeypadHistoryTimer = null;
        numberKeypadHistory = [numberKeypadHistory[1], numberKeypadHistory[2], safeValue];
        numberKeypadHistoryNewIndex = 2;
        outgoingSlot?.querySelectorAll(".number-history-particle").forEach((particle) => particle.remove());
        renderNumberKeypadHistory();
      }, 420);
      return;
    }
    numberKeypadHistory.push(safeValue);
    numberKeypadHistoryNewIndex = numberKeypadHistory.length - 1;
    renderNumberKeypadHistory();
  }

  function openNumberKeypad() {
    numberKeypadActive = true;
    numberKeypadDigits = [];
    detailOverlay.classList.add("is-number-keypad");
    numberKeypad.hidden = false;
    detailOverlay.hidden = false;
    updateNumberKeypad();
    setNumberKeypadPlaybackEnabled(true);
    renderNumberKeypadHistory();
    fadeOutDashboardMusic();
    document.getElementById("close-detail").focus({ preventScroll: true });
  }

  function appendNumberKeypadDigit(digit) {
    if (!numberKeypadActive || numberKeypadDigits.length >= 3) {
      return;
    }
    numberKeypadDigits.push(digit);
    updateNumberKeypad();
    playNumberDigit(digit);
  }

  function deleteNumberKeypadDigit() {
    if (!numberKeypadActive || !numberKeypadDigits.length) {
      return;
    }
    numberKeypadDigits.pop();
    updateNumberKeypad();
  }

  function setNumberKeypadPlaybackEnabled(enabled) {
    numberKeypadListen.disabled = !enabled;
    numberKeypadDelete.disabled = !enabled;
    const atThreeDigits = numberKeypadDigits.length >= 3;
    numberKeypadGrid.querySelectorAll("button").forEach((button) => {
      button.disabled = !enabled || atThreeDigits;
    });
  }

  function playNumberInKeypad(value) {
    if (!numberKeypadActive) {
      return;
    }
    setNumberKeypadPlaybackEnabled(false);
    playNumber(value, () => {
      setNumberKeypadPlaybackEnabled(true);
    });
  }

  function playNumberDigit(digit) {
    const singularDigit = String(digit);
    if (!/^[0-9]$/.test(singularDigit)) {
      return;
    }
    playNumber(Number(singularDigit));
  }

  function listenToNumberKeypad() {
    if (!numberKeypadActive || numberKeypadDigits.length < 1) {
      return;
    }
    const value = Number(numberKeypadDigits.join(""));
    if (!Number.isInteger(value) || value < 0 || value > 1000) {
      return;
    }
    setNumberKeypadPlaybackEnabled(false);
    numberKeypadDisplay.classList.add("is-listening");
    if (numberKeypadListenTimer) {
      window.clearTimeout(numberKeypadListenTimer);
      numberKeypadListenTimer = null;
    }
    playNumber(value, () => {
      numberKeypadListenTimer = window.setTimeout(() => {
        numberKeypadListenTimer = null;
        if (!numberKeypadActive) {
          return;
        }
        numberKeypadDisplay.classList.remove("is-listening");
        addNumberKeypadHistory(value);
        numberKeypadDigits = [];
        updateNumberKeypad();
        setNumberKeypadPlaybackEnabled(true);
      }, 1400);
    });
  }

  function listenToHistoryNumber(value) {
    playNumberInKeypad(value);
  }

  function closeDetail(resumeDashboardMusic = true) {
    stopPlayback();
    practiceAudioReady = false;
    numberKeypadActive = false;
    numberKeypadDigits = [];
    updateNumberKeypad();
    setNumberKeypadPlaybackEnabled(true);
    if (numberKeypad) {
      numberKeypad.hidden = true;
    }
    if (detailOverlay) {
      detailOverlay.classList.remove("is-number-keypad");
    }
    nextButton.classList.remove("is-guided-next");
    detailOverlay.hidden = true;
    if (resumeDashboardMusic) {
      syncDashboardMusic();
    }
    if (returnFocus && document.contains(returnFocus)) {
      returnFocus.focus();
    }
  }

  function showGameOutcome(event) {
    const outcome = event.detail;
    stopPlayback();
    mistakesCounter.hidden = true;
    const game = outcome.gameId ? gamesById[outcome.gameId] : null;
    let topicCompleted = false;
    let asteroidTopicCompleted = false;
    if (outcome.won && game) {
      const completedChain = gameChains.find((chain) => chain.includes(game));
      const asteroidProgress = getAsteroidTopicProgress();
      const requiredTopics = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
      const asteroidTopic = asteroidProgress.enabledTopics.find((topic) => (
        topic.section === game.practiceSection
      ));
      const asteroidTopicWillComplete = Boolean(
        !isGameCompleted(game)
        && asteroidTopic
        && !asteroidTopic.completed
        && asteroidTopic.games.length
        && asteroidTopic.games.every((item) => (
          item === game || isGameCompleted(item)
        ))
      );
      const sequenceMusic = dashboardMusicAudio && !dashboardMusicMuted;
      const fuelProgressPending = Boolean(
        asteroidTopicWillComplete
        && asteroidProgress.completedTopics.length < requiredTopics
      );
      const sequenceStarted = Boolean(
        fuelProgressPending
        && !activeAsteroidChallenge
        && sequenceMusic
      );
      if (sequenceStarted) {
        const unlocksAsteroids = asteroidProgress.completedTopics.length + 1 >= requiredTopics;
        startTopicCompletionSequence(outcome.minutes, unlocksAsteroids);
      }
      const newlyCompleted = window.EnglishTimeRewards.markGameCompleted(game.id, outcome.mode);
      updateGameProgression();
      if (newlyCompleted && !activeAsteroidChallenge) {
        topicCompleted = Boolean(completedChain && completedChain.every(isGameCompleted));
        asteroidTopicCompleted = asteroidTopicWillComplete;
        if ((topicCompleted || asteroidTopicCompleted) && !sequenceStarted) {
          openHome();
          setLocalizedText(
            homePracticeStatus,
            fuelProgressPending
              ? "¡Tema completado! +{minutes} min. Cargando combustible para Asteroid…"
              : "¡Tema completado! +{minutes} min.",
            { minutes: outcome.minutes }
          );
          homePracticeStatus.hidden = false;
          if (fuelProgressPending) {
            window.requestAnimationFrame(() => {
              asteroidFuelSystem.scrollIntoView({
                behavior: "smooth",
                block: "center",
                inline: "nearest"
              });
              asteroidFuelTank.focus({ preventScroll: true });
            });
          }
        }
      }
    }

    if (activeAsteroidChallenge) {
      if (!outcome.won && game && !isGameCompleted(game)) {
        window.EnglishTimeRewards.requirePractice(game.id, game.practiceSection, true);
        updateGameProgression();
      }
      finishAsteroidChallenge(outcome.won, outcome);
      return;
    }

    if (topicCompleted || asteroidTopicCompleted) {
      return;
    }

    if (!outcome.won) {
      const numberLossRedirectTarget = getNumberLossRedirectTarget(game, outcome);
      if (numberLossRedirectTarget !== null) {
        if (game) {
          window.EnglishTimeRewards.requirePractice(game.id, game.practiceSection, true);
        }
        updateGameProgression();
        openSection("numbers", numberLossRedirectTarget);
        return;
      }
      let message = "Game over.";
      let messageVariables = {};
      if (game && !isGameCompleted(game)) {
        const practiceSaved = window.EnglishTimeRewards.requirePractice(game.id, game.practiceSection, true);
        updateGameProgression();
        message = practiceSaved
          ? "Game over. Complete Practice: {practiceTitle} before trying {title} again."
          : "Game over. Practice: {practiceTitle} could not be saved; try again in this session.";
        messageVariables = {
          practiceTitle: game.practiceTitle,
          title: game.title
        };
      } else if (game) {
        message = "{title} is still complete. You can play it again any time.";
        messageVariables = { title: game.title };
      }
      openHome();
      setLocalizedText(homePracticeStatus, message, messageVariables);
      homePracticeStatus.hidden = false;
      return;
    }
    setLocalizedText(resultTitle, "¡Buen trabajo!");
    resultMinutes.textContent = `+${outcome.minutes}`;
    setLocalizedText(resultBalance, "Saldo disponible: {minutes} min", { minutes: outcome.availableMinutes });
    gameResult.hidden = false;
    document.getElementById("close-result-button").focus();
  }

  function closeGameOutcome() {
    gameResult.hidden = true;
    openHome();
  }

  function updateMinutesCounter() {
    const availableMinutes = window.EnglishTimeRewards.readSettings().availableMinutes;
    minutesCounterValue.textContent = `${availableMinutes} min`;
    minutesBalance.textContent = `${availableMinutes} min`;
  }

  function updateMistakesCounter(event) {
    const remaining = event.detail.remaining;
    if (previousMistakesRemaining !== null && remaining < previousMistakesRemaining) {
      mistakesCounter.classList.remove("is-life-lost");
      void mistakesCounter.offsetWidth;
      mistakesCounter.classList.add("is-life-lost");
    }
    previousMistakesRemaining = remaining;
    mistakesCounterValue.textContent = "❤️".repeat(Math.max(0, remaining));
    mistakesCounter.setAttribute(
      "aria-label",
      remaining === 1
        ? translate("1 life")
        : translate("{count} lives", { count: remaining })
    );
  }

  function isInstalled() {
    return navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
  }

  function isShortcutSaved() {
    try {
      return window.localStorage.getItem(shortcutStorageKey) === "true";
    } catch (error) {
      console.warn("No se pudo comprobar el acceso directo guardado.", error);
      return false;
    }
  }

  function updateInstallButton() {
    const installed = shortcutReady || isInstalled() || isShortcutSaved();
    installButton.hidden = installed;
    installButton.disabled = installed;
    if (!installed) {
      setLocalizedText(installButton, "＋ Guardar acceso directo");
    }
  }

  function showPwaUpdateAvailable(worker) {
    pwaUpdateWaitingWorker = worker || null;
    if (!pwaUpdateButton) {
      return;
    }
    pwaUpdateButton.hidden = false;
    pwaUpdateButton.disabled = false;
    pwaUpdateButton.querySelector("span:last-child").textContent = translate("Actualizar");
  }

  function activatePwaUpdate() {
    const waiting = pwaUpdateWaitingWorker
      || (pwaRegistration && pwaRegistration.waiting);
    if (!waiting) {
      if (pwaRegistration) {
        pwaRegistration.update().catch((error) => {
          console.warn("No se pudo comprobar una actualización.", error);
        });
      }
      return;
    }
    pwaUpdateButton.disabled = true;
    pwaUpdateButton.querySelector("span:last-child").textContent = translate("Actualizando…");
    waiting.postMessage({ type: "SKIP_WAITING" });
  }

  async function requestScreenWakeLock() {
    if (!navigator.wakeLock
      || document.visibilityState !== "visible"
      || screenWakeLock
      || screenWakeLockDenied
      || screenWakeLockRequestPending) {
      return;
    }

    const requestId = ++screenWakeLockRequestId;
    screenWakeLockRequestPending = true;
    try {
      const wakeLock = await navigator.wakeLock.request("screen");
      if (requestId !== screenWakeLockRequestId || document.visibilityState !== "visible") {
        if (requestId === screenWakeLockRequestId) {
          screenWakeLockRequestPending = false;
        }
        await wakeLock.release();
        return;
      }
      screenWakeLockRequestPending = false;
      screenWakeLock = wakeLock;
      wakeLock.addEventListener("release", () => {
        if (screenWakeLock !== wakeLock) {
          return;
        }
        screenWakeLock = null;
        if (document.visibilityState === "visible") {
          requestScreenWakeLock();
        }
      });
    } catch (error) {
      if (requestId === screenWakeLockRequestId) {
        screenWakeLockRequestPending = false;
        screenWakeLockDenied = true;
        console.warn("No se pudo mantener activa la pantalla con Wake Lock.", error);
      }
    }
  }

  async function releaseScreenWakeLock() {
    screenWakeLockRequestId += 1;
    if (document.visibilityState !== "visible") {
      screenWakeLockDenied = false;
    }
    screenWakeLockRequestPending = false;
    const wakeLock = screenWakeLock;
    screenWakeLock = null;
    if (!wakeLock || wakeLock.released) {
      return;
    }
    try {
      await wakeLock.release();
    } catch (error) {
      console.warn("No se pudo liberar Wake Lock.", error);
    }
  }

  function showInstallGuide() {
    cancelTopicCompletionSequence();
    if (isInstalled() || isShortcutSaved()) {
      installOverlay.hidden = true;
      updateInstallButton();
      return;
    }
    const helpText = isInstalled()
      ? "Ya puedes salir del navegador. Se recomienda abrir English Time desde el acceso directo creado en la pantalla de inicio."
      : "En Cloudflare Pages, abre el menú del navegador y elige «Añadir a pantalla de inicio» o «Instalar aplicación».";
    setLocalizedText(installHelp, helpText);
    installAction.hidden = !deferredInstallPrompt;
    installOverlay.hidden = false;
    document.getElementById("close-install").focus();
  }

  function showShortcutReadyMessage() {
    shortcutReady = true;
    try {
      window.localStorage.setItem(shortcutStorageKey, "true");
    } catch (error) {
      console.warn("No se pudo guardar el estado del acceso directo.", error);
    }
    updateInstallButton();
    installOverlay.hidden = true;
  }

  async function triggerInstall() {
    if (!deferredInstallPrompt) {
      showInstallGuide();
      return;
    }
    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        showShortcutReadyMessage();
      } else {
        showInstallGuide();
      }
    } catch (error) {
      console.error("No se pudo iniciar la instalación de English Time.", error);
      setLocalizedText(installHelp, "No se pudo iniciar la instalación. Usa el menú del navegador para añadir English Time a la pantalla de inicio.");
      installOverlay.hidden = false;
    }
  }

  function closeInstallGuide() {
    installOverlay.hidden = true;
    (installButton.hidden ? document.querySelector(".topic-button") : installButton).focus();
  }

  function openMinutes() {
    if (minutesRedemptionPending) {
      return;
    }
    cancelTopicCompletionSequence();
    minutesReturnFocus = document.activeElement;
    const availableMinutes = window.EnglishTimeRewards.readSettings().availableMinutes;
    minutesBalance.textContent = `${availableMinutes} min`;
    const helpText = availableMinutes
      ? "Son los minutos negociables para acordar con Papá o Mamá un tiempo limitado de diversión."
      : "Completa un juego para ganar minutos de diversión libre.";
    setLocalizedText(minutesHelp, helpText);
    minutesStatus.textContent = "";
    redeemForm.hidden = true;
    parentRedeemTrigger.hidden = availableMinutes === 0;
    redeemButton.disabled = availableMinutes === 0;
    closeMinutesButton.disabled = false;
    minutesRedemptionAnimation.hidden = true;
    minutesRedemptionSummary.hidden = true;
    document.querySelector(".minutes-card").classList.remove("is-redeemed", "is-redeeming");
    minutesOverlay.hidden = false;
    if (availableMinutes) {
      parentRedeemTrigger.focus();
    } else {
      closeMinutesButton.focus();
    }
  }

  function closeMinutes() {
    if (minutesRedemptionPending) {
      return;
    }
    minutesOverlay.hidden = true;
    if (minutesReturnFocus && document.contains(minutesReturnFocus)) {
      minutesReturnFocus.focus();
    }
  }

  redeemForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const earnedMinutes = window.EnglishTimeRewards.readSettings().availableMinutes;
    if (!earnedMinutes) {
      setLocalizedText(minutesStatus, "No hay minutos para canjear.");
      return;
    }
    if (!window.EnglishTimeRewards.resetAvailableMinutes()) {
      setLocalizedText(minutesStatus, "No se pudo descontar el saldo. Inténtalo otra vez.");
      return;
    }
    window.EnglishTimeRewards.resetGameProgress();
    resetNumberPracticeLevels();
    updateGameProgression();
    updateMinutesCounter();
    minutesRedemptionPending = true;
    closeMinutesButton.disabled = true;
    redeemButton.disabled = true;
    redeemForm.hidden = true;
    parentRedeemTrigger.hidden = true;
    const minutesCard = document.querySelector(".minutes-card");
    minutesCard.classList.remove("is-redeemed");
    minutesCard.classList.add("is-redeeming");
    minutesRedemptionAnimation.hidden = false;
    minutesRedemptionCost.textContent = "−0";
    minutesRedemptionRemaining.textContent = `${earnedMinutes} min`;
    minutesRedemptionCountdown.textContent = "3";
    minutesBalance.textContent = `${earnedMinutes} min`;
    setLocalizedText(minutesHelp, "Restando {minutes} min…", {
      minutes: earnedMinutes
    });
    minutesStatus.textContent = "";
    const startedAt = window.performance.now();
    const animateRedemption = (timestamp) => {
      if (!minutesRedemptionPending) {
        return;
      }
      const progress = Math.min((timestamp - startedAt) / parentRedemptionDurationMs, 1);
      const countdown = progress < 0.34
        ? 3
        : progress < 0.67
          ? 2
          : progress < 1
            ? 1
            : 0;
      const remaining = progress === 1
        ? 0
        : Math.max(0, Math.ceil(earnedMinutes * (1 - progress)));
      const redeemed = earnedMinutes - remaining;
      minutesBalance.textContent = `${remaining} min`;
      minutesRedemptionCost.textContent = `−${redeemed}`;
      minutesRedemptionRemaining.textContent = `${remaining} min`;
      minutesRedemptionCountdown.textContent = String(countdown);
      if (progress < 1) {
        minutesRedemptionFrame = window.requestAnimationFrame(animateRedemption);
        return;
      }
      minutesRedemptionFrame = 0;
      minutesRedemptionPending = false;
      closeMinutesButton.disabled = false;
      minutesCard.classList.remove("is-redeeming");
      minutesCard.classList.add("is-redeemed");
      setLocalizedText(minutesRedeemedPoints, "Puntos canjeados: {points}", {
        points: earnedMinutes
      });
      minutesRedemptionSummary.hidden = false;
      setLocalizedText(minutesHelp, "Canje completado.");
      closeMinutesButton.focus();
    };
    minutesRedemptionFrame = window.requestAnimationFrame(animateRedemption);
  });

  window.addEventListener("english-time:game-outcome", showGameOutcome);
  window.addEventListener("english-time:mistakes-changed", updateMistakesCounter);
  mistakesCounter.addEventListener("animationend", (event) => {
    if (event.target === mistakesCounter && event.animationName === "life-loss") {
      mistakesCounter.classList.remove("is-life-lost");
    }
  });
  window.addEventListener("english-time:practice-unlocked", (event) => {
    updateGameProgression();
    homePracticeStatus.hidden = true;
  });
  window.addEventListener("english-time:game-progress-changed", (event) => {
    if (event.detail && event.detail.reset) {
      resetNumberPracticeLevels();
    }
    updateGameProgression();
  });
  window.addEventListener("english-time:settings-changed", updateMinutesCounter);
  window.addEventListener("english-time:settings-changed", updateGameProgression);
  window.addEventListener("english-time:settings-changed", updateParentAccess);
  window.addEventListener("english-time:settings-changed", () => syncDashboardMusic());
  window.addEventListener("english-time:parent-settings-changed", () => {
    updateParentAccess();
    updateGameProgression();
  });
  window.addEventListener("english-time:storage-error", (event) => {
    const error = event.detail && event.detail.error;
    setLocalizedText(homePracticeStatus, "No se pudo guardar el progreso: {error}.", {
      error: error ? error.message : "error de almacenamiento"
    });
    homePracticeStatus.hidden = false;
  });
  window.addEventListener("storage", updateMinutesCounter);
  window.addEventListener("storage", updateGameProgression);
  window.addEventListener("storage", updateParentAccess);
  window.addEventListener("storage", () => syncDashboardMusic());
  languageCurrentButton.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = !languageOptions.hidden;
    languageOptions.hidden = isOpen;
    languageSelector.classList.toggle("is-open", !isOpen);
    languageCurrentButton.setAttribute("aria-expanded", String(!isOpen));
  });
  languageOptions.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => setInterfaceLanguage(button.dataset.language));
  });
  document.addEventListener("click", (event) => {
    if (!languageSelector.contains(event.target)) {
      closeLanguageMenu();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !languageOptions.hidden) {
      closeLanguageMenu();
      languageCurrentButton.focus();
    }
  });
  pwaUpdateButton.addEventListener("click", activatePwaUpdate);
  parentSettingsTrigger.addEventListener("click", openParentSettings);
  document.getElementById("close-parent-settings").addEventListener("click", closeParentSettings);
  parentSettingsForm.addEventListener("submit", saveParentSettings);
  previousTopicButton.addEventListener("click", () => moveSelectedTopic(-1));
  nextTopicButton.addEventListener("click", () => moveSelectedTopic(1));
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installAction.hidden = false;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      requestScreenWakeLock();
      syncDashboardMusic();
    } else {
      cancelTopicCompletionSequence();
      window.EnglishTimeRewards.stopFeedback();
      pauseDashboardMusic();
      releaseScreenWakeLock();
    }
  });
  window.addEventListener("pagehide", () => {
    cancelTopicCompletionSequence();
    window.EnglishTimeRewards.stopFeedback();
    pauseDashboardMusic();
    releaseScreenWakeLock();
  });
  window.addEventListener("pageshow", requestScreenWakeLock);
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    showShortcutReadyMessage();
  });
  window.addEventListener("resize", updatePracticeConnections);
  homePage.addEventListener("scroll", updatePracticeConnections);
  document.getElementById("close-result-button").addEventListener("click", closeGameOutcome);
  document.getElementById("minutes-counter").addEventListener("click", openMinutes);
  installButton.addEventListener("click", triggerInstall);
  installAction.addEventListener("click", triggerInstall);
  fullscreenAction.addEventListener("click", async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    if (isNativeFullscreenRestrictedDevice()) {
      setLocalizedText(
        installHelp,
        "En móviles y pantallas táctiles estrechas, English Time usa el modo limpio dentro del navegador."
      );
      return;
    }
    if (!document.documentElement.requestFullscreen) {
      setLocalizedText(installHelp, "Este navegador no permite activar pantalla completa. Usa la opción de instalación del menú.");
      return;
    }
    try {
      await document.documentElement.requestFullscreen();
      installOverlay.hidden = true;
    } catch (error) {
      console.error("No se pudo activar la pantalla completa.", error);
      setLocalizedText(installHelp, "No se pudo activar la pantalla completa. Usa el menú del navegador para añadir la app.");
    }
  });
  document.getElementById("close-install").addEventListener("click", closeInstallGuide);
  closeMinutesButton.addEventListener("click", closeMinutes);
  parentRedeemTrigger.addEventListener("click", () => {
    parentRedeemTrigger.hidden = true;
    redeemForm.hidden = false;
    const availableMinutes = window.EnglishTimeRewards.readSettings().availableMinutes;
    setLocalizedText(
      minutesHelp,
      "Papá / Mamá: acuerden con el niño cuándo usará {minutes} min. Pulsa Sí para canjearlos y reiniciar las misiones.",
      { minutes: availableMinutes }
    );
    redeemButton.focus();
  });
  asteroidGameButton.addEventListener("click", startAsteroidGame);
  document.getElementById("asteroid-spend-minute").addEventListener("click", () => {
    if (!activeAsteroidChallenge
      || !["time", "life"].includes(activeAsteroidChallenge.kind)
      || asteroidMinutesExchangePending) {
      return;
    }
    if (window.EnglishTimeRewards.readSettings().availableMinutes < 5) {
      setLocalizedText(asteroidChallengeMessage, "Necesitas 5 minutos para continuar.");
      asteroidSpendMinuteButton.disabled = true;
      return;
    }
    if (!window.EnglishTimeRewards.spendMinutes(5)) {
      setLocalizedText(asteroidChallengeMessage, "No se pudieron descontar 5 minutos. Inténtalo otra vez.");
      return;
    }
    const remainingMinutes = window.EnglishTimeRewards.readSettings().availableMinutes;
    setLocalizedText(asteroidSpendStock, "Stock actual: {minutes} min", {
      minutes: remainingMinutes
    });
    const challenge = activeAsteroidChallenge;
    asteroidMinutesExchangePending = true;
    asteroidChallengeOverlay.classList.add("is-minutes-spending");
    asteroidSpendMinuteButton.classList.add("is-spending");
    asteroidChallengeOverlay.querySelectorAll("button").forEach((button) => {
      button.disabled = true;
    });
    setLocalizedText(asteroidChallengeMessage, "Canjeando 5 min…");
    updateMinutesCounter();
    window.EnglishTimeRewards.playFeedback("correct");
    window.setTimeout(() => {
      if (activeAsteroidChallenge !== challenge) {
        asteroidMinutesExchangePending = false;
        return;
      }
      asteroidMinutesExchangePending = false;
      activeAsteroidChallenge = null;
      asteroidChallengeOverlay.classList.remove("is-minutes-spending");
      asteroidSpendMinuteButton.classList.remove("is-spending");
      asteroidChallengeOverlay.hidden = true;
      if (challenge.kind === "life") {
        challenge.api.addLife();
        setLocalizedText(asteroidGameStatus, "Canjeaste 5 min. +1 vida.");
      } else {
        challenge.api.addTime(60);
        setLocalizedText(asteroidGameStatus, "Canjeaste 5 min. +1 min.");
      }
      asteroidGameStatus.hidden = false;
      window.requestAnimationFrame(() => asteroidGameContainer.focus({ preventScroll: true }));
    }, asteroidMinutesExchangeDurationMs);
  });
  document.getElementById("asteroid-skip-boost").addEventListener("click", () => {
    if (activeAsteroidChallenge && activeAsteroidChallenge.kind === "boost") {
      const challenge = activeAsteroidChallenge;
      activeAsteroidChallenge = null;
      asteroidChallengeOverlay.hidden = true;
      challenge.api.denyBoost();
      window.requestAnimationFrame(() => asteroidGameContainer.focus({ preventScroll: true }));
    }
  });
  document.getElementById("asteroid-end-run").addEventListener("click", () => {
    if (asteroidMinutesExchangePending) {
      return;
    }
    openHome();
  });
  document.getElementById("asteroid-challenge-close").addEventListener("click", () => {
    if (asteroidMinutesExchangePending) {
      return;
    }
    if (!activeAsteroidChallenge) {
      asteroidChallengeOverlay.hidden = true;
      return;
    }
    const challenge = activeAsteroidChallenge;
    activeAsteroidChallenge = null;
    asteroidChallengeOverlay.hidden = true;
    if (challenge.kind === "boost") {
      challenge.api.denyBoost();
      window.requestAnimationFrame(() => asteroidGameContainer.focus({ preventScroll: true }));
    } else {
      openHome();
    }
  });
  document.getElementById("asteroid-retry").addEventListener("click", () => {
    asteroidResult.hidden = true;
    asteroidGameApi.start();
  });
  document.getElementById("asteroid-home").addEventListener("click", openHome);
  document.getElementById("close-asteroid-result").addEventListener("click", openHome);

  document.querySelectorAll(".topic-button[data-section]").forEach((button) => {
    button.addEventListener("click", () => openSection(button.dataset.section));
  });
  games.backpack.button.addEventListener("click", openBackpackGame);
  games.clock.button.addEventListener("click", openClockScannerGame);
  games.seasons.button.addEventListener("click", openSeasonsElevatorGame);
  games.daysDetective.button.addEventListener("click", () => requestGame(games.daysDetective));
  games.monthsDetective.button.addEventListener("click", () => requestGame(games.monthsDetective));
  games.soundMatch.button.addEventListener("click", () => requestGame(games.soundMatch));
  games.alphabetListen.button.addEventListener("click", () => requestGame(games.alphabetListen));
  games.alphabetLetterBlaster.button.addEventListener("click", () => requestGame(games.alphabetLetterBlaster));
  games.numbersPlace.button.addEventListener("click", () => requestGame(games.numbersPlace));
  games.numbersMatch.button.addEventListener("click", () => requestGame(games.numbersMatch));
  normalGameModeButton.addEventListener("click", () => startPendingGame("normal"));
  randomGameModeButton.addEventListener("click", () => startPendingGame("random"));
  hardGameModeButton.addEventListener("click", () => startPendingGame("hard"));
  document.getElementById("close-game-mode").addEventListener("click", closeGameMode);
  backButton.addEventListener("click", openHome);
  document.getElementById("close-detail").addEventListener("click", closeDetail);
  document.getElementById("repeat-button").addEventListener("click", () => {
    if (pendingAudioGestureRetry) {
      const retry = pendingAudioGestureRetry;
      pendingAudioGestureRetry = null;
      retry();
      return;
    }
    playPracticeItem(currentItems[currentIndex]);
  });
  numberKeypadGrid.querySelectorAll("[data-number-digit]").forEach((button) => {
    button.addEventListener("click", () => appendNumberKeypadDigit(button.dataset.numberDigit));
  });
  numberKeypadDelete.addEventListener("click", deleteNumberKeypadDigit);
  numberKeypadListen.addEventListener("click", listenToNumberKeypad);
  previousButton.addEventListener("click", () => moveDetail(-1));
  nextButton.addEventListener("click", () => moveDetail(1));

  const brandAdminTrigger = document.getElementById("brand-admin-trigger");
  let brandTapCount = 0;
  let brandTapLastTime = 0;
  let brandTapResetTimer = 0;

  function resetBrandTapSequence() {
    brandTapCount = 0;
    brandTapLastTime = 0;
    if (brandTapResetTimer) {
      window.clearTimeout(brandTapResetTimer);
      brandTapResetTimer = 0;
    }
  }

  if (brandAdminTrigger) {
    brandAdminTrigger.addEventListener("click", () => {
      const now = Date.now();
      brandTapCount = brandTapLastTime && now - brandTapLastTime <= 1400
        ? brandTapCount + 1
        : 1;
      brandTapLastTime = now;
      if (brandTapResetTimer) {
        window.clearTimeout(brandTapResetTimer);
      }
      brandTapResetTimer = window.setTimeout(resetBrandTapSequence, 1400);
      if (brandTapCount >= 3) {
        resetBrandTapSequence();
        window.location.assign("admin.html");
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const isTextEntry = target instanceof HTMLElement
      && (target.isContentEditable || target.matches("input, textarea, select"));
    if (event.key.toLowerCase() === "a"
      && !event.altKey
      && !event.ctrlKey
      && !event.metaKey
      && !isTextEntry
      && parentSettingsOverlay.hidden
      && gameModeOverlay.hidden
      && gameResult.hidden
      && minutesOverlay.hidden
      && installOverlay.hidden
      && asteroidChallengeOverlay.hidden
      && !homePage.hidden) {
      event.preventDefault();
      window.location.assign("admin.html");
      return;
    }

    if (!gameModeOverlay.hidden && event.key === "Escape") {
      closeGameMode();
      return;
    }
    if (!gameResult.hidden && event.key === "Escape") {
      closeGameOutcome();
      return;
    }
    if (!parentSettingsOverlay.hidden && event.key === "Escape") {
      closeParentSettings();
      return;
    }
    if (!minutesOverlay.hidden && event.key === "Escape") {
      closeMinutes();
      return;
    }
    if (!installOverlay.hidden && event.key === "Escape") {
      closeInstallGuide();
      return;
    }
    if (!asteroidChallengeOverlay.hidden) {
      if (asteroidMinutesExchangePending) {
        event.preventDefault();
        return;
      }
      if (event.key === "Escape") {
        document.getElementById("asteroid-challenge-close").click();
        return;
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        const controls = [...asteroidChallengeOverlay.querySelectorAll("button:not([hidden]):not(:disabled)")];
        if (controls.length) {
          const currentIndex = controls.indexOf(document.activeElement);
          const direction = event.key === "ArrowRight" ? 1 : -1;
          const nextIndex = currentIndex < 0
            ? (direction > 0 ? 0 : controls.length - 1)
            : (currentIndex + direction + controls.length) % controls.length;
          controls[nextIndex].focus();
          event.preventDefault();
        }
        return;
      }
    }
    if (numberKeypadActive && !detailOverlay.hidden) {
      if (event.key === "Escape") {
        closeDetail();
      } else if (event.key === "Backspace" || event.key === "Delete") {
        deleteNumberKeypadDigit();
      } else if (/^[0-9]$/.test(event.key)) {
        appendNumberKeypadDigit(event.key);
      } else if (event.key === "Enter") {
        listenToNumberKeypad();
      }
      if (event.key !== "Escape") {
        event.preventDefault();
      }
      return;
    }
    if (detailOverlay.hidden) {
      return;
    }
    if (event.key === "Escape") {
      closeDetail();
    } else if (event.key === "ArrowLeft") {
      moveDetail(-1);
    } else if (event.key === "ArrowRight") {
      moveDetail(1);
    }
  });

  try {
    const storedTopic = window.localStorage.getItem("english-time-selected-topic-v1");
    selectedTopic = Object.prototype.hasOwnProperty.call(sectionTitles, storedTopic) ? storedTopic : "greetings";
  } catch (error) {
    selectedTopic = "greetings";
    console.error("No se pudo leer el tema seleccionado.", error);
  }
  updateStaticTranslations();
  updateMinutesCounter();
  updateInstallButton();
  updateParentAccess();
  updateGameProgression();
  syncDashboardMusic();
  requestScreenWakeLock();
  scheduleDashboardIntroCollapse();
  if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
    const pwaReloadKey = `english-time-pwa-reloaded-${pwaVersion}`;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      try {
        if (!window.sessionStorage.getItem(pwaReloadKey)) {
          window.sessionStorage.setItem(pwaReloadKey, "1");
          window.location.reload();
        }
      } catch (error) {
        console.warn("No se pudo recargar la PWA después de una actualización.", error);
      }
    });
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
        .then((registration) => {
          pwaRegistration = registration;
          if (registration.waiting && navigator.serviceWorker.controller) {
            showPwaUpdateAvailable(registration.waiting);
          }
          registration.addEventListener("updatefound", () => {
            const installingWorker = registration.installing;
            if (!installingWorker) {
              return;
            }
            installingWorker.addEventListener("statechange", () => {
              if (installingWorker.state === "installed"
                && navigator.serviceWorker.controller) {
                showPwaUpdateAvailable(registration.waiting || installingWorker);
              }
            });
          });
          return registration.update();
        })
        .catch((error) => {
          console.error("No se pudo registrar el Service Worker.", error);
        });
    });
  }
  window.EnglishTimeApp = Object.freeze({
    playWord,
    playNumber,
    playLetter,
    playSpeech,
    stopPlayback,
    createTimeArc,
    createGreetingCue,
    translate
  });
})();
