# Changelog

Versionado semántico (`MAJOR.MINOR.PATCH`). Mientras esté en `0.x`, todo cambio sube `PATCH`; `MINOR` solo cuando lo pide el autor.
La versión se define en `<Version>` de `BuildingCollections/BuildingCollections.csproj` y debe coincidir con `ModVersion`
en `BuildingCollections/Properties/PublishConfiguration.xml`.

## 0.4.6
- Polygon: street curbs are joined across junctions (the node geometry curves are added and touching pieces are chained),
  so a polygon side between two points on the street follows the curb around corners instead of cutting straight across.
  The log writes a `[curbs]` line with the number of pieces and chains when the curbs are rebuilt (first 20 times).

## 0.4.5
- El desplegable de colecciones de la pestaña Builder vuelve a tener scroll: desde 0.4.4 la rueda la capturaba el scroll
  del panel y solo se podían elegir las primeras seis colecciones. Ahora la lista tiene su propio scroll.
- Los nombres de colección largos se cortan con «…» en una sola línea (lista de colecciones y desplegables del Builder),
  con el nombre completo como tooltip, en vez de partirse en varias líneas y solaparse.

## 0.4.4
- La pestaña Builder tiene scroll cuando el panel no cabe en pantalla (4K, escala de UI grande): los botones Preview y
  Build, junto con el de limpiar la selección, quedan fijos abajo y siempre se pueden pulsar.

## 0.4.3
- Las autopistas ya no cuentan como calle al situar edificios: un lado de la manzana que da a una autopista no recibe
  edificios (sigue cerrando el contorno). Vale para la selección de manzana y la de polígono.

## 0.4.2
- Los filtros de ancho y fondo de parcela (pestaña Builder y pestaña de colecciones) llegan a 6, como las parcelas
  del juego. Antes se quedaban en 5. El nivel del edificio sigue en 1–5.

## 0.4.1
- Abrir el panel por primera vez en la sesión ya no congela el juego 2–3 s. El catálogo de edificios se monta al
  terminar de cargar la partida (`OnGameLoadingComplete`), con la pantalla de carga aún visible, y deja de leer por
  adelantado las mallas de los edificios de esquina en ángulo (unos 50 ms cada uno; 40 edificios eran ~2,2 s). Esa
  huella solo se usa cuando la manzana ya tiene uno de esos edificios y se calcula en ese momento. Se quita el volcado
  `[angled]` del log.
- Log: el catálogo dice cuánto tarda en montarse y la apertura del panel registra `[open]` con sus tiempos.

## 0.4.0
- Salto de versión menor por el paso al juego 1.7: esta versión ya no funciona en la 1.6.
- Compatible con el juego 1.7: `ObjectToolBaseSystem.CreateDefinitions` tiene los parámetros nuevos `randomizeAge`,
  `age` y `decorationMode`. Se pasa `randomizeAge = true` para que los árboles sigan con edad aleatoria dentro de las
  edades elegidas. Una DLL compilada contra la 1.6 fallaría al generar la vista previa (MissingMethodException).

## 0.3.37
- Builder: aviso cuando una de las dos colecciones de la mezcla no tiene ningún edificio que pase los filtros; la
  vista previa usa solo la otra (también queda en el log). Los candidatos de la segunda colección descartan los
  que ya están en la primera, igual que en C#.
- Builder: al cambiar un filtro o un ajuste con una vista previa en pantalla, la vista previa se rehace sola tras
  15 frames sin cambios (cambiar de modo Block/Polygon no cuenta, porque ya borra la selección).
- Colecciones: con búsqueda o filtros, el botón «Remove N filtered» pide confirmación, quita solo los edificios
  filtrados y muestra cuántos ha quitado. Los filtros de altura ya cuentan como filtro: antes, con solo Min/Max
  Height, el botón decía «Remove all» y vaciaba la colección entera.

## 0.3.36
- Altura máxima: al subirla desde «All» empieza en la altura mínima (antes saltaba a 5 m y arrastraba también la
  mínima a 5 m). `HeightFilter` recibe la otra cota como `floor`.

## 0.3.35
- Esquinas abiertas (más de 100°): dos edificios aunque se pierda una celda de calle. `OpenCornerChoice` acepta el par
  si llena como mucho una celda menos, no añade huecos entre edificios de una calle (o baja el total) y el hueco más
  grande crece 2 m como mucho. Las de 90°–100° siguen con un solo edificio de esquina (0.3.34).
- Si ninguna opción gana a las demás en todo, se elige la que llena más celdas y luego la de menos acera sin cubrir
  (antes solo la de menos acera sin cubrir).
- `PairJoints`: un edificio del par sin más edificios de su calle al lado (lado corto) se desliza hasta 6 m alejándose
  de su esquina hasta tocar al edificio vecino; el hueco queda en la esquina, tapado por la copia de la otra calle.
- Coste en la regresión: las manzanas tipo Crest Lane (97° y 127° en un lado corto) pierden una celda (1,8 m) y en
  algunas esquinas de 125°–138° queda un hueco de 2–5 m junto a la esquina.

## 0.3.34
- Esquinas casi rectas (hasta 100°, `OpenCornerPairs.SquareMaxAngle`, el mismo margen de 10° con el que
  `SideStripBuilder` encaja un edificio de esquina): vuelven a llevar edificio de esquina. La pareja de edificios
  centrales solo se queda si llena más celdas o deja al menos 3 m menos de acera sin cubrir, y no entra en la prueba
  de parejas estrechas en todas las esquinas a la vez. A 97° (Crest Lane y similares) ganaban la pareja por empate.
- Seis manzanas nuevas del juego en el simulador y en la regresión.

## 0.3.33
- Filtro Max Height: sin límite se muestra «All», como Min Height (antes «+200 m»), y recorre All ↔ 5 … 200 m ↔
  200+ m. «200+ m» se guarda como 201 (`BuildingFilter.NoMaxHeight`) y, igual que 0, no limita la altura.

## 0.3.32
- Pareja estrecha en las esquinas abiertas (`PairKind.Narrow`): el mismo edificio central de 1 o 2 celdas de ancho en
  las dos calles, con el frente hasta el vértice. Es la primera opción, antes de los gemelos y del mismo modelo ancho.
  Los de 2 de ancho valen en todo el rango (95°–150°). Los de 1 de ancho, solo desde 120° y si la esquina trasera que
  sobresale de la copia queda al menos 6 m detrás de la fachada de la otra calle (a 97° formaban una X).
- `OpenCornerChoice`: las esquinas se deciden de una en una, con las siguientes sin pareja, y cada esquina prueba los
  tres tipos y se queda con el estrecho salvo que otro sea mejor. Un hueco nuevo entre edificios de una calle se
  acepta solo si baja el total de huecos entre edificios. Si alguna esquina queda sin pareja, se prueban también
  parejas estrechas en todas a la vez, y se aceptan si no añaden huecos ni pierden celdas (margen de 3 m sin cubrir).
- En un lado corto entre dos esquinas abiertas, la pareja de la esquina de menos de 110° se desliza hasta 3 m para
  juntarse con la otra: el hueco pasa a la esquina, tapado por el lateral de su compañera, que va casi pegado a la calle.
