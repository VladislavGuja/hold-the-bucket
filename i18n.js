"use strict";

const LANGUAGES = ["ro", "ru", "en", "es"];
const TEXT = {
  leftControl: ["Înclină spre stânga", "Наклон влево", "Lean left", "Inclinar a la izquierda"],
  rightControl: ["Înclină spre dreapta", "Наклон вправо", "Lean right", "Inclinar a la derecha"],
  gameTitle: ["Ține găleata", "Удержи ведро", "Hold the Bucket", "Sujeta el cubo"],
  languageRo: ["Română", "Румынский", "Romanian", "Rumano"],
  languageRu: ["Rusă", "Русский", "Russian", "Ruso"],
  languageEn: ["Engleză", "Английский", "English", "Inglés"],
  languageEs: ["Spaniolă", "Испанский", "Spanish", "Español"],
  delivery: ["Livrări în cartier", "Доставка по району", "Neighborhood deliveries", "Entregas en el barrio"],
  tagline: ["Ține găleata în echilibru și du apa până la client.", "Удержи ведро и донеси воду до клиента.", "Balance the bucket and deliver the water.", "Mantén el equilibrio y entrega el agua."],
  play: ["Joacă", "Играть", "Play", "Jugar"],
  resume: ["Continuă", "Продолжить", "Continue", "Continuar"],
  choose: ["Alege nivelul", "Выбор уровня", "Choose a level", "Elegir nivel"],
  menu: ["Meniu", "Меню", "Menu", "Menú"],
  pause: ["Pauză", "Пауза", "Pause", "Pausa"],
  restart: ["Reîncepe", "Начать заново", "Restart", "Reiniciar"],
  retry: ["Reîncearcă", "Повторить", "Try again", "Reintentar"],
  next: ["Nivelul următor", "Следующий уровень", "Next level", "Siguiente nivel"],
  results: ["Vezi rezultatele", "Результаты", "See results", "Ver resultados"],
  ready: ["Disponibil", "Доступен", "Available", "Disponible"],
  locked: ["Blocat", "Закрыт", "Locked", "Bloqueado"],
  deliveries: ["{count} din 5 livrări", "{count} из 5 доставок", "{count} of 5 deliveries", "{count} de 5 entregas"],
  completed: ["Ai terminat toate cele cinci livrări.", "Все пять доставок выполнены.", "You finished all five deliveries.", "Completaste las cinco entregas."],
  water: ["Apă", "Вода", "Water", "Agua"],
  difficulty: ["Dificultate", "Сложность", "Difficulty", "Dificultad"],
  easy: ["Ușor", "Легко", "Easy", "Fácil"],
  normal: ["Normal", "Обычно", "Normal", "Normal"],
  hard: ["Greu", "Сложно", "Hard", "Difícil"],
  language: ["Limbă", "Язык", "Language", "Idioma"],
  sound: ["Sunet", "Звук", "Sound", "Sonido"],
  muted: ["Sunet oprit", "Без звука", "Muted", "Silenciado"],
  gauge: ["Indicator de echilibru", "Индикатор равновесия", "Balance gauge", "Medidor de equilibrio"],
  acceptGauge: ["OK", "ОК", "OK", "Aceptar"],
  declineGauge: ["Bine, joc fără trișat", "Ладно, сыграю без читов", "Fine, I will play without cheats", "Vale, juego sin trucos"],
  controls: ["Comenzi", "Управление", "Controls", "Controles"],
  balance: ["Echilibru", "Равновесие", "Balance", "Equilibrio"],
  duck: ["Apleacă-te", "Пригнись", "Duck", "Agáchate"],
  bump: ["Ai lovit obstacolul!", "Ты задел препятствие!", "You hit the obstacle!", "¡Chocaste con el obstáculo!"],
  duckHint: ["Ține S · Apleacă-te", "Удерживай S, чтобы пригнуться", "Hold S to duck", "Mantén S para agacharte"],
  steerHint: ["A / D · Ține găleata dreaptă", "A / D · Держи ведро ровно", "A / D · Keep the bucket level", "A / D · Mantén el cubo recto"],
  leanLeft: ["Te înclini spre stânga · Corectează cu D", "Наклон влево · Нажми D", "Leaning left · Correct with D", "Inclinación a la izquierda · Corrige con D"],
  leanRight: ["Te înclini spre dreapta · Corectează cu A", "Наклон вправо · Нажми A", "Leaning right · Correct with A", "Inclinación a la derecha · Corrige con A"],
  windLeft: ["Rafală spre stânga · Corectează cu D", "Порыв влево · Нажми D", "Gust to the left · Correct with D", "Ráfaga hacia la izquierda · Corrige con D"],
  windRight: ["Rafală spre dreapta · Corectează cu A", "Порыв вправо · Нажми A", "Gust to the right · Correct with A", "Ráfaga hacia la derecha · Corrige con A"],
  climb: ["Urcare automată", "Автоматический подъём", "Automatic climb", "Subida automática"],
};

