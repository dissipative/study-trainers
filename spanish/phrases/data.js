// Авторские упражнения, CC0 1.0 https://creativecommons.org/publicdomain/zero/1.0/
// Отбор по бытовым речевым задачам, ориентир — Plan curricular, раздел 5.
// https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/05_funciones_inventario_a1-a2.htm
// https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/05_funciones_inventario_b1-b2.htm
// Уровни приблизительные. Первая форма показывается в тесте, остальные принимаются при вводе.
// ID | ответ | смысл | три отвлекающих варианта | два контекста (русский, испанский)
const phrases = {
A1: [
['obligation','Tengo que/He de/Necesito','мне нужно','Puedo|Quiero|Prefiero','Мне нужно забрать дочь.','_ recoger a mi hija.','Мне нужно оплатить счёт.','_ pagar la factura.'],
['want','Quiero','я хочу','Tengo que|Puedo|Sé','Я хочу выучить испанский.','_ aprender español.','Я хочу заказать кофе.','_ pedir un café.'],
['plan','Voy a/Pienso','я собираюсь','Puedo|Suelo|Tengo que','Я собираюсь поехать в Мадрид.','_ viajar a Madrid.','Я собираюсь позвонить маме.','_ llamar a mi madre.'],
['permission','Puedo/Podría','можно мне?','Debo|Suelo|Tengo que','Можно мне войти?','¿_ pasar?','Можно мне сесть здесь?','¿_ sentarme aquí?'],
['like','Me gusta','мне нравится','Me cuesta|Necesito|Voy a','Мне нравится гулять у моря.','_ pasear junto al mar.','Мне нравится готовить.','_ cocinar.'],
['prefer','Prefiero','я предпочитаю','Sé|Tengo que|Voy a','Я предпочитаю ходить пешком.','_ ir andando.','Я предпочитаю есть дома.','_ comer en casa.'],
['ability','Sé','я умею','Quiero|Voy a|Me gusta','Я умею плавать.','_ nadar.','Я умею играть на гитаре.','_ tocar la guitarra.'],
['request','Puedes/Podrías','можешь?','Quieres|Sueles|Vas a','Можешь говорить помедленнее?','¿_ hablar más despacio?','Можешь мне помочь?','¿_ ayudarme?'],
['time','Tengo tiempo para/Tengo tiempo de','у меня есть время','Me gusta|Tengo que|Suelo','У меня есть время приготовить ужин.','_ preparar la cena.','У меня есть время прогуляться.','_ dar un paseo.'],
['location','Dónde está/Dónde queda/Dónde se encuentra','где находится?','Cómo es|Cuánto cuesta|Cuándo abre','Где находится вокзал?','¿_ la estación de tren?','Где находится аптека?','¿_ la farmacia?'],
['price','Cuánto cuesta/Cuánto vale','сколько стоит?','Dónde está|Cómo es|De quién es','Сколько стоит билет?','¿_ el billete?','Сколько стоит эта куртка?','¿_ esta chaqueta?'],
['clock','A qué hora/Cuándo','во сколько?','Por qué|Con quién|De dónde','Во сколько ты выходишь из дома?','¿_ sales de casa?','Во сколько ты заканчиваешь работу?','¿_ terminas de trabajar?']
],
A2: [
['general','Hay que/Es necesario/Hace falta','нужно всем, без указания лица','Quiero|Suelo|Acabo de','Здесь нужно взять номерок.','Aquí _ coger número.','Чтобы войти, нужно позвонить.','Para entrar _ llamar al timbre.'],
['wish','Me gustaría/Querría/Quisiera/Me encantaría','мне бы хотелось','Tengo que|Suelo|Acabo de','Мне бы хотелось забронировать столик.','_ reservar una mesa.','Мне бы хотелось увидеть квартиру.','_ ver el piso.'],
['recent','Acabo de','я только что','Voy a|Suelo|Tengo que','Я только что приехал.','_ llegar.','Я только что отправил письмо.','_ enviar la carta.'],
['again','Vuelvo a','я снова делаю это','Dejo de|Termino de|Acabo de','Я снова работаю дома.','_ trabajar en casa.','Я снова играю в теннис.','_ jugar al tenis.'],
['stop','He dejado de/Dejé de','я перестал','He empezado a|He vuelto a|Suelo','Я перестал пить кофе.','_ tomar café.','Я перестал ездить на машине.','_ ir en coche.'],
['habit','Suelo','я обычно делаю','Quiero|Acabo de|Voy a','Я обычно завтракаю в восемь.','_ desayunar a las ocho.','Я обычно покупаю хлеб здесь.','_ comprar el pan aquí.'],
['mood','Me apetece/Tengo ganas de','мне хочется','Me cuesta|Acabo de|Debo','Мне хочется выпить чего-нибудь.','_ tomar algo.','Мне хочется пойти на пляж.','_ ir a la playa.'],
['unneeded','No hace falta/No es necesario/No hay que','нет необходимости','Hay que|Es obligatorio|Está prohibido','Платить заранее необязательно.','_ pagar por adelantado.','Записываться заранее необязательно.','_ pedir cita previa.'],
['opinion','Creo que/Pienso que/Me parece que/Opino que','я думаю, что','Sé que|Es evidente que|Es verdad que','Думаю, ты прав.','_ tienes razón.','Думаю, он дома.','_ está en casa.'],
['yet','Todavía no/Aún no','ещё не','Ya|Siempre|A veces','Я ещё не закончил.','_ he terminado.','Мы ещё не поели.','_ hemos comido.'],
['suggest','Qué te parece si/Te parece bien si/Y si/Qué tal si','как насчёт того, чтобы…','Desde cuándo|Por qué|Dónde','Как насчёт того, чтобы встретиться завтра?','¿_ quedamos mañana?','Как насчёт того, чтобы поужинать вне дома?','¿_ cenamos fuera?'],
['convenient','Te viene bien/Te va bien/Te parece bien','тебе удобно?','Te cuesta|Te molesta|Te preocupa','Тебе удобно встретиться в пять?','¿_ quedar a las cinco?','Тебе удобно прийти завтра?','¿_ venir mañana?']
],
B1: [
['duration','Llevo dos años/Llevo ya dos años','я уже два года занимаюсь этим','Estoy|Sigo|Acabé','Я уже два года живу в Валенсии.','_ viviendo en Valencia.','Я уже два года учу испанский.','_ estudiando español.'],
['continue','Sigo/Continúo','я продолжаю','Estoy|Llevo dos horas|Acabé','Я продолжаю искать работу.','_ buscando trabajo.','Я продолжаю ждать ответа.','_ esperando una respuesta.'],
['still','Sigo sin/Continúo sin','я по-прежнему не…','Acabo de|Vuelvo a|He logrado','Я по-прежнему не понимаю этого.','_ entenderlo.','Я всё ещё не могу уснуть.','_ poder dormir.'],
['difficulty','Me cuesta/Me resulta difícil/Me es difícil','мне трудно','Suelo|Me apetece|Me encanta','Мне трудно вставать рано.','_ madrugar.','Мне трудно произносить этот звук.','_ pronunciar este sonido.'],
['forgot','Se me ha olvidado/Se me olvidó/He olvidado/Olvidé/Me he olvidado de/Me olvidé de','я забыл','Me he acordado de|He decidido|Me toca','Я забыл тебе позвонить.','_ llamarte.','Я забыл купить молоко.','_ comprar leche.'],
['empty','Me he quedado sin/Me quedé sin/Ya no tengo','у меня закончилось','Me queda|Todavía tengo|Necesito','У меня разрядился телефон.','_ batería en el móvil.','У меня закончилась наличка.','_ efectivo.'],
['notice','Me he dado cuenta de que/Me di cuenta de que/He notado que/He visto que','я заметил, осознал','Me han dicho que|Supongo que|Dudo que','Я заметил, что не хватает страницы.','_ falta una página.','Я понял, что ошибся.','_ me había equivocado.'],
['reason','Es que/Lo que pasa es que/El caso es que/La cosa es que','дело в том, что','A lo mejor|Por eso|En cambio','Дело в том, что у меня нет машины.','_ no tengo coche.','Дело в том, что я завтра работаю.','_ mañana trabajo.'],
['chance','Puede que/Es posible que/Es probable que/Quizá/Quizás/Tal vez','возможно + subjuntivo','Seguro que|Sé que|Resulta que','Возможно, завтра пойдёт дождь.','_ mañana llueva.','Возможно, мы опоздаем.','_ lleguemos tarde.'],
['hope','Espero que/Ojalá/Ojalá que','надеюсь, что','Dudo que|Me preocupa que|No creo que','Надеюсь, всё пройдёт хорошо.','_ todo salga bien.','Надеюсь, ты скоро поправишься.','_ te mejores pronto.'],
['past','Tuve que/Me tocó','мне пришлось','Quise|Pensaba|Solía','Вчера мне пришлось работать допоздна.','Ayer _ trabajar hasta tarde.','Вчера мне пришлось взять такси.','Ayer _ coger un taxi.'],
['about','Estoy a punto de','я вот-вот…','Acabo de|Me cuesta|Suelo','Я вот-вот выйду.','_ salir.','Я вот-вот закончу.','_ terminar.']
],
B2: [
['knowledge','Que yo sepa/Por lo que sé/Hasta donde sé/Según tengo entendido','насколько мне известно','Por suerte|Sin embargo|Por ejemplo','Насколько мне известно, ничего не изменилось.','_, no ha cambiado nada.','Насколько мне известно, это бесплатно.','_, es gratis.'],
['condition','Siempre que/Con tal de que/A condición de que/Siempre y cuando','при условии, что','A menos que|Sin que|Antes de que','Я помогу, при условии что ты меня предупредишь.','Te ayudaré _ me avises.','Можешь пойти при условии, что вернёшься рано.','Puedes ir _ vuelvas pronto.'],
['unless','A menos que/A no ser que/Salvo que/Excepto que','если только не…','Para que|Con tal de que|Siempre que','Мы выйдем, если только не пойдёт дождь.','Saldremos _ llueva.','Я приду, если только не возникнет проблема.','Iré _ surja un problema.'],
['despite','A pesar de/Pese a','несмотря на','En vez de|Antes de|Para','Несмотря на усталость, он продолжил работать.','_ estar cansado, siguió trabajando.','Несмотря на то, что у неё мало времени, она всегда помогает.','_ tener poco tiempo, siempre ayuda.'],
['would','Me gustaría que/Querría que/Quisiera que/Me encantaría que','мне хотелось бы, чтобы…','Dudaba que|Me preocupaba que|Era imposible que','Мне хотелось бы, чтобы ты пришёл завтра.','_ vinieras mañana.','Мне хотелось бы, чтобы ты объяснил мне это.','_ me lo explicaras.'],
['instead','En vez de/En lugar de','вместо того чтобы','Después de|Además de|A pesar de','Вместо того чтобы позвонить, он написал мне.','_ llamar, me escribió.','Вместо того чтобы спорить, мы искали решение.','_ discutir, buscamos una solución.'],
['outcome','Acabé/Terminé/Al final acabé/Al final terminé','в итоге я…','Seguí|Empecé|Llevaba un año','В итоге я купил его.','_ comprándolo.','В итоге я согласился.','_ aceptando.'],
['impression','Me da la impresión de que/Tengo la impresión de que/Tengo la sensación de que/Me parece que','у меня такое впечатление, что…','Estoy seguro de que|Es evidente que|Me han dicho que','У меня впечатление, что что-то не так.','_ algo va mal.','У меня впечатление, что он что-то скрывает.','_ oculta algo.'],
['clarify','Lo que quiero decir es que/Quiero decir que/Lo que intento decir es que/Me refiero a que','я хочу сказать, что…','Me temo que|Por suerte|Dudo que','Я хочу сказать, что нам нужно больше времени.','_ necesitamos más tiempo.','Я хочу сказать, что есть другой вариант.','_ hay otra opción.'],
['regret','Si lo hubiera sabido/Si lo hubiese sabido/De haberlo sabido','если бы я об этом знал','Por suerte|En ese momento|Aun así','Если бы я об этом знал, я бы пришёл раньше.','_, habría venido antes.','Если бы я об этом знал, я бы тебе позвонил.','_, te habría llamado.'],
['asif','Como si','как будто','Para que|Antes de que|Sin que','Он говорит так, будто всё знает.','Habla _ lo supiera todo.','Он посмотрел на меня так, будто не знал меня.','Me miró _ no me conociera.'],
['purpose','Para que/A fin de que/Con el fin de que/Con el objetivo de que','для того чтобы кто-то…','Sin que|A menos que|Antes de que','Я пишу тебе, чтобы ты об этом знал.','Te escribo _ lo sepas.','Я объясню тебе это, чтобы ты понял.','Te lo explico _ lo entiendas.']
]
};