- `block_13056_-8474` y Crest y Evergreen (97° y 127°, lado corto de 26,4 m): las dos esquinas con pareja en 12/12
  semillas con el catálogo del juego (antes 3/12 solo la de 97°), 23/23 celdas y sin hueco entre edificios.
  Regresión (1–24 y 49+) sin cambios. La fase de esquinas abiertas pasa de 18 a 30 ms de media.

## 0.3.31
- Parejas de esquina abierta (95°–150°) planificadas primero: la pareja se reserva antes de rellenar las calles y el
  relleno se hace alrededor (`OpenCornerPairs.Reserve`). Desaparece la reparación posterior (`CloseRow`,
  `RestoreFarCorner`, rellenos) que fallaba cuando la pareja desplazaba el final de una fila.
- `PairJoints`: une la fila con la pareja en metros, no en celdas: reespacia la fila hasta el siguiente esquinero
  repartiendo el solape, desliza el resto de la calle hacia la pareja (el hueco queda en la otra esquina) o, si la calle
  está vacía, añade edificios desde la pareja. `EndGapCloser` ya no actúa en la punta de una pareja.
- `OpenCornerChoice`: cada esquina se planifica con gemelos, con el mismo modelo en las dos calles o sin pareja, y se
  queda la primera opción que no llena menos celdas, no deja más huecos entre edificios de una calle, no deja más de
  0,5 m más de acera sin cubrir ni agranda el hueco mayor en más de 2 m.
- Con el catálogo del juego (log del 26/11, 12 semillas): la esquina de 104° de `block_13149_-8503` pasa de 7/12 a 12/12
  (era el hueco de 11 m del lado corto), la de 104° de `block_13111_-8478` y la de `block_13094_-8500` de 0/12 a 12/12, la
  de 127° de `block_13094_-8500` 8/12 y la de 97° de `block_13056_-8474` 3/12 (antes 0/12).
- Regresión con 2 m: 8 mejoras, ninguna peor; en total 969 m menos de acera sin cubrir y 97 celdas vacías menos.
  Vista previa ~13 % más lenta de media (más planes cuando hay esquinas abiertas).

## 0.3.30
- Parejas de esquina junto a un lado corto: si la pareja pisa el esquinero de la otra punta del lado, se repone ahí un
  esquinero más estrecho del mismo lado (L o R), y edificios normales en lo que sobre, en vez de dejar la celda vacía y
  rechazar la pareja. En Oak Lane/Sheffield (`block_13111_-8478`, 127°) la pareja sale en todas las semillas (antes solo
  cuando el esquinero de la otra punta era un `1x2`).
- Simulador: manzana `block_13111_-8478` del log del 26/11.

## 0.3.29
- Parejas de esquina abierta también donde una calle recta se une con una curva: el primer tramo de la curva cuenta como
  calle si mide al menos 16 m (antes se pedían 48 m junto a una curva y esa esquina nunca se evaluaba). En
  Riverbend/Sheffield (`block_12914_-8529`, 102°) el hueco de 6,5 m al empezar la curva queda cubierto en todas las
  semillas.
- Simulador: cuatro manzanas nuevas del log del 26/11 (Riverbend/Sheffield, Oak Lane y dos más con esquinas de 97°–127°).
  En la regresión, «two curved sides in a row» pasa de 24 a 0 celdas vacías con 2 m.

## 0.3.28
- El solape pasa a ser una casilla «Overlap»: marcada, los edificios se solapan hasta 2 m por junta, solo lo necesario
  (el planificador ya usaba el valor como máximo); sin marcar, sin solape. Los ajustes guardados con más de 0 m pasan a
  marcada. Sigue necesitando Anarchy.
- Esquinas abiertas con esquineros girados: un esquinero `L` en una calle y su `R` (el mismo modelo, nivel y tamaño, con
  el nombre casi igual; el lado sale del tipo de acceso del prefab) en la otra, girados 90° para que la fachada larga
  quede sobre cada calle y la corta en la esquina; se pisan por detrás. Solo con esquineros más hondos que anchos
  (`1x2`, `1x3`, `2x3`) y si no empeoran la acera ni las celdas. El juego gira el edificio al construirlo (`FrontAlong`
  en el lote).
- Una pareja de esquina, girada o recta, ya no se acepta si añade un hueco entre dos edificios, también contra el
  edificio de otra calle.
- El log de alturas (`[data] height`) incluye el tipo de acceso, y el simulador lo usa para cargar los esquineros
  reales con `SIM_CATALOG_FILE`.
- Simulador y regresión: solo sin solape y con 2 m (antes también 0,5 y 1 m); `regress` tarda la mitad. En la regresión,
  `block_18840` mejora (de 134 a 91 m sin cubrir y de 24 a 12 celdas vacías con 2 m); `block_18912` sube de 60 a 91 m
  sin cubrir con 2 m por una pareja girada a 98°, dentro del margen de ruido, y el baseline conserva el valor anterior.

## 0.3.27
- Vuelven las parejas de esquina abierta de 0.3.21 y 0.3.23 (`OpenCornerPairs`): el mismo modelo en las dos calles, con
  las esquinas delanteras de los lotes juntas. El rango pasa a 95°–150° (antes 100°–150°); recortarlo a 130° empeora la
  regresión.
- Una pareja solo se acepta si las dos copias no se cruzan (la esquina trasera de cada una, en el lado de la esquina,
  queda dentro de la otra) y si tapa al menos 1 m más de acera o llena más celdas de calle. Con lotes más hondos que
  anchos (`1x2`) eso solo pasa cerca de 150°. En la manzana de Crest y Evergreen dos `1x2` a 97° formaban una X; en el
  catálogo de Mediterranean City las parejas pasan de 675 a 175 (8 semillas). El log indica los metros y celdas antes y
  después y qué parte del lote comparten las dos copias.
- Cada pareja mide la cobertura solo alrededor de su esquina, no en toda la selección: con 40 manzanas a la vez, la fase
  pasa de ~640 ms a ~100 ms con el mismo resultado.
- Simulador: `bench-blocks [semillas] [solape]` mide la vista previa manzana a manzana, y `SIM_CATALOG_FILE` carga el
  catálogo desde las líneas `[heights]` del log.

## 0.3.26
- El log se escribe siempre a nivel INFO, aunque el juego o Skyve bajen el nivel global a avisos (antes el fichero ni se
  creaba).
- Cabecera de sesión con la versión del mod, la del juego, la de Unity y la fecha.
- Cada construcción registra el frame de simulación, la colección (y la mezcla) y la lista exacta de edificios colocados,
  con cuántos de cada modelo y el pack de origen (`pdx <id> v<versión>`, `game` o `local`).
- Marcador de sesión en `ModsData/BuildingCollections/session.marker` con la última acción (preview o build). Si al
  arrancar sigue ahí, la sesión anterior no cerró bien y el log lo avisa con esa última acción.
- Al mostrar una colección, el log lista sus edificios cargados con nivel, tamaño de lote, altura y zona, y los vuelve a
  listar si se cargan más.