const LEVEL_TEXT = {
  ru: [
    ["Первый клиент", "Донеси воду соседу, который моет машину.", "Научись держать равновесие и пригибаться."],
    ["Цветы на балконе", "Помоги соседке полить цветы на балконе.", "Перебегай по прилавкам и пригибайся под навесами."],
    ["Перерыв на стройке", "Донеси воду рабочему у лесов.", "Ямы и перепады высоты требуют мягкой посадки."],
    ["Лёд для киоска", "Принеси воду в киоск с мороженым.", "Чередуй наклоны, подъёмы и восстановление равновесия."],
    ["Последний чай", "Донеси воду соседу с чайником.", "Примени всё, чему научился, до наступления вечера."],
  ],
  en: [
    ["First Customer", "Bring water to the neighbor washing his car.", "Learn to balance and duck under the first scaffold."],
    ["Balcony Flowers", "Help the neighbor water her balcony flowers.", "Cross the stalls and duck under their awnings."],
    ["Construction Break", "Bring water to the worker by the scaffolding.", "Potholes and changes in height call for soft landings."],
    ["Ice for the Kiosk", "Bring water to the ice cream stand.", "Duck, climb, and regain your balance in quick succession."],
    ["One Last Tea", "Bring water to the neighbor with the kettle.", "Put it all together before evening falls."],
  ],
  es: [
    ["El primer cliente", "Lleva agua al vecino que lava su coche.", "Aprende a equilibrarte y pasa bajo el primer andamio."],
    ["Flores en el balcón", "Ayuda a la vecina a regar sus flores.", "Cruza los puestos y agáchate bajo los toldos."],
    ["Pausa en la obra", "Lleva agua al trabajador del andamio.", "Los baches y desniveles requieren aterrizajes suaves."],
    ["Hielo para el quiosco", "Lleva agua al puesto de helados.", "Agáchate, sube y recupera el equilibrio en poco tiempo."],
    ["El último té", "Lleva agua al vecino que tiene la tetera.", "Combina todas las maniobras antes del anochecer."],
  ],
};