## 0.3.25
- Filtros `Min Height` y `Max Height` en Colecciones y en el constructor, en metros. La altura sale de la caja del edificio
  (`ObjectGeometryData`), sin leer la malla, así que incluye antenas y chimeneas.
- Cada tarjeta de la colección muestra la altura del edificio.
- Pasos de 5 a 200 m. `Min Height` va de `All` a 200 m; `Max Height` va de 5 m a `+200 m`, que es sin límite.
- Si `Min Height` pasa de `Max Height` (o al revés), el otro límite se ajusta.

## 0.3.24
- Se quitan las parejas de esquina abierta de 0.3.21 y 0.3.23 (`OpenCornerPairs`, sus tests y la manzana
  `block_13111_-8496` del simulador). Las esquinas abiertas vuelven a colocarse como en 0.3.16, y la referencia de
  `regress` vuelve a la de esa versión.

## 0.3.23
- Esquinas abiertas: si la pareja deja un hueco, el constructor mueve hasta tres edificios vecinos de esa calle y rellena
  con otros, en lugar de renunciar a la esquina.
- El reshuffle ya no se para varios segundos en manzanas con colecciones grandes: cada forma de lote se evalúa una vez.
- Cada reshuffle elige al azar el modelo de la pareja entre los de la mejor forma.

## 0.3.21
- Esquinas abiertas (100° a 150°, con las dos calles rectas): con el solape activado, el constructor pone el mismo modelo
  en las dos calles, cada uno girado hacia la suya y con la esquina delantera del lote en el mismo punto. Si no cabe en
  las dos calles o deja más huecos, la esquina se queda como antes. Junto a una curva, el tramo recto debe medir al menos
  48 m. Los lotes pueden pasar hasta 3 m sobre el bordillo redondeado de la esquina.

## 0.3.16
- El constructor deja de colocar esquineros en ángulo (se quita lo de 0.3.13–0.3.15): en el juego las esquinas casi
  nunca coinciden con 45°/63°/117°/135°, así que salían torcidos o muy retirados, y la vista previa pasaba de ~20 ms a
  ~420 ms de mediana (hasta 1,9 s) porque cada esquina planificaba la manzana entera hasta 6 veces para quedarse, al
  final, con 1 de cada 3. Además, en 0.3.15 la comprobación de la acera solo miraba el centro de cada fila de la huella
  y un 135° en una esquina de 127° sobresalía ~6 m.
- Se quitan `AngledCornerPlacer`, `AngledProbe`, las alas de `PlannedLot` (`Wings`, `Shapes`), `BuildingInfo.Footprint`
  y los lados de la manzana en `PreviewRequest`. Los esquineros en ángulo vuelven a quedar fuera de la vista previa
  (el log lo dice: `left out (the builder does not place them; place them by hand)`), como en 0.3.10.
- Se mantiene lo de 0.3.10 y 0.3.12: los esquineros en ángulo ya colocados a mano ocupan su solar y la huella real de
  su malla, y la vista previa no pone edificios encima.
- Simulador: fuera el catálogo `angled-corners.txt`, `SIM_ANGLED` y la segunda pasada de `regress` con su referencia.
  Nueva manzana del juego `block_13109_-8496` (Belmont y Oak Lane). Las entradas existentes de la referencia no cambian; solo se añade la nueva manzana.
- Se quita el diagnóstico `[data] angled placed` (`AngledPlaced`) y `NearbyBuildings` se integra en
  `BuildingFootprints`: al seleccionar una manzana los edificios de la ciudad se recorren una vez en lugar de dos.

## 0.3.15
- Los esquineros en ángulo ya no salen sobre la acera: `AngledCornerPlacer.Overhang` pasa de 2 m a 0. Antes el retiro
  se buscaba de 0,5 en 0,5 m y se quedaba el primero que cabía, que siempre era el que rozaba el límite: los de 45° y
  63° volaban 1,6–2 m incluso con el ángulo exacto.
- Sin vuelo, el esquinero queda unos metros más lejos de la esquina y los edificios de la cuadrícula ya no llegan a
  tocarlo. Para compensarlo, cada esquina ofrece hasta 5 retiros (el primero que cabe y de metro en metro hasta 4 m
  más) y `AngledProbe` los prueba todos y se queda con el que deja menos hueco entre edificios. En el simulador
  (8 semillas) se conservan 1124 esquineros frente a 1007 con vuelo 2 m y 793 con vuelo 0 sin alternativas.
- Las esquinas en las que uno de los lados es curvo en los primeros 48 m ya no reciben esquinero en ángulo; se quedan
  con el esquinero normal. El log lo indica con `one of its sides is curved`.
- Simulador: la referencia de `regress` con esquineros en ángulo se actualiza. Algunas manzanas cubren menos acera que
  con el vuelo de 2 m (diagonal de 40°, paralelogramo 70/110, 18707, 18930, 19060, 19219) y en 18235, 18857 y 18972
  el hueco más largo pasa de 8 a 14 m; las curvas quedan como sin esquineros en ángulo.

## 0.3.14
- Los esquineros en ángulo se usan también cuando la esquina no coincide exactamente con su ángulo: si ninguno está a
  ±4°, `AngledCornerPlacer` prueba los de ángulo más cercano hasta 10° de diferencia (por ejemplo 45° en una esquina de
  53°, 117° en una de 127°) y elige primero los más cercanos. La comprobación de huella y la comparación con el plan sin
  esquinero siguen igual. Con 12° salía peor una manzana real (117° en 128°), por eso el límite es 10°.
- El log explica las esquinas en ángulo sin esquinero: `no angled building within 10° (closest N° off)` o `none of the
  N angled buildings within 10° fits`, y cada esquinero elegido indica cuántos grados se desvía.
- Simulador: 13 manzanas nuevas del juego con esquinas de 53°, 61°, 67°, 76°, 103°–127° y 145°.

## 0.3.13
- El constructor coloca esquineros en ángulo (45°, 63°, 117°, 135°) cuando la colección los tiene. En cada esquina
  cuyo ángulo coincide con el del nombre (±4°) y con las dos calles rectas junto a la esquina, `AngledCornerPlacer`
  prueba cada esquinero con su huella real (leída de la malla, 0.3.12): el solar a la calle, el ala hacia la otra
  calle, retirado de la esquina lo mínimo para que el ala quepa (hasta 2 m sobre la acera, lo mismo que el juego deja
  al esquinero de 135° colocado a mano). Elige al azar entre los que quedan a 4 m o menos del mejor retiro.
- `AngledProbe` solo se queda con un esquinero en ángulo si el resto de la manzana no sale peor: planifica sin él y
  con él y compara metros de hueco entre edificios (sin contar la cuña de una esquina aguda, `CornerWedges`), número de
  huecos y celdas a la calle vacías. El log dice para cada uno si se queda o no y por qué.
- Simulador: catálogo de 38 esquineros en ángulo con sus huellas (`angled-corners.txt`), manzana real con una esquina
  de 45° y otra de 135° (13230, -7079), y el informe dibuja el ala. `regress` hace dos pasadas, sin y con esquineros
  en ángulo, cada una con su referencia (`regression-baseline-angled.json`). Con ellos, respecto a la referencia sin
  ellos: ningún escenario peor; menos metros sin cubrir con todos los solapes y menos huecos entre edificios con 1 m.