const FINISH_LINES = {
  ro: [
    ["Cât să te mai aștept cu apa asta? Aproape se spăla singură mașina.",
      "Ce să fac cu picătura asta? S-o dau la vrăbii?",
      "Bună idee. Asfaltul era mai murdar decât mașina."],
    ["În sfârșit! Mușcatele începuseră să caute singure apă.",
      "Cu atâta apă ud o frunză. Restul le las pe mâine?",
      "Ai udat trotuarul. Florile sunt un etaj mai sus."],
    ["Mă bucur că ai ajuns. Mai aveam puțin și săpam o fântână.",
      "Găleata are certificat de apă sau doar promisiuni?",
      "Betonul e tare, știu. Nu trebuia să verifici cu fruntea."],
    ["La fix. Înghețata era pe punctul de a deveni supă.",
      "Cu picătura asta răcesc lingurița. Aparatul mai așteaptă.",
      "Pentru cascadorii dau o cupă. Pentru apă, mai încearcă."],
    ["Așa întârzii tu la ceai? Am avut timp să cresc și menta.",
      "Facem ceai sau doar clătim ceainicul?",
      "Ia loc. Se pare că oricum aveai nevoie de o pauză."],
  ],
  ru: [
    ["Ну наконец-то. Машина уже почти сама помылась.",
      "И что мне с этой каплей? Воробьёв напоить?",
      "Хорошая идея. Асфальт и правда грязнее машины."],
    ["Наконец-то! Герань уже сама стала искать воду.",
      "Этого хватит на один лист. Остальные подождут до завтра?",
      "Тротуар ты полил. Цветы на этаж выше."],
    ["Рад, что ты пришёл. Я уже почти выкопал колодец.",
      "В ведре вода или одни обещания?",
      "Да, бетон твёрдый. Лбом проверять не обязательно."],
    ["Как раз вовремя. Мороженое чуть не стало супом.",
      "Этим я охлажу ложечку. Аппарат ещё подождёт.",
      "За трюк дам шарик. За водой придётся сходить снова."],
    ["Ты всегда так опаздываешь к чаю? Я успел вырастить мяту.",
      "Чай завариваем или только чайник ополоснём?",
      "Присядь. Похоже, тебе всё равно нужна передышка."],
  ],
  en: [
    ["What took you so long? The car nearly washed itself.",
      "What am I meant to do with that drop? Give it to the sparrows?",
      "Good call. The pavement was dirtier than the car."],
    ["Finally! The geraniums were starting to look for water themselves.",
      "That'll water one leaf. Shall I do the rest tomorrow?",
      "You watered the pavement. The flowers are one floor up."],
    ["Glad you made it. I was about to dig a well.",
      "Is there water in that bucket, or just promises?",
      "Yes, concrete is hard. You didn't have to check with your forehead."],
    ["Just in time. The ice cream was about to turn into soup.",
      "That'll cool the spoon. The machine can wait.",
      "A scoop for the stunt. Another trip for the water."],
    ["Always this late for tea? I had time to grow the mint.",
      "Are we making tea or just rinsing the kettle?",
      "Have a seat. Looks like you needed a break anyway."],
  ],
  es: [
    ["¿Cuánto más iba a esperar? El coche casi se lavó solo.",
      "¿Qué hago con esa gota? ¿Se la doy a los gorriones?",
      "Buena idea. La acera estaba más sucia que el coche."],
    ["¡Por fin! Los geranios ya estaban buscando agua por su cuenta.",
      "Con eso riego una hoja. ¿Dejo el resto para mañana?",
      "Has regado la acera. Las flores están un piso más arriba."],
    ["Menos mal que llegas. Ya casi tenía listo el pozo.",
      "¿Ese cubo trae agua o solo promesas?",
      "Sí, el hormigón es duro. No hacía falta comprobarlo con la frente."],
    ["Justo a tiempo. El helado estaba a punto de volverse sopa.",
      "Con esa gota enfrío la cucharilla. La máquina puede esperar.",
      "Una bola por la acrobacia. Para el agua, otro viaje."],
    ["¿Siempre llegas así de tarde al té? Me dio tiempo a cultivar la menta.",
      "¿Hacemos té o solo enjuagamos la tetera?",
      "Siéntate. Parece que te vendría bien un descanso."],
  ],
};

function finishLine(index, language, outcome, attempt) {
  index = LEVELS[index].dialogue ?? index;
  const original = FINISH_LINES[language][index];
  if (outcome === "fall") {
    return attempt % 2 ? EXTRA_FALL_LINES[index][LANGUAGES.indexOf(language)] : original[2];
  }
  const otherLines = MORE_FINISH_LINES[index][outcome];
  const pick = attempt % (otherLines.length + 1);
  return pick === 0 ? original[outcome === "win" ? 0 : 1] :
    otherLines[pick - 1][LANGUAGES.indexOf(language)];
}

function translate(key, language, values = {}) {
  return TEXT[key][LANGUAGES.indexOf(language)].replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

function translateLevel(level, index, language) {
  if (level.names) {
    const base = translateLevel(LEVELS[level.dialogue], level.dialogue, language);
    return { ...base, title: level.names[LANGUAGES.indexOf(language)],
      lesson: level.lessons[LANGUAGES.indexOf(language)] };
  }
  if (language === "ro") return level;
  const [title, goal, lesson] = LEVEL_TEXT[language][index];
  return { title, goal, lesson };
}







const SETTINGS_QUIPS = {
  gaugePrompt: [
    ["Vrei și roți ajutătoare la găleată?", "К ведру ещё и боковые колёсики?", "Want training wheels for the bucket, too?", "¿Le ponemos rueditas al cubo también?"],
    ["Curajos. Ai cerut ajutor înainte să se verse prima picătură.", "Смело. Просишь помощи ещё до первой капли.", "Bold move. Asking for help before spilling a single drop.", "Valiente. Pides ayuda antes de derramar una sola gota."],
    ["Pentru jucători neserioși. Evident. 😉", "Для несерьёзных игроков. Ну конечно. 😉", "For unserious players. Obviously. 😉", "Para jugadores poco serios. Obviamente. 😉"],
  ],
  gaugeOff: [
    ["Fără indicator. În sfârșit, te uiți pe unde alergi.", "Без индикатора. Наконец-то посмотришь, куда бежишь.", "No gauge. Finally, you can look where you are going.", "Sin medidor. Por fin puedes mirar por dónde corres."],
    ["Indicator oprit. Data viitoare poți da vina pe trotuar.", "Индикатор выключен. Теперь можно винить тротуар.", "Gauge off. Next time, blame the pavement.", "Medidor desactivado. La próxima vez, échale la culpa a la acera."],
    ["Ai renunțat la ajutor. Găleata nu pare impresionată.", "Ты отказался от помощи. Ведро не впечатлено.", "You turned off the help. The bucket looks unimpressed.", "Has quitado la ayuda. El cubo no parece impresionado."],
  ],
  easy: [
    ["Ușor. Îi trimitem gropii un mesaj să se dea la o parte.", "Легко. Попросим яму отойти в сторону.", "Easy. We will ask the pothole to step aside.", "Fácil. Le pediremos al bache que se aparte."],
    ["Ușor. Sunăm clientul să-i spunem că te descurci de minune.", "Легко. Позвоним клиенту и скажем, что ты отлично справляешься.", "Easy. We will call the customer and tell them you are doing great.", "Fácil. Llamaremos al cliente para decirle que lo estás haciendo genial."],
    ["Ușor. Dacă verși apa, spunem că udai florile.", "Легко. Если прольёшь воду, скажем, что поливал цветы.", "Easy. If you spill the water, we will say you were watering the flowers.", "Fácil. Si derramas agua, diremos que estabas regando las flores."],
  ],
  normal: [
    ["Normal. Îndeajuns de greu cât să dai vina pe tastatură.", "Нормально. Достаточно сложно, чтобы винить клавиатуру.", "Normal. Just hard enough to blame the keyboard.", "Normal. Lo bastante difícil como para culpar al teclado."],
    ["Normal. Nici vecinii nu s-au hotărât dacă să te aplaude.", "Нормально. Соседи ещё не решили, стоит ли аплодировать.", "Normal. The neighbors still have not decided whether to clap.", "Normal. Los vecinos aún no han decidido si aplaudir."],
    ["Normal. Alegerea celor care citesc tot meniul și comandă apă.", "Нормально. Выбор тех, кто читает всё меню и заказывает воду.", "Normal. For people who read the whole menu and order water.", "Normal. Para quien lee todo el menú y pide agua."],
  ],
  hard: [
    ["Greu. Nu uita să dai vina pe controller. Joci la tastatură.", "Сложно. Не забудь обвинить геймпад. Ты играешь на клавиатуре.", "Hard. Remember to blame the controller. You are on a keyboard.", "Difícil. Acuérdate de culpar al mando. Estás jugando con teclado."],
    ["Greu. A fost alegerea ta. Ținem să reamintim asta înainte să cazi.", "Сложно. Это был твой выбор. Напоминаем, пока ты не упал.", "Hard. This was your choice. We thought we would remind you before you fall.", "Difícil. Tú lo elegiste. Te lo recordamos antes de que te caigas."],
    ["Greu. Clientul a comandat apă, tu ai comandat suferință.", "Сложно. Клиент заказал воду, а ты заказал страдания.", "Hard. The customer ordered water. You ordered suffering.", "Difícil. El cliente pidió agua. Tú pediste sufrimiento."],
  ],
};

function settingsQuip(group, index, language) {
  const original = SETTINGS_QUIPS[group];
  const extras = MORE_SETTINGS_QUIPS[group];
  const pick = index % (original.length + extras.length);
  const line = pick < original.length ? original[pick] : extras[pick - original.length];
  return line[LANGUAGES.indexOf(language)];
}

const MORE_SETTINGS_QUIPS = {
  gaugePrompt: [
    ["Să punem și o săgeată care arată unde e găleata?", "Ещё стрелку над ведром поставить?", "Shall we add an arrow pointing out the bucket, too?", "¿Ponemos también una flecha que señale el cubo?"],
    ["Perfect. Acum avem nevoie doar de cineva care să apese tastele.", "Прекрасно. Осталось найти того, кто нажмёт клавиши.", "Perfect. Now we just need someone to press the keys.", "Perfecto. Ahora solo falta alguien que pulse las teclas."],
    ["Ai cerut bord de avion pentru un drum până la vecin.", "Ты попросил кабину пилота для похода к соседу.", "You asked for a cockpit to cross the street.", "Has pedido una cabina de avión para cruzar la calle."],
    ["Îți punem și GPS pe genunchi?", "И GPS на колени поставить?", "Want GPS for your knees as well?", "¿También quieres GPS para las rodillas?"],
    ["E o găleată. Dar sigur, hai să chemăm turnul de control.", "Это ведро. Но ладно, позовём диспетчера.", "It is a bucket. But sure, call air traffic control.", "Es un cubo. Pero sí, llama a la torre de control."],
    ["Bifează aici dacă preferi să te judece o liniuță.", "Отметь, если хочешь, чтобы тебя судила полоска.", "Check this if you would rather be judged by a needle.", "Marca esto si prefieres que te juzgue una aguja."],
    ["Fără grijă. Liniuța nu le spune vecinilor.", "Не переживай. Полоска соседям не расскажет.", "Relax. The needle will not tell the neighbors.", "Tranquilo. La aguja no se lo contará a los vecinos."],
  ],
  gaugeOff: [
    ["Ai stins indicatorul. Găleata n-a semnat nimic.", "Индикатор выключен. Ведро ничего не подписывало.", "Gauge off. The bucket signed nothing.", "Medidor apagado. El cubo no ha firmado nada."],
    ["Curajul nu ține apă, dar arată bine în meniu.", "Храбрость воду не держит, зато красиво смотрится в меню.", "Courage does not hold water, but it looks good in the menu.", "El valor no retiene agua, pero queda bien en el menú."],
    ["Acum citești din mers. La propriu.", "Теперь читай движения. Буквально.", "Now you have to read the room. The room is a street.", "Ahora te toca leer el ambiente. El ambiente es una calle."],
    ["Fără instrumente de bord. O să ne bazăm pe genunchii tăi.", "Приборов нет. Положимся на твои колени.", "No instruments. We are putting our faith in your knees.", "Sin instrumentos. Confiamos en tus rodillas."],
    ["Demisia liniuței a fost acceptată.", "Отставка полоски принята.", "The needle’s resignation has been accepted.", "Hemos aceptado la dimisión de la aguja."],
    ["Ai scos ajutorul înainte să scoți apa. Bun început.", "Убрал помощь раньше, чем расплескал воду. Хорошее начало.", "You got rid of the help before losing the water. Good start.", "Has quitado la ayuda antes de perder el agua. Buen comienzo."],
    ["Acum singurul tău indicator e cât de speriat arată omul.", "Теперь твой индикатор — испуг на лице бегуна.", "Your only gauge now is how terrified the runner looks.", "Tu único indicador ahora es la cara de pánico del corredor."],
  ],
  easy: [
    ["Ușor. Asfaltul a promis că se poartă frumos.", "Легко. Асфальт обещал хорошо себя вести.", "Easy. The pavement promised to behave.", "Fácil. El asfalto ha prometido portarse bien."],
    ["Ușor. Coloana sonoră ține loc de galerie.", "Легко. Саундтрек будет за группу поддержки.", "Easy. The soundtrack doubles as your cheering section.", "Fácil. La música hará de público."],
    ["Ușor. Găleata are grijă de tine. Se presupunea că e invers.", "Легко. Ведро заботится о тебе. Вообще-то должно было быть наоборот.", "Easy. The bucket takes care of you. It was meant to be the other way around.", "Fácil. El cubo cuida de ti. Se suponía que era al revés."],
    ["Ușor. Încercăm întâi cu apă, apoi poate și cu responsabilitate.", "Легко. Сначала вода, потом, может быть, ответственность.", "Easy. Water first. Responsibility can wait.", "Fácil. Primero el agua. La responsabilidad puede esperar."],
    ["Ușor. Dacă te împiedici, îi spunem coregrafie.", "Легко. Споткнёшься — назовём это хореографией.", "Easy. If you trip, we will call it choreography.", "Fácil. Si tropiezas, lo llamaremos coreografía."],
    ["Ușor. Nici nu trebuie să explici găleții ce faci.", "Легко. Ведру даже не надо объяснять, что ты делаешь.", "Easy. You do not even have to explain yourself to the bucket.", "Fácil. Ni siquiera tienes que dar explicaciones al cubo."],
    ["Ușor. Primul obstacol și-a luat zi liberă. Celelalte încă negociază.", "Легко. Первое препятствие взяло выходной. Остальные торгуются.", "Easy. The first obstacle took the day off. The others are negotiating.", "Fácil. El primer obstáculo se ha tomado el día libre. Los demás negocian."],
  ],
  normal: [
    ["Normal. Găleata e plină. Entuziasmul tău mai vedem.", "Нормально. Ведро полное. За энтузиазм не ручаемся.", "Normal. The bucket is full. Your enthusiasm remains to be seen.", "Normal. El cubo está lleno. Ya veremos tu entusiasmo."],
    ["Normal. Destul de curajos cât să nu alegi Ușor. Destul de prudent cât să eviți Greu.", "Нормально. Смелости хватило отказаться от лёгкого. На сложный — уже нет.", "Normal. Brave enough to skip Easy. Sensible enough to avoid Hard.", "Normal. Valiente para evitar Fácil. Prudente para evitar Difícil."],
    ["Normal. Cartiere ca oricare altele, dacă ignori curierul cu găleata pe cap.", "Нормально. Обычный район, если не смотреть на курьера с ведром на голове.", "Normal. An ordinary neighborhood, if you ignore the courier with a bucket on his head.", "Normal. Un barrio cualquiera, si ignoras al repartidor con un cubo en la cabeza."],
    ["Normal. Conform statisticilor, găleata tot nu știe să frâneze.", "Нормально. По статистике, ведро всё ещё не умеет тормозить.", "Normal. Statistically, the bucket still cannot brake.", "Normal. Según las estadísticas, el cubo sigue sin saber frenar."],
    ["Normal. Dacă merge prost, ai ales exact dificultatea recomandată.", "Нормально. Если всё пойдёт плохо, это и был рекомендуемый режим.", "Normal. If it goes badly, this was the recommended setting.", "Normal. Si sale mal, este era el ajuste recomendado."],
    ["Normal. Un compromis între sete și orgoliu.", "Нормально. Компромисс между жаждой и гордостью.", "Normal. A compromise between thirst and pride.", "Normal. Un compromiso entre la sed y el orgullo."],
    ["Normal. Găleata n-a votat, dar am trecut-o de acord.", "Нормально. Ведро не голосовало. Записали, что оно согласно.", "Normal. The bucket did not vote. We marked it as agreed.", "Normal. El cubo no votó. Lo hemos apuntado como conforme."],
  ],
  hard: [
    ["Greu. Găleata a aflat că te crezi mai deștept decât gravitația.", "Сложно. Ведро узнало, что ты считаешь себя умнее гравитации.", "Hard. The bucket heard you think you are smarter than gravity.", "Difícil. El cubo se ha enterado de que te crees más listo que la gravedad."],
    ["Greu. Vecinii au scos scaunele pe balcon. Poți începe.", "Сложно. Соседи вынесли стулья на балкон. Начинай.", "Hard. The neighbors have brought chairs onto the balcony. You may begin.", "Difícil. Los vecinos han sacado sillas al balcón. Puedes empezar."],
    ["Greu. Apa are două ieșiri de urgență. Una pe fiecare parte.", "Сложно. У воды два аварийных выхода. По одному с каждой стороны.", "Hard. The water has two emergency exits. One on each side.", "Difícil. El agua tiene dos salidas de emergencia. Una a cada lado."],
    ["Greu. Ți-am fi dat o plasă de siguranță, dar o spală clientul.", "Сложно. Мы бы дали страховочную сетку, но клиент её стирает.", "Hard. We would give you a safety net, but the customer is washing it.", "Difícil. Te daríamos una red de seguridad, pero el cliente la está lavando."],
    ["Greu. Gropile au fost informate că îți plac provocările.", "Сложно. Ямам сообщили, что ты любишь испытания.", "Hard. The potholes have been informed that you enjoy a challenge.", "Difícil. Hemos avisado a los baches de que te gustan los retos."],
    ["Greu. Ai apă pe cap și planuri mari. Să vedem ce cade întâi.", "Сложно. На голове вода, в голове амбиции. Посмотрим, что упадёт первым.", "Hard. Water on your head and big plans. Let us see which goes first.", "Difícil. Agua en la cabeza y grandes planes. Veamos qué cae primero."],
    ["Greu. Butonul de reîncercare e foarte bine odihnit.", "Сложно. Кнопка повтора отлично отдохнула.", "Hard. The retry button is feeling very well rested.", "Difícil. El botón de reintentar está muy descansado."],
  ],
};
const MORE_FINISH_LINES = [
  {
    win: [
      ["Ai adus apa! Mai lipsește doar să găsim mașina sub noroi.", "Воду принёс! Осталось найти машину под грязью.", "You brought the water! Now we just have to find the car under the mud.", "¡Has traído el agua! Solo falta encontrar el coche debajo del barro."],
      ["Ai ajuns. Tocmai mă gândeam s-o las să se spele la prima ploaie.", "Ты пришёл. Я уже думал дождаться дождя.", "You made it. I was about to leave the car out for the next rain.", "Has llegado. Estaba a punto de dejar que el coche se lavara con la próxima lluvia."],
      ["Bine, ai salvat mașina. Oricum era rândul ei la duș.", "Машина спасена. Всё равно ей пора было в душ.", "Fine, you saved the car. It was overdue for a shower anyway.", "Vale, has salvado el coche. Ya le tocaba una ducha."],
    ],
    low: [
      ["E suficientă pentru o oglindă. Pe ce parte vrei să rămână murdară?", "Хватит на одно зеркало. Какое оставить грязным?", "Enough for one mirror. Which side should I leave dirty?", "Da para un retrovisor. ¿Qué lado dejo sucio?"],
      ["Cred că ai spălat mai mult din drum decât pot eu spăla din mașină.", "Ты, похоже, помыл больше дороги, чем я теперь помою машины.", "I think you washed more of the street than I can wash of the car.", "Creo que has lavado más calle de lo que yo podré lavar de coche."],
      ["Să-i spun mașinii că a fost doar o degustare?", "Сказать машине, что это была дегустация?", "Should I tell the car it was just a sample?", "¿Le digo al coche que solo era una muestra?"],
    ],
  },
  {
    win: [
      ["Uite, au supraviețuit florile. Vecina de la trei o să fie dezamăgită.", "Цветы выжили. Соседка с третьего будет разочарована.", "The flowers survived. The neighbor on the third floor will be disappointed.", "Las flores han sobrevivido. La vecina del tercero se va a decepcionar."],
      ["Bun. Acum pot să le ud înainte să înceapă să ceară chirie.", "Отлично. Успею полить их, пока они не потребовали арендную плату.", "Good. I can water them before they start asking for rent.", "Bien. Puedo regarlas antes de que empiecen a pedirme alquiler."],
      ["Ai adus apa la timp. Cactusul era singurul optimist de aici.", "Вода вовремя. Кактус тут был единственным оптимистом.", "Right on time. The cactus was the only optimist up here.", "Justo a tiempo. El cactus era el único optimista aquí arriba."],
    ],
    low: [
      ["Cu asta pot uda eticheta ghiveciului. Planta rămâne în așteptare.", "Этим можно полить этикетку. Растение подождёт.", "I can water the label with that. The plant will have to wait.", "Con eso puedo regar la etiqueta. La planta tendrá que esperar."],
      ["De ce ai adus o găleată pentru o treabă de pipetă?", "Зачем тащить ведро, если хватило бы пипетки?", "Why bring a bucket for a job a pipette could handle?", "¿Para qué traer un cubo si bastaba un cuentagotas?"],
      ["Alegem o plantă norocoasă sau împărțim picătura în familie?", "Выберем счастливый горшок или разделим каплю на всех?", "Do we pick one lucky plant or split the drop among the family?", "¿Elegimos una planta afortunada o repartimos la gota en familia?"],
    ],
  },
  {
    win: [
      ["E bine. Încă cinci minute și beam din betonieră.", "Хорошо. Ещё пять минут — и пили бы из бетономешалки.", "Good. Five more minutes and we would have been drinking from the cement mixer.", "Bien. Cinco minutos más y habríamos bebido de la hormigonera."],
      ["Iată și apa. Șeful a reușit deja să factureze așteptarea.", "Вот и вода. Начальник уже выставил счёт за ожидание.", "Here is the water. The boss has already billed for the wait.", "Aquí está el agua. El jefe ya ha facturado la espera."],
      ["Mersi. Acum avem tot ce ne trebuie, mai puțin poftă de muncă.", "Спасибо. Теперь есть всё, кроме желания работать.", "Thanks. Now we have everything except the will to work.", "Gracias. Ahora tenemos de todo, menos ganas de trabajar."],
    ],
    low: [
      ["Pot să-mi răcoresc privirea, că gura rămâne uscată.", "Можно освежить взгляд. Во рту всё равно сухо.", "I can refresh the view. My mouth will stay dry.", "Puedo refrescarme la vista. La boca seguirá seca."],
      ["Cu cantitatea asta, cimentul nici nu se simte amenințat.", "С таким количеством цемент даже не почувствует угрозы.", "With that much water, the cement does not even feel threatened.", "Con esa cantidad, ni el cemento se siente amenazado."],
      ["Ai adus apă sau ai ținut găleata la umbră cât să pară răcoroasă?", "Ты принёс воду или просто подержал ведро в тени?", "Did you bring water or just leave the bucket in the shade?", "¿Has traído agua o solo has dejado el cubo a la sombra?"],
    ],
  },
  {
    win: [
      ["Bun. Anulăm specialitatea zilei. Înghețată la pahar, de băut.", "Отменяем блюдо дня: питьевое мороженое в стакане.", "Good. We can cancel today’s special: drinkable ice cream.", "Bien. Podemos cancelar el especial del día: helado para beber."],
      ["Ai salvat vanilia. Ciocolata ar vrea să discute despre întârziere.", "Ваниль спасена. Шоколад хочет обсудить опоздание.", "You saved the vanilla. The chocolate would like a word about the delay.", "Has salvado la vainilla. El chocolate quiere hablar del retraso."],
      ["Acum putem răci aparatul. Alibiul pentru înghețata topită era deja pregătit.", "Теперь аппарат можно охладить. Оправдание за растаявшее мороженое уже готово.", "We can cool the machine now. I already had an excuse for the melted ice cream.", "Ya podemos enfriar la máquina. Tenía lista la excusa para el helado derretido."],
    ],
    low: [
      ["Apa asta e la fel de solidă ca planul tău. Facem din nou livrarea?", "Воды примерно столько же, сколько было плана. Доставку повторим?", "There is about as much water as there was planning. Another delivery?", "Hay tanta agua como planificación. ¿Repetimos la entrega?"],
      ["I-aș pune la aparat, dar întâi trebuie s-o găsesc.", "Залила бы в аппарат, но сперва надо её найти.", "I would put it in the machine, if I could find it.", "La echaría en la máquina, si pudiera encontrarla."],
      ["Perfect. Putem face înghețată cu aromă de găleată goală.", "Отлично. Сделаем мороженое со вкусом пустого ведра.", "Perfect. Empty-bucket flavor it is.", "Perfecto. Hoy toca sabor a cubo vacío."],
    ],
  },
  {
    win: [
      ["Ai ajuns. Ceaiul va fi fierbinte, spre deosebire de cafeaua pe care am băut-o așteptând.", "Ты пришёл. Чай будет горячим, в отличие от кофе, который я пил в ожидании.", "You made it. The tea will be hot, unlike the coffee I drank while waiting.", "Has llegado. El té estará caliente, no como el café que me tomé esperando."],
      ["Pune găleata jos. Ceainicul nu cere acrobații.", "Опусти ведро. Чайнику акробатика не нужна.", "Put the bucket down. The kettle does not need acrobatics.", "Deja el cubo en el suelo. La tetera no necesita acrobacias."],
      ["Mersi. Am încălzit deja banca, dacă tot a durat.", "Спасибо. Пока ждал, я уже согрел скамейку.", "Thanks. I had time to warm the bench while I waited.", "Gracias. He tenido tiempo de calentar el banco mientras esperaba."],
    ],
    low: [
      ["Pot să fac o cană de intenții bune. Apa lipsește.", "Могу заварить чашку добрых намерений. Воды нет.", "I can brew a cup of good intentions. The water is missing.", "Puedo preparar una taza de buenas intenciones. Falta el agua."],
      ["La câtă apă e aici, trebuie să rup plicul de ceai în patru.", "На столько воды пакетик придётся разрезать на четыре части.", "With that much water, I will have to cut the tea bag into quarters.", "Con esa agua, tendré que cortar la bolsita de té en cuatro."],
      ["N-o pune la fiert încă. Până găsesc cana, se evaporă.", "Пока не кипяти. Испарится, пока я найду кружку.", "Do not boil it yet. It will evaporate before I find the mug.", "No la hiervas aún. Se evaporará antes de que encuentre la taza."],
    ],
  },
];


const EXTRA_FALL_LINES = [
  ["Data viitoare spală mașina. Trotuarul s-a prins deja cum merge.",
    "В следующий раз помой машину. Тротуар уже понял, как это делается.",
    "Next time, wash the car. The pavement has already got the idea.",
    "La próxima vez, lava el coche. La acera ya ha pillado la idea."],
  ["Florile sunt la balcon. Apreciez că ai verificat și parterul.",
    "Цветы на балконе. Спасибо, что проверил и первый этаж.",
    "The flowers are on the balcony. Thanks for checking ground level as well.",
    "Las flores están en el balcón. Gracias por comprobar también la planta baja."],
  ["Dacă voiai o pauză, era suficient să ne ceri un scaun.",
    "Если хотел передохнуть, можно было попросить стул.",
    "If you needed a break, you could have asked for a chair.",
    "Si necesitabas un descanso, podías haber pedido una silla."],
  ["Am cerut apă rece. Nu știam că livrarea include și tumbe.",
    "Я просила холодной воды. Не знала, что в доставку входят кувырки.",
    "I asked for cold water. I did not know the delivery included stunts.",
    "Pedí agua fría. No sabía que la entrega incluía acrobacias."],
  ["Știu că am zis să te faci comod, dar banca e chiar aici.",
    "Я сказал устраиваться поудобнее, но скамейка вот здесь.",
    "I know I said make yourself comfortable. The bench is right here.",
    "Ya sé que te dije que te pusieras cómodo, pero el banco está aquí mismo."],
];