## 0.3.12
- Esquineros en ángulo ya colocados (45°, 63°, 117°, 135°): su huella ya no es el rectángulo del solar más la caja de
  la malla, que en 45° y 135° tapaba el patio vacío entre las dos alas y dejaba sin llenar la calle de al lado. Ahora
  se lee la malla del edificio (triángulos a más de 1 m del suelo, en celdas de 1 m) y la huella es el solar más esas
  celdas. Si la malla no se puede leer, se usa el rectángulo de antes. El log escribe la huella de cada esquinero en
  ángulo (`[footprint]`) al cargar el catálogo.

## 0.3.11
- Diagnóstico: cuando una manzana pasa del límite de hectáreas, el log da el contorno (extremos), los tramos de calle
  que recorre y los tramos elevados (3 m o más) que se han dejado fuera al buscar la manzana. Visto en el juego: dos
  manzanas pequeñas junto al cruce de Garnet Street y Jasmine Street daban las dos 13,6 ha.
- Los tramos elevados quedan descartados: los de ese log están a ~700 m. El recorrido se escapa en un cruce vanilla
  cuyos tramos no acaban en el mismo punto del nodo (hasta 13 m de separación). Ahora el log da, en cada paso, el nodo
  y su posición, la dirección de entrada y cada salida con su giro (marcando la elegida), y vuelca como `[data] road`
  los tramos cercanos para reproducir el cruce en un test. `RoadFace.Explain` reutiliza la misma elección de giro que
  el trazado; `ReadRoadGraph` devuelve un `RoadGraph`.
- Arreglo: dos calles que se juntan casi en paralelo (la cuña de Jasmine Street y Garnet Street) hacían que el trazado
  siguiera recto y se comiera la manzana vecina. Con la dirección de los últimos 4 m, el giro de vuelta por la otra
  calle salía -179,7° en lugar de +179,7°, y dos salidas casi paralelas (86° y 87°) se elegían al revés. `RoadFace`
  mide ahora a 30 m del nodo las salidas casi opuestas a la entrada (más de 170°) y ordena por su posición a 30 m las
  que quedan a menos de 10° entre sí. Con los tramos reales del log: la cuña 1,03 ha, la manzana del sur 0,37 ha y la
  grande 12,2 ha (antes las tres daban 13,6 ha).

## 0.3.10
- Esquineros en ángulo (`EU_ResidentialCorner1Deg117L`, `UK_LondonTownhouse63DegR`...): `AngledCorner` lee el ángulo
  del nombre del prefab, delante o detrás de "Deg", y `BuildingInfo.CornerAngle` lo guarda; 90° ± 2 no cuenta. El lado
  sale del tipo de acceso (Left/Right), no del nombre. El constructor los deja fuera de la vista previa hasta que sepa
  colocarlos: como solares normales acababan en esquinas de 90° con la parte que sobresale invadiendo la calle. Se
  pueden seguir colocando a mano desde la colección.
- Sondeo: `ObjectGeometryData` de estos edificios mide justo el solar, sin lo que sobresale. Al rehacer el catálogo,
  `[angled]` lista los que tienen ángulo con el solar y las medidas de sus mallas (`SubMesh` y `MeshData.m_Bounds`,
  `PrefabCatalog.TryMeshBounds`). Al seleccionar una manzana, `[data] angled placed` da la posición, el giro, las
  esquinas del solar y las de la malla de los que ya hay colocados.
- `BuildingFootprints` y el nuevo `AngledPlaced` comparten `NearbyBuildings` y `BoundsQuad`.
- Los esquineros en ángulo ya colocados en una manzana ocupan, para el constructor, el rectángulo que une su solar
  y su malla (`BoundsQuad`): antes contaban solo el solar y la vista previa ponía edificios encima de la parte que
  sobresale (visto en el juego con `EU_ResidentialCorner1Deg135L` y `EU_ResidentialCorner4Deg45R`).

## 0.3.9
- Mezcla de colecciones por fachada: antes el porcentaje se aplicaba edificio a edificio y solo cuando las dos
  colecciones tenían uno que cupiera, así que una colección sin esquineros ni edificios de 1 celda (p. ej. EU Low
  80% con Med Row City 20%) acababa con una fracción mínima. Ahora `PreviewPlanner` llena la manzana solo con la
  colección de mayor porcentaje, `MixSplit.Surplus` quita edificios suyos repartidos (en tramos del ancho mínimo que
  quepa de la otra) hasta dejarla en su parte de las celdas de calle, y `GridPlanner.Refill` rellena lo liberado y
  lo que no pudo cubrir con la otra colección (esquineros incluidos), y lo que aún quede con la primera.
- La vista previa muestra el reparto real (`mix 78% / 22%`) y el log lo detalla (`mix:`).
- Simulador: `mix` mide el reparto obtenido con una colección ancha sin esquineros y otra estrecha con esquineros
  (80/20: 77,8%; 50/50: 53%; 20/80: 11% por manzanas pequeñas donde un solo edificio ancho ya se pasa).

## 0.3.8
- Alineación por acera cubierta: `AlignmentChooser` devuelve las combinaciones de alineación (al inicio o al final
  de cada lado) que empatan en esquinas y redondeos, hasta 6. Antes desempataba por celdas y por número de cambios,
  y elegía a menudo la que dejaba más acera sin cubrir (manzana 18840: 25 m frente a 0 m posibles).
- `AlignmentProbe` planifica cada candidata con un catálogo de referencia (1x2, 2x2, 3x2, 2x3, 3x3 y esquineros 1x2
  y 2x2, con y sin esquineros 1x1) y 2 semillas fijas. Solo cambia la opción actual por otra que no empeore esquinas
  perdidas, celdas de calle vacías, huecos entre edificios ni metros sin cubrir con ninguno de los dos catálogos, y
  que deje al menos 2 m menos sin cubrir por planificación. Las candidatas que dan las mismas tiras se prueban una vez.
- `CornerCheck` pasa del simulador a `Core`, y la medida de huecos de acera del simulador pasa a `Core/SidewalkGaps`
  (con prefiltro de solares por tira), para que la sonda y la regresión midan igual. `FrontCoverage.GapsBetweenOwn`
  cuenta los huecos entre dos edificios del mismo lado.
- Regresión: 0 empeoramientos y 95 mejoras con las semillas 1-24 (94 con 49-72). Totales: metros sin cubrir −3 %,
  −13 %, −12 % y −19 % con solape 0,05 / 0,5 / 1 / 2; celdas vacías −3 %, −15 %, −17 % y −30 %; huecos entre
  edificios −4 % con 0,05 y −20 a −27 % con 1 y 2.
- Coste: construir las tiras pasa de ~8 a ~42 ms por manzana (código ya compilado). El simulador guarda las tiras
  por escenario y solape, así que la regresión tarda ahora ~12 s en lugar de ~53.
- Ficha de Paradox Mods: capturas reordenadas (primero la pestaña Collections, luego Builder y después el resto) y
  una imagen nueva, `simulator.jpg`, con 12 escenarios del simulador. La genera `tools/make_simulator_image.sh`.

## 0.3.7
- Shift+clic en Find It sobre el edificio que ya está seleccionado no lo añadía: Find It no reactiva el mismo prefab
  y `ObjectToolSystem` no lanza `EventPrefabChanged` si no cambia. Ahora la interfaz detecta el Shift+clic sobre un
  elemento de Find It ya seleccionado (clases `gridItem_*` y `selected_*`) y llama a `addActivePrefab`, que añade
  el prefab activo. El clic sobre uno no seleccionado sigue entrando por `EventPrefabChanged`, sin duplicarse.

## 0.3.6
- Se elimina el tipo `BcBuilt` y `LegacyMarkerSystem`: la partida ya se cargó y guardó con la 0.3.5 (636
  edificios limpiados, todos en pie con PtG). En el código del mod ya no queda ningún componente que vaya a la partida.

## 0.3.5
- Ficha de Paradox Mods: nuevo texto inicial sobre el origen del mod (las colecciones de JustJoeG, y Placemaker y
  Street Builder para rellenar manzanas), y la miniatura y capturas de la 0.3.3, que no llegaron a la ficha. Se publica como versión nueva porque el publicador no deja actualizar la
  ficha de una versión ya subida.

## 0.3.4
- Plop the Growables (75826) y Anarchy (74604) pasan a ser dependencias en Paradox Mods. La protección contra
  `Condemned` la hace Plop the Growables: su `PloppedBuildingSystem` marca como `PloppedBuilding` todo edificio
  residencial, comercial o industrial que aparece sin obra, y su `SelectiveZoneCheckSystem` (que sustituye al
  `ZoneCheckSystem` del juego) no los condena. Así el mod ya no escribe nada en la partida.
- `BuiltGuardSystem` deja de marcar con `BcBuilt` y de quitar `Condemned`; sigue registrando el estado de los
  edificios tras construir.
- Partidas antiguas: `LegacyMarkerSystem` quita `BcBuilt` al cargar (los edificios ya llevan `PloppedBuilding`,
  porque PtG estaba activo al construirlos). El tipo `BcBuilt` se conserva solo en esta versión para poder cargar
  esas partidas; tras cargar y guardar una vez, la 0.3.6 lo elimina junto con este sistema.
- La pestaña del constructor avisa si falta Plop the Growables o Anarchy (Anarchy cargado, no solo registrado).

## 0.3.3
- Vista previa más rápida al barajar: el relleno de las últimas celdas de calle sin cubrir (fase "front gaps")
  tardaba 3-4 s por vista previa en selecciones por polígono. Ahora salta las celdas cuyo centro queda fuera del
  contorno, que nunca podían rellenarse, y prueba cada tamaño de solar una sola vez en lugar de cada edificio de la
  colección (con 30 edificios en pocos tamaños, la misma prueba se repetía una docena de veces). El edificio se elige
  después al azar entre los de ese tamaño.
- Simulador: `bench N S polygon` recorta cada manzana por la mitad, como una selección por polígono, y planifica cada
  una con su recorte como contorno.

## 0.3.2
- Manzanas con un lado corto entre dos esquinas: al elegir la alineación de cada calle se comprueba si dos esquineros
  se pisarían (las dos celdas de fondo de cada uno). Si se pisan, se queda el de la calle más ancha, que es la que se
  planifica primero, y el otro solo cuenta como esquina cubierta si el esquinero ganador queda a 6 m o menos de su
  vértice. Antes el lado corto "reservaba" una esquina que luego perdía, y la esquina de al lado se quedaba sin
  esquinero y con huecos de 6-16 m (manzana 18681: de 13 m a menos de 2 m de acera sin cubrir con solape 0,5).
  Con hasta 4096 combinaciones se prueban todas; por encima se parte de la elección anterior y se mejora lado a lado
  con el mismo criterio.
- Simulador: `SIM_SVG=<carpeta>` guarda un SVG por escenario, `SIM_WEDGES=1` lista las cuñas y `SIM_CORNER_GAPS=1` los
  huecos reales a menos de 25 m de una esquina no recta; el banco mide también la construcción de tiras.
- Simulador: regresión de colocación (`regress`, `regress --update` y el test `SimulatorRegressionTests`). Compara
  esquinas sin esquinero, huecos entre edificios, metros de acera sin cubrir, celdas vacías y hueco máximo de cada
  escenario (24 semillas, cuatro solapes) con `regression-baseline.json`, con márgenes calibrados contra el ruido de
  otras semillas.

## 0.3.1
- Vista previa más rápida con selecciones grandes: el relleno de huecos de fachada, el cierre de huecos en los extremos,
  el enmascarado de la rejilla y el diagnóstico de acera solo comparan cada tira con los edificios de su entorno, en vez
  de con todos los de la selección. En un banco de pruebas con las 42 manzanas del juego juntas (339 tiras) baja de
  900-1500 ms a 270-360 ms, con exactamente los mismos edificios (simulador idéntico en 3 semillas).
- El log desglosa los tiempos de la vista previa (densidad, huecos de extremo, huecos de fachada, cobertura y
  diagnóstico por separado).
- Simulador: modo `bench [manzanas] [semillas]` que junta manzanas reales del juego y mide la vista previa.

## 0.3.0
- Colocar edificios desde la colección: un clic en la tarjeta de un edificio activa la herramienta de colocación del
  juego con ese edificio, sin pasar por Find It. La tarjeta del edificio que se está colocando queda resaltada.
- Mientras se coloca un edificio de la colección seleccionada, la tecla de Reshuffle (T por defecto) cambia a otro al
  azar entre los que muestra la pestaña Collections (respetando la búsqueda y los filtros; si no hay ninguno, toda la
  colección), sin repetir el actual. En la pestaña Builder la tecla sigue rebarajando la vista previa.

## 0.2.0
- Polígono editable, como las áreas del juego: arrastra un vértice para moverlo (se sigue ajustando a la acera),
  arrastra el punto del centro de un lado para añadir un vértice (en un lado que sigue un bordillo curvo, el punto está
  sobre la curva) y haz clic derecho sobre un vértice para quitarlo (mínimo 3 con el polígono cerrado). Al soltar se
  recalculan la selección y la vista previa; durante el arrastre solo se redibuja el contorno. Clic derecho durante el
  arrastre lo cancela. Si el cambio deja el polígono sin nada que construir, se deshace. Mientras se dibuja, los
  vértices ya puestos también se pueden arrastrar. Un clic lejos del polígono cerrado sigue empezando uno nuevo.

## 0.1.40
- Calles curvas: el relleno de último recurso mide el solape en la fachada (una franja de 0,25 m junto a la acera) en
  lugar de en toda la primera fila, y busca primero una posición que toque a los dos vecinos y si no a uno. En una curva los fondos de edificios contiguos convergen de forma inevitable; ahora los
  tramos de una sola celda que quedaban vacíos en la curva se rellenan, tocando a sus vecinos en la acera con como mucho
  el solape permitido. El fondo sigue sin poder pisar edificios existentes, la fachada de otro lado ni salir de la manzana.
- Con solape, la decisión de usar solo edificios de una celda de ancho en un lado se basa en cuántas juntas hacen falta
  para cerrar el sobrante con solape (ya no se reparte en rendijas), así que más lados quedan cerrados hasta la esquina.
- Simulador (catálogo `game`, 3 semillas): la acera sin cubrir baja de 8749 m a 7105 m (solape 0.5) y de 7960 m a
  6768 m (solape 1). La curva de 60 m, la curva cerrada de Prospect, la S marcada y la ondulada dejan de tener tramos
  vacíos entre edificios. Quedan casos en curvas muy cerradas donde los vecinos, muy girados, dejan menos de 8 m de acera
  libre, y lados cuyo sobrante necesitaría más solape por junta del permitido.

## 0.1.39
- Con solape activado ya no quedan huecos entre edificios de un mismo lado: lo que sobra de un lado se deja al final,
  en la esquina, en lugar de repartirse en rendijas entre edificios. Sin solape se sigue repartiendo como antes.
- Una celda de fachada vacía entre dos edificios se rellena, como último recurso, con un edificio de una celda de
  ancho cuya fila delantera respeta el solape aunque su fondo se monte sobre el de otros edificios. Nunca sobre
  edificios existentes, ni fuera de la manzana, ni sobre la fachada de otro edificio.
- Los esquineros se eligen con el mismo rescate de fondos enfrentados que el resto de edificios, en vez de con la
  máscara estricta, que dejaba sin fondo las celdas junto a la esquina en manzanas estrechas.
- Si un hueco al final de un lado no se puede cerrar por falta de solape, el esquinero del otro extremo puede
  desplazarse hacia su esquina, dentro del margen libre de la acera, para dejar sitio a un edificio más.
- El diagnóstico de acera sin cubrir distingue los huecos entre dos edificios del mismo lado de los que quedan junto
  a un edificio de otro lado (la esquina) o junto a uno existente.
- Simulador: una manzana nueva del log. Con el catálogo `game` y 3 semillas, los huecos de menos de 8 m entre
  edificios del mismo lado bajan de 343 m a 18 m (solape 0.5) y de 138 m a 4 m (solape 1). Las celdas vacías a media
  calle bajan de unos 300 m a unos 120 m, y la acera sin cubrir total de 9728 m a 8749 m (0.5) y de 8932 m a
  7960 m (1).

## 0.1.38
- Manzanas estrechas (23–31 m de fondo): los dos lados enfrentados se construyen con los fondos solapados, en vez de
  dejar uno de ellos con una sola fila libre y vacío. El solape de fondos solo se usa para rescatar celdas que se
  quedarían sin fondo suficiente para el edificio más estrecho, y solo hasta ese fondo; las manzanas anchas no cambian.
- Las reservas de fachada que ya cubre un esquinero de otro lado se descartan: no recortan los extremos de los lados
  largos para proteger una fachada que nunca se construye.
- Simulador: 23 manzanas nuevas del log del juego. Con 2 m de solape, en ellas la acera sin cubrir baja de 991 m a
  834 m, y en el conjunto (catálogo `game`) de 2944 m a 2617 m.

## 0.1.37
- La reserva de fachada usa el fondo del edificio más estrecho del catálogo (normalmente el 1x2), no el del menos
  profundo: en colecciones con edificios 2x1, una celda aislada de una sola fila no se puede rellenar con un 2x1, y
  antes volvían a aparecer esos huecos junto a las esquinas.
- Simulador: catálogos con nombre (`game` por defecto, `with-2x1`, `full`) que se eligen con `SIM_CATALOG`, porque
  cada colección tiene un surtido distinto. Con 2 m de solape, en `with-2x1` la acera sin cubrir baja de 1681 m a
  1615 m; `game` y `full` no cambian.

## 0.1.36
- Menos huecos en la fachada junto a las esquinas: cuando el catálogo no tiene edificios de una celda de fondo, ya no
  se queda ninguna celda de calle con una sola fila libre (imposible de rellenar).
  - Los edificios de un lado ya no ocupan las filas de detrás de la fachada de otro lado: se reserva tanto fondo como
    el edificio normal menos profundo del catálogo (antes solo la primera fila).
  - Se prefieren esquineros con al menos ese fondo; uno menos profundo (p. ej. un 1x1) solo si no hay otro que quepa.
- Simulador: catálogo como el del juego (sin edificios normales 1x1, con esquineros 1x1) y cuatro manzanas nuevas del
  juego. Con 2 m de solape, la acera sin cubrir baja de 2446 m a 1954 m en el conjunto de escenarios.

## 0.1.35
- Shift+clic en Find It ya no congela el juego ~0,45 s en cada edificio: las etiquetas de Find It se aplican cuando
  llevas 1 s sin añadir ni quitar (varios clics seguidos = un solo guardado de Find It), y la lista de ids de Find It
  solo se vuelve a leer si falta algún edificio o si un id ya no corresponde al mismo edificio (así nunca se etiqueta
  otro edificio con un id caducado).
- El log apunta cuánto tarda añadir un edificio y el guardado de etiquetas (ids y guardado de Find It por separado).

## 0.1.34
- El mod se llama Collections Builder en Opciones, en el panel y en la publicación.
- La versión ya no va en el nombre de las opciones: sale como etiqueta al final de la pestaña principal.
- "Overlap per joint" solo está en el panel del constructor; se quita de Opciones.

## 0.1.33
- Atajo nuevo para construir la vista previa (Y por defecto); solo actúa con la herramienta de manzanas activa y una
  vista previa generada.
- Teclas por defecto: Ctrl+Y abre y cierra la herramienta (antes Ctrl+B), T repite la vista previa (antes Ctrl+R) e
  Y construye. Si en un mismo frame se pulsan varios atajos, solo se aplica el primero (Ctrl+Y no construye).
- La nota del log que explica la alternativa elegida en un lado (alineado a la esquina o curva recortada) la decide
  quien crea la alternativa, en vez de deducirla del número de tramos.
- El log ya no repite los edificios existentes en cada vista previa: solo se escriben al elegir la zona.
  `extract_blocks.py` usa los de la selección cuando la vista previa no los trae.
- Log de creación del sistema en inglés, tooltip del solape corregido y comentarios quitados del harness de la UI.
- Tests: la selección recortada por un polígono no deja ningún edificio fuera del recorte ni de la manzana.

## 0.1.32
- Atajo de teclado para repetir la vista previa (Reshuffle), Ctrl+R por defecto y reasignable en Opciones > Atajos; solo actúa con la herramienta de manzanas activa y una zona elegida.

## 0.1.31
- Log de análisis: líneas `[datos]` con los puntos completos de cada acera y el contorno de cada edificio existente al
  elegir la zona, y en cada vista previa los existentes y el contorno en el mundo de cada edificio propuesto (tamaño,
  esquinero y nombre).
- `tools/extract_blocks.py` las usa si están (manzana exacta, existentes y última propuesta por cada solape); con
  logs antiguos reconstruye la manzana como antes. El simulador usa los existentes como obstáculos.

## 0.1.30
- Relleno final de celdas a la calle que quedan sin cubrir: se intenta meter un edificio normal de 1 o 2 celdas de
  ancho corriéndolo hasta 4 m (en pasos de 0,1 m), sin pisar a los demás más que el solape y sin salirse de la
  manzana. Cubre los huecos entre dos esquineros de calles largas en una calle corta (manzana de 40,7 m entre calles
  de 81 y 87 m: resuelta con 0,5 m si el catálogo tiene 1x1) y muchos huecos sueltos en curvas: en el simulador no
  empeora ningún escenario y, por ejemplo, Prospect con 2 m pasa de 32,9 a 24,9 m sin cubrir y Whitestone con
  Prospect de 8,2 a 1,9 m. Solo con densidad 100 %.
- Simulador: 10 manzanas nuevas reconstruidas del log del juego (sin sus edificios existentes).

## 0.1.29
- Curva que acaba en una esquina casi recta (90° ± 10°): si al meter "una celda más" el solape de las juntas de los
  últimos 16 m empujaría las celdas bajo el fondo del esquinero de la otra calle más de lo que permite el solape
  (solape de esas juntas + 16 m × desviación de los 90°), esas juntas van sin solape; si así no cabe la celda más,
  el sobrante se reparte en rendijas. En la manzana de Cobblestone (curva larga, 0,5 m) el esquinero se metía
  0,68 m en la penúltima celda de la curva y dejaba un hueco de 7,3 m; ahora la curva queda cubierta entera
  (12,7 -> 5,4 m sin cubrir en toda la manzana). Con 1 y 2 m no cambia.
- Simulador: manzana "Cobblestone, curva larga y calle corta", reconstruida del log del juego.

## 0.1.28
- Anarchy: el constructor lo enciende desde el propio mod (no desde el panel) mientras la pestaña Builder está abierta
  y el solape no es Off, comprobando que de verdad queda encendido; si se apaga a mano con la pestaña abierta, lo
  vuelve a encender. Al cerrar la pestaña, poner el solape en Off o salir del juego lo apaga solo si lo había
  encendido él. Antes lo hacía el panel con un "cambiar" a ciegas, que podía apagarlo si leía un estado antiguo. Si
  no se puede encender, el panel lo avisa junto a "Overlap per joint".
- Selección por polígono con varias manzanas: los tramos de manzanas distintas ya no se toman por tramos seguidos de
  la misma curva (podían cruzar los fondos y pisarse más que el solape). Un solo criterio de "tramos seguidos"
  (misma manzana, mismo lado, índices consecutivos y extremos a menos de 2,1 m) para el cruce de fondos y el cierre
  de huecos.
- Cruce de fondos entre tramos de una curva: nunca con giros de 90° o más (la fórmula lo permitía por error).
- Densidad 100 % ya no puede quitar edificios (ni el esquinero) cuando parte de la fila delantera está tapada.
- Elección de alineación por manzana con programación dinámica: mismo resultado que probar todas las combinaciones,
  sin el límite de 12 lados (antes, por encima, se abandonaba sin avisar).
- Una curva recortada que se queda sin tramos ya no cuenta como opción.
- Sin vista previa fallida cuando un mismo edificio está en las dos colecciones de la mezcla.
- Robustez: un fallo al dibujar la selección no bloquea la herramienta ni llena el log (los errores repetidos se
  registran una vez cada 10 s), cuadriláteros degenerados, listas vacías por defecto en la petición, lectura de
  edificios existentes por bloques, menos registros repetidos al quitar "Condemned".
- Código: `VirtualLots` y `EndGapCloser` repartidos en clases pequeñas (fusión de lados, tramos de curva, celdas,
  esquinas, elección de alineación, cadena del extremo, prueba de encaje y una estrategia por forma de cerrar el
  hueco); mismo resultado en el simulador. 10 tests nuevos.

## 0.1.27
- Si una calle tiene sobrante y con edificios de anchura normal no habría juntas suficientes para cerrarlo con el
  solape ni para repartirlo en rendijas de 1,5 m como mucho, se rellena solo con edificios de una celda de ancho.
  En un barrido de 6.864 rectángulos con medidas decimales (30 a 130 m) los resueltos pasan del 50,6 % al 57,4 % sin
  solape y del 65,3 % al 68,9 % con 0,5 m.
- Simulador: rectángulos con medidas decimales (35,8 × 35,8, 35,8 × 88,6, 67,3 × 52,1, 99,9 × 35,8).

## 0.1.26
- Cierre de huecos en los empalmes de tramos de una curva cuando un tramo tiene sobrante (antes solo en las puntas),
  intentándolo desde los dos tramos.
- Al meter un edificio o repartir el sobrante se prueba primero moviendo todos los edificios de la cadena y, si
  alguno choca, con menos; antes bastaba un choque en una curva larga para descartarlo todo.
- El extremo de la calle con más sobrante se atiende primero, para que los dos extremos no compitan por los mismos
  edificios.
- En calles cortas con esquina en las dos puntas, la reserva de la fila delantera deja libre al menos la celda central.

## 0.1.25
- Esquina donde llega una curva: si el esquinero no cabe, la curva se recorta por esa punta (hasta 4 m, en pasos de
  0,25 m) y se vuelve a repartir en tramos, de modo que el sobrante se reparte entre todas las juntas. Es una opción
  más de la elección por manzana: solo se usa si gana esquinas, y si empatan se prefiere la que deja más celdas.
- Un edificio metido en un hueco puede tocar de lado al esquinero inclinado de la otra calle sin pisarlo más que el
  solape permitido.

## 0.1.24
- En las curvas que giran hacia la manzana, los fondos de dos tramos seguidos pueden cruzarse hasta 4 m (antes 3 m)
  cuando hay solape: en una curva de radio 80 m con tramos de 2 celdas ya no se pierde la primera celda de cada tramo.

## 0.1.23
- La fila delantera de cada calle queda reservada: los edificios profundos de otra calle no pueden ocuparla con sus
  filas de fondo (salvo las dos celdas junto a una esquina, que son del esquinero). En manzanas estrechas se usan
  edificios menos profundos en vez de dejar la otra calle sin fachada. Los esquineros se reservan antes y no se ven
  afectados.

## 0.1.22
- Si el hueco del final de una calle no se puede cerrar ensanchando ni metiendo un edificio (o no hay solape), se
  reparte en rendijas iguales corriendo los edificios hacia él, siempre que cada rendija quede en 1,5 m o menos.
- El log de cada tira muestra el fondo libre de cada celda.
- Simulador: manzanas reales del juego reconstruidas desde el log (Whitestone, Prospect), medida de la acera con
  rayos hacia dentro (4 m), rendijas y cuñas inevitables de esquinas no rectas separadas de los huecos, y escenarios
  resueltos marcados en verde.

## 0.1.21
- Las esquinas redondeadas pequeñas (giro de 60° o más en menos de 40 m, con las calles rectas antes y después)
  cuentan como esquina: la calle se corta ahí, las dos acaban en esquina con esquinero y el arco queda libre.
  Las ondas de una calle sinuosa no se cortan.
- Si dos alineaciones dan las mismas esquinas, se prefiere la que llega hasta la esquina redondeada, para no dejar
  el sobrante junto al arco.

## 0.1.20
- Esquina donde acaba una curva: la calle recta se alinea a esa esquina (el sobrante pasa al otro extremo) si así
  hay más esquinas con esquinero; se prueban todas las combinaciones de la manzana y, si empatan, se queda la de antes.
- Si el esquinero de 2 de fondo no cabe en la esquina de una calle recta, se retranquea lo justo (en pasos de
  0,25 m) según el contorno real, no solo por el ángulo.
- Simulador: escenarios de esquinas (paralelogramos, trapecios, triángulos, lados curvos que acaban en esquina,
  esquinas redondeadas pequeñas), fachada marcada en cada edificio (en L en los esquineros), comprobación de
  esquinas, comparación de solapes por escenario y log del planificador.

## 0.1.19
- Sin cambios de comportamiento: la planificación de la vista previa (máscaras entre calles, esquinas, relleno,
  densidad, cierre de huecos y diagnóstico de acera) pasa del sistema del juego a `Core` (`PreviewPlanner`,
  `EndGapCloser`, `FootprintMask`, `FrontCoverage`, `CellFrame`), en C# puro y con tests.
- `BlockBuilderToolSystem` dividido por responsabilidad (selección, vista previa, Build, dibujo).
- Fuera los comentarios del código.
- Nuevo `BuildingCollections.Simulator` (no va en la release): ejecuta el mismo código de `Core` sobre rectángulos,
  diagonales y curvas con varios solapes y genera un informe HTML.

## 0.1.18
- El constructor trabaja con Anarchy encendido: si estaba apagado, lo enciende al abrir la pestaña Builder y lo vuelve
  a apagar al cerrarla. Fuera del panel las casillas "Anarchy" y "Overlap buildings": queda solo "Overlap per joint",
  de 0 (Off, sin solape) a 2 m (también en las opciones).

## 0.1.17
- Esquinas agudas (menos de 85° entre las dos aceras): el esquinero se corre hacia atrás lo justo para no salirse por
  la otra calle (16 m / tan α: ~2,8 m a 80°); queda un triángulo pequeño en la punta. Antes la celda de la esquina no
  cabía y las dos calles perdían casi todo el tramo.

## 0.1.16
- Giros muy cerrados (radio < ~16 m): en vez de saltarlos (hueco), se pone un tramo de una celda aunque la fachada se
  separe hasta 1,5 m de la acera.
- El sobrante de la curva se reparte también cuando un giro obligó a saltar vértices (entre los tramos desde el salto
  hasta la esquina); antes se quedaba entero en el último tramo.
- Las juntas entre tramos seguidos de una curva ya no se miden como "huecos" al cerrar finales de calle (salían
  huecos falsos de ~6 m y pruebas inútiles).
- Log: cada tira de la vista previa dice su lado y tramo.

## 0.1.15
- Curvas: el sobrante se reparte sin volver a elegir los tramos (al hacerlo, el final no caía en la esquina y la celda
  de más se descartaba aunque el solape lo permitiera). Con solape: los mismos tramos más uno de una celda al final, y
  el solape por junta justo para acabar en la esquina (bisección), ≈ (8 − sobrante) / (juntas + 1). Si no cabe, rendijas
  iguales; el log dice cuánto solape haría falta.
- Panel: "Overlap per joint" (0,5 a 2 m) vuelve debajo de "Overlap buildings" (es el mismo valor que en las opciones).

## 0.1.14
- Arreglado: al cambiar Overlap con una manzana elegida (modo Block), se volvía a elegir con el solape viejo y en cada
  vista previa se repetía la selección.
- Publicación: `publish.sh` (ModPublisher del Modding Toolchain) y `PublishConfiguration.xml` con el formato oficial,
  privado de momento; imágenes reducidas.

## 0.1.13
- Los errores del constructor (zona sin calles, manzana por encima del límite, nada cabe, elementos en rojo...) salen
  en rojo en el panel, con un doble destello al aparecer.

## 0.1.12
- Vista previa / Reshuffle más rápidos: al cerrar huecos, cada edificio de la cadena se comprueba una sola vez (no con
  cada candidato), el hueco se mide de metro en metro antes de afinar, y los choques se descartan antes por la caja
  envolvente. En la manzana de Cobblestone esa fase tardaba 600-750 ms.
- Log: tiempo total de la vista previa.

## 0.1.11
- Curvas: el sobrante (la curva casi nunca mide un múltiplo de 8 m) ya no queda en un solo hueco de hasta ~7 m (en la
  esquina o en medio de la curva). Con "Overlap buildings" se mete una celda más y el exceso se reparte como solape
  entre las juntas de la curva (como mucho el de las opciones por junta); si no cabe o no hay solape, se reparte en
  rendijas pequeñas iguales.
- Cambiar Overlap/Anarchy con una zona elegida la vuelve a elegir al pedir la vista previa (las tiras dependen del solape).

## 0.1.10
- "Overlap buildings" vuelve a ser una casilla en el panel (0,5 m por defecto). La cantidad por junta (0,5, 1, 1,5 o
  2 m) se elige en las opciones del mod ("Overlap per joint").

## 0.1.9
- Arreglado (regresión de 0.1.6): en una curva que acaba en esquina, el sobrante final (menos de una celda) se perdía y
  el esquinero quedaba ~4 m antes de la esquina, dejando un hueco en la calle de al lado (Cobblestone/Mill Lane).
  Ahora el último tramo se alarga por su recta hasta la esquina.

## 0.1.8
- Block: un clic en una zona que no está cerrada por calles ya no selecciona los bloques cercanos; avisa de usar Polygon.
- Nueva opción "Largest block for Block mode" (1-50 ha, 5 por defecto): una manzana más grande no se selecciona.
- Log: tiempos de la selección y de cada fase de la vista previa (para ver qué la hace lenta).

## 0.1.7
- Arreglado: en modo Block, algunos clics dentro de una manzana no la seleccionaban (error al alargar un lado hasta
  una esquina redondeada cuando el lado anterior ya se había alargado; dependía de por qué lado empezaba el contorno).
  El mismo error hacía fallar Polygon.

## 0.1.6
- Curvas: tramos más cortos (tolerancia de 0,5 m en vez de 2 m), así el giro se reparte entre más juntas
  (Cobblestone: de 40 m girando 21° a 16 m girando ~8°).
- La excepción de 0.1.5 se limita a tramos contiguos y solo si la cuña de los fondos es de 3 m o menos (a 16 m de fondo).

## 0.1.5
- Curvas con overlap: los tramos de una misma curva ya no se tapan entre sí por detrás; se acaban los huecos de ~8 m en cada junta.

## 0.1.4
Primera versión numerada (PR #3).
- Colecciones de edificios y constructor de manzanas (bloque o polígono), filtros, densidad y mezcla de colecciones.
- Esquinas: el primer y último tramo de cada lado llegan a la esquina real.
- Curvas: tramos de múltiplos exactos de 8 m, pegados por delante (sin huecos en la fachada).
- Densidad sobre toda la selección; contador de celdas a la calle.
- "Overlap buildings" con Anarchy: control de 0 (Off), 0,5, 1, 1,5 o 2 m por junta.
- Quitada la opción "Leave gaps".
