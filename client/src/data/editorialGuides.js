export const GUIDE_CATEGORIES = [
  { key: 'todas', label: 'Todas las guías' },
  { key: 'cardiovascular', label: 'Salud Cardiovascular' },
  { key: 'metabolismo', label: 'Diabetes y Metabolismo' },
  { key: 'nutricion', label: 'Nutrición y Nutracéuticos' },
  { key: 'autocuidado', label: 'Estilo de Vida y Monitoreo' },
]

export const EDITORIAL_GUIDES = [
  {
    slug: 'hipertension-arterial-jovenes-guia-completa',
    category: 'cardiovascular',
    categoryLabel: 'Salud Cardiovascular',
    readingMinutes: 7,
    updatedAt: 'Diciembre 2026',
    normReference: 'Basado en lineamientos preventivos de la NOM-030-SSA2 y la OMS/OPS',
    title: 'Hipertensión arterial en jóvenes de 18 a 29 años: guía completa de prevención, valores normales y control diario',
    excerpt:
      'Aunque suele asociarse con adultos mayores, la presión arterial elevada comienza a gestarse en la juventud debido al exceso de sodio, el estrés crónico y el sedentarismo. Aprende a interpretar tus cifras y proteger tus arterias a tiempo.',
    highlights: [
      'La hipertensión suele no dar síntomas en sus primeros años, por lo que medir la presión al menos dos veces al año es fundamental.',
      'Reducir alimentos ultraprocesados y embutidos disminuye rápidamente la retención de sodio y mejora el tono vascular.',
      'Combinar 150 minutos semanales de actividad aeróbica con descanso nocturno regular puede bajar la presión sistólica entre 4 y 9 mmHg.',
    ],
    sections: [
      {
        heading: '¿Por qué la presión arterial también importa antes de los 30 años?',
        paragraphs: [
          'Durante mucho tiempo se pensó que la hipertensión arterial sistémica era un padecimiento exclusivo de personas mayores de 50 años. Sin embargo, las encuestas nacionales de salud en México muestran un incremento sostenido de cifras elevadas en adultos jóvenes de 18 a 29 años. El ritmo acelerado de estudios y trabajo, el consumo frecuente de comida rápida rica en sodio, las bebidas energéticas y las pocas horas de sueño someten al sistema cardiovascular a una sobrecarga silenciosa desde etapas tempranas.',
          'Cuando la sangre circula de forma crónica con mayor presión contra las paredes de las arterias, el endotelio —la capa interna que recubre los vasos sanguíneos— sufre microlesiones progresivas. Con el paso de los años, ese desgaste favorece la rigidez arterial, el engrosamiento del músculo cardíaco y el deterioro de órganos clave como el cerebro, los riñones y la retina. Detectar cifras limítrofes en la juventud permite revertir el riesgo mediante cambios accesibles antes de requerir tratamientos complejos.',
        ],
      },
      {
        heading: 'Cómo interpretar la presión sistólica y diastólica correctamente',
        paragraphs: [
          'Cada lectura de presión arterial se expresa mediante dos números medidos en milímetros de mercurio (mmHg). El primer número corresponde a la presión sistólica, que refleja la fuerza máxima con la que el corazón impulsa la sangre en cada latido. El segundo número representa la presión diastólica, es decir, la resistencia que mantienen las arterias mientras el corazón se relaja entre un latido y otro.',
          'Una sola medición aislada alta después de subir escaleras, tomar café o atravesar una situación estresante no equivale automáticamente a tener hipertensión. Para establecer un panorama real, conviene realizar mediciones en reposo durante varios días distintos, preferiblemente por la mañana y por la tarde, registrando tanto los valores como el contexto en que se tomaron.',
        ],
      },
      {
        heading: 'Factores modificables que elevan la presión en jóvenes tamaulipecos',
        paragraphs: [
          'El exceso de sodio oculto en botanas empaquetadas, sopas instantáneas, salsas comerciales y carnes frías es uno de los detonantes más comunes. Muchos jóvenes superan fácilmente los 2,000 miligramos de sodio diarios recomendados por la Organización Mundial de la Salud sin siquiera usar el salero en la mesa. A esto se suma un consumo insuficiente de potasio proveniente de verduras frescas, leguminosas, plátano y aguacate, mineral esencial para equilibrar el volumen de líquidos en el organismo.',
          'Otros factores determinantes incluyen el tabaquismo y el uso de vapeadores con nicotina —los cuales provocan vasoconstricción inmediata—, el sobrepeso abdominal, el abuso de bebidas con alto contenido de cafeína y taurina, y la falta de actividad física regular. Atender cualquiera de estos hábitos tiene un impacto medible y positivo en pocas semanas.',
        ],
      },
      {
        heading: 'Estrategias prácticas para mantener una presión arterial saludable',
        paragraphs: [
          'Adoptar el patrón de alimentación cardioprotector conocido como dieta DASH (enfocada en verduras variadas, frutas enteras, cereales integrales, lácteos bajos en grasa, pescado, nueces y semillas) contribuye a estabilizar el sistema vascular. Sustituir la sal de mesa excesiva por especias naturales como orégano, ajo, comino, limón y hierbas aromáticas conserva el sabor de los platillos tradicionales sin sobrecargar los riñones.',
          'Asimismo, incorporar pausas activas cada hora si estudias o trabajas frente a una computadora, caminar a paso firme durante 30 minutos al día y practicar técnicas de respiración lenta por la noche reduce la actividad del sistema nervioso simpático y protege el corazón de forma constante.',
        ],
      },
    ],
    referenceTable: {
      title: 'Clasificación orientativa de presión arterial en adultos en reposo',
      headers: ['Categoría', 'Sistólica (mmHg)', 'Diastólica (mmHg)', 'Acción preventiva recomendada'],
      rows: [
        ['Óptima / Normal', 'Menor a 120', 'Menor a 80', 'Mantener hábitos saludables y chequeo anual'],
        ['Elevada / Limítrofe', '120 – 129', 'Menor a 80', 'Reducir sodio, aumentar ejercicio y vigilar mensualmente'],
        ['Hipertensión Etapa 1', '130 – 139', 'o 80 – 89', 'Valoración médica preventiva y bitácora semanal'],
        ['Hipertensión Etapa 2', '140 o más', 'o 90 o más', 'Consulta médica pronta para evaluación y manejo clínico'],
      ],
    },
    faqs: [
      {
        q: '¿Si no siento dolor de cabeza ni mareos puedo tener la presión alta?',
        a: 'Sí. A la hipertensión se le conoce como "el enemigo silencioso" precisamente porque en la gran mayoría de las personas no produce síntomas evidentes hasta que las cifras son muy altas o existe daño acumulado.',
      },
      {
        q: '¿Las bebidas energéticas alteran la presión arterial?',
        a: 'Las bebidas con altas dosis de cafeína, azúcares y estimulantes pueden generar aumentos agudos en la frecuencia cardíaca y en la presión arterial, especialmente si se mezclan con desvelo o estrés.',
      },
    ],
  },
  {
    slug: 'diabetes-tipo-2-prevencion-glucosa',
    category: 'metabolismo',
    categoryLabel: 'Diabetes y Metabolismo',
    readingMinutes: 8,
    updatedAt: 'Diciembre 2026',
    normReference: 'Basado en criterios clínicos de la NOM-015-SSA2 y guías metabólicas OMS',
    title: 'Diabetes tipo 2 y resistencia a la insulina: cómo interpretar tus niveles de glucosa y prevenir complicaciones',
    excerpt:
      'La resistencia a la insulina puede desarrollarse años antes de un diagnóstico formal de diabetes. Conoce los rangos de glucosa en ayuno, el papel del índice glucémico y cómo construir platos equilibrados.',
    highlights: [
      'Una glucosa en ayuno entre 100 y 125 mg/dL indica prediabetes: una ventana clave donde el cambio de hábitos es altamente efectivo.',
      'El orden en que consumes tus alimentos (primero fibra y verduras, luego proteínas y al final carbohidratos) atenúa los picos de glucosa.',
      'La pérdida moderada del 5 % al 7 % del peso corporal en personas con sobrepeso reduce drásticamente el riesgo de progresar a diabetes tipo 2.',
    ],
    sections: [
      {
        heading: 'Entendiendo la relación entre glucosa e insulina',
        paragraphs: [
          'Cada vez que ingerimos alimentos con carbohidratos, nuestro sistema digestivo los transforma en glucosa, el combustible principal de las células del cerebro y los músculos. Para que esa glucosa salga del torrente sanguíneo y entre a las células, el páncreas libera insulina, una hormona que actúa como llave biológica.',
          'Cuando existe exceso de grasa visceral, sedentarismo crónico o un consumo reiterado de azúcares simples, las células comienzan a responder con menor eficiencia a esa señal. Este fenómeno se llama resistencia a la insulina: el páncreas compensa produciendo cantidades mayores de la hormona hasta que, con el tiempo, se agota y los niveles de glucosa en sangre permanecen elevados.',
        ],
      },
      {
        heading: 'Señales tempranas que suelen pasar desapercibidas',
        paragraphs: [
          'Antes de que aparezcan los síntomas clásicos de la diabetes —como sed intensa, necesidad frecuente de orinar, cansancio marcado o visión borrosa—, el cuerpo suele enviar pistas sutiles. Entre ellas destacan la somnolencia pesada justo después de comidas abundantes en harinas o refrescos, dificultad para concentrarse y la aparición de zonas oscurecidas y aterciopeladas en los pliegues del cuello, axilas o nudillos (conocida como acantosis nigricans).',
          'Si tienes antecedentes familiares de diabetes en padres o hermanos, tuviste peso elevado al nacer o presentas circunferencia abdominal aumentada, realizarte una medición de glucosa en ayuno una vez al año constituye una medida preventiva inteligente y accesible en cualquier centro de salud.',
        ],
      },
      {
        heading: 'Índice glucémico y combinación inteligente de alimentos',
        paragraphs: [
          'No todos los carbohidratos elevan el azúcar en sangre a la misma velocidad. Los refrescos, jugos embotellados, pan dulce y cereales azucarados se absorben en minutos y provocan picos bruscos seguidos de caídas rápidas que generan más antojo. Por el contrario, los alimentos ricos en fibra soluble —como nopal, avena integral, frijoles, lentejas, chía, linaza y verduras de hoja verde— forman un gel natural en el intestino que ralentiza la absorción de glucosa.',
          'Una estrategia sumamente práctica consiste en armar tus comidas bajo la regla del plato equilibrado: la mitad del plato con verduras frescas o cocidas, un cuarto con proteína magra (huevo, pollo, pescado, queso fresco o leguminosas) y el último cuarto con carbohidratos complejos como tortilla de maíz, arroz integral o avena. Combinar grasas saludables como aguacate o nueces también estabiliza la curva glucémica postprandial.',
        ],
      },
      {
        heading: 'El músculo como aliado metabólico después de comer',
        paragraphs: [
          'El tejido muscular es el mayor consumidor de glucosa del cuerpo humano. Al contraer los músculos durante una caminata ligera de 15 a 20 minutos después de comer, las fibras musculares captan glucosa incluso con menor dependencia de la insulina. Realizar ejercicio de fuerza dos o tres veces por semana aumenta la sensibilidad celular de forma sostenida durante 24 a 48 horas posteriores a cada sesión.',
        ],
      },
    ],
    referenceTable: {
      title: 'Valores de referencia orientativos para glucosa capilar / venosa',
      headers: ['Prueba', 'Rango normal', 'Prediabetes / Riesgo', 'Criterio médico de alarma'],
      rows: [
        ['Glucosa en ayuno (8 horas)', '70 – 99 mg/dL', '100 – 125 mg/dL', '126 mg/dL o más en dos tomas'],
        ['Glucosa 2 horas postprandial', 'Menor a 140 mg/dL', '140 – 199 mg/dL', '200 mg/dL o más'],
        ['Hemoglobina glucosilada (HbA1c)', 'Menor a 5.7 %', '5.7 % – 6.4 %', '6.5 % o mayor'],
      ],
    },
    faqs: [
      {
        q: '¿El consumo de fruta entera es malo para prevenir la diabetes?',
        a: 'No. La fruta entera aporta agua, fibra, vitaminas y antioxidantes que modulan la absorción de sus azúcares naturales. Lo recomendable es evitar jugos colados y bebidas endulzadas, priorizando piezas enteras en porciones moderadas.',
      },
      {
        q: '¿Por qué es importante medir también la glucosa después de comer?',
        a: 'Algunas personas mantienen cifras aceptables en ayuno pero presentan picos elevados dos horas después de ingerir alimentos. Identificar qué platillos disparan tus valores te ayuda a ajustar combinaciones nutricionales.',
      },
    ],
  },
  {
    slug: 'alimentacion-cardioprotectora-nutraceuticos-tamaulipas',
    category: 'nutricion',
    categoryLabel: 'Nutrición y Nutracéuticos',
    readingMinutes: 6,
    updatedAt: 'Diciembre 2026',
    normReference: 'Enfoque nutricional preventivo OMS/FAO y fitoquímica alimentaria aplicada',
    title: 'Alimentación cardioprotectora y nutracéuticos regionales: guía práctica para cuidar tus arterias',
    excerpt:
      'Los compuestos bioactivos presentes en alimentos naturales como el cacao puro, nopal, ajo negro, chía, canela y orégano pueden apoyar la salud vascular cuando se integran dentro de una dieta equilibrada.',
    highlights: [
      'Un nutracéutico es un alimento o ingrediente natural con compuestos bioactivos que aportan beneficios preventivos respaldados por la ciencia.',
      'Los flavanoles del cacao sin azúcar favorecen la producción de óxido nítrico, ayudando a la elasticidad arterial.',
      'Los nutracéuticos son un complemento alimenticio y nunca deben sustituir medicamentos prescritos por un médico.',
    ],
    sections: [
      {
        heading: 'Qué es un alimento funcional o nutracéutico y cómo actúa',
        paragraphs: [
          'El término nutracéutico combina las palabras nutrición y farmacéutico para describir alimentos o ingredientes derivados de fuentes naturales que, además de aportar nutrientes básicos, contienen compuestos bioactivos —como polifenoles, fibra soluble, ácidos grasos omega-3 y compuestos organosulfurados— capaces de modular procesos inflamatorios y oxidativos en el organismo.',
          'El estrés oxidativo en los vasos sanguíneos ocurre cuando radicales libres dañan el colesterol LDL y promueven la formación de placas que estrechan las arterias. Una dieta rica en antioxidantes vegetales actúa neutralizando ese proceso desde la alimentación cotidiana.',
        ],
      },
      {
        heading: 'Ingredientes regionales de Tamaulipas con potencial cardioprotector',
        paragraphs: [
          'Diversos desarrollos locales acreditados con el distintivo Hecho en Tamaulipas combinan ingredientes tradicionales mexicanos de alto valor nutricional. El cacao amargo sin azúcares añadidos destaca por su concentración de epicatequinas y flavanoles, asociados con una mejor función endotelial. Por su parte, el nopal aporta mucílagos y fibra insoluble que ayudan a moderar la absorción intestinal de azúcares y grasas.',
          'Otros ingredientes valiosos incluyen el ajo negro fermentado —que concentra S-alil-cisteína con propiedades antioxidantes y apoyo a la circulación—, la canela, el jengibre, la chía y la linaza (fuentes vegetales de ácido alfa-linolénico omega-3 y lignanos). Integrarlos en porciones adecuadas dentro de colaciones o bebidas sin azúcar refuerza la calidad nutricional diaria.',
        ],
      },
      {
        heading: 'Cómo leer etiquetas antes de elegir un producto saludable',
        paragraphs: [
          'Muchos productos comerciales se anuncian como saludables, pero en su lista de ingredientes colocan jarabe de maíz de alta fructosa, aceites parcialmente hidrogenados o exceso de harinas refinadas en los primeros tres lugares. Una regla útil es revisar siempre la lista de ingredientes en orden descendente de cantidad y comprobar que la fibra dietética y el porcentaje real de cacao o grano entero predominen sobre los azúcares añadidos.',
        ],
      },
      {
        heading: 'Uso responsable y acompañamiento clínico',
        paragraphs: [
          'Aunque los productos nutracéuticos elaborados con ingredientes naturales pueden servir como excelentes aliados preventivos en el control glucémico o lipídico, no reemplazan un diagnóstico médico oportuno ni los fármacos indicados para diabetes o hipertensión. Si ya tomas medicamentos anticoagulantes o hipoglucemiantes, consulta con tu médico antes de incorporar suplementos concentrados para evitar interacciones.',
        ],
      },
    ],
    referenceTable: {
      title: 'Compuestos bioactivos comunes y sus fuentes alimentarias naturales',
      headers: ['Ingrediente natural', 'Compuesto clave', 'Beneficio preventivo principal', 'Forma recomendada de consumo'],
      rows: [
        ['Cacao amargo (>= 70 %)', 'Flavanoles y polifenoles', 'Apoyo a la vasodilatación y salud endotelial', 'En porciones pequeñas sin azúcar añadida'],
        ['Nopal y avena', 'Fibra soluble (betaglucanos/mucílago)', 'Control de picos de glucosa y colesterol LDL', 'Fresco, cocido o combinado en comidas principales'],
        ['Chía y linaza', 'Ácido alfa-linolénico (Omega-3) y lignanos', 'Balance lipídico y efecto antiinflamatorio', 'Hidratadas o molidas en yogur, agua o ensaladas'],
        ['Ajo negro y orégano', 'S-alil-cisteína y polifenoles', 'Protección antioxidante y apoyo circulatorio', 'Como condimento diario o ingrediente funcional'],
      ],
    },
    faqs: [
      {
        q: '¿Puedo dejar mi medicamento para la presión si consumo cacao amargo o ajo negro?',
        a: 'No. Ningún alimento funcional o suplemento sustituye el tratamiento farmacológico recetado. Su función es complementar una alimentación saludable bajo supervisión profesional.',
      },
      {
        q: '¿Qué diferencia hay entre chocolate comercial y chocolate nutracéutico amargo?',
        a: 'Los chocolates comerciales suelen contener más del 50 % de azúcar y grasas añadidas que anulan los beneficios del cacao; los nutracéuticos amargos priorizan cacao puro, fibra y cero azúcares refinados.',
      },
    ],
  },
  {
    slug: 'colesterol-trigliceridos-perfil-lipidico',
    category: 'cardiovascular',
    categoryLabel: 'Salud Cardiovascular',
    readingMinutes: 6,
    updatedAt: 'Diciembre 2026',
    normReference: 'Guías clínicas de prevención de dislipidemias y riesgo aterosclerótico',
    title: 'Colesterol LDL, HDL y triglicéridos: guía práctica para entender tu perfil lipídico y proteger el corazón',
    excerpt:
      'El perfil de lípidos en sangre es mucho más que un solo número de colesterol total. Descubre la diferencia entre colesterol LDL, HDL y triglicéridos, y qué hábitos transforman tus resultados.',
    highlights: [
      'Los triglicéridos elevados suelen responder directamente al exceso de azúcares líquidos, harinas blancas y alcohol, no solo a las grasas.',
      'El colesterol HDL ayuda a recoger el exceso de lípidos de las arterias y aumenta con el ejercicio aeróbico constante.',
      'Sustituir grasas trans y fritura profunda por aceite de oliva, aguacate y nueces mejora el equilibrio lipídico.',
    ],
    sections: [
      {
        heading: 'Desmitificando el colesterol en la juventud',
        paragraphs: [
          'El colesterol no es un veneno en sí mismo: nuestro hígado lo fabrica de manera natural porque es indispensable para construir membranas celulares, sintetizar vitamina D y producir hormonas. El problema aparece cuando se altera la proporción de las lipoproteínas que lo transportan a través de la sangre.',
          'Las lipoproteínas de baja densidad (LDL) llevan colesterol hacia los tejidos; cuando circulan en exceso y se oxidan, tienden a depositarse en la pared arterial formando placas de ateroma. Por otro lado, las lipoproteínas de alta densidad (HDL) desempeñan una función protectora de limpieza, devolviendo el colesterol sobrante hacia el hígado para su eliminación.',
        ],
      },
      {
        heading: 'Por qué suben los triglicéridos en personas jóvenes',
        paragraphs: [
          'Muchas personas se sorprenden al ver triglicéridos por encima de 150 mg/dL en un análisis de laboratorio a pesar de evitar carnes grasosas. Esto sucede porque el hígado convierte rápidamente el exceso de calorías provenientes de refrescos, jugos industrializados, pan dulce, alcohol y porciones grandes de carbohidratos refinados en triglicéridos listos para almacenarse.',
          'Por esta razón, eliminar bebidas azucaradas, reducir el consumo de alcohol y preferir agua simple junto con carbohidratos ricos en fibra suele reducir los triglicéridos de forma notable en cuestión de semanas.',
        ],
      },
      {
        heading: 'Grasas saludables vs. grasas perjudiciales',
        paragraphs: [
          'En lugar de seguir dietas extremadamente bajas en grasa —que muchas veces se compensan con más azúcar—, la evidencia actual recomienda cambiar la calidad de las grasas. Las grasas monoinsaturadas y poliinsaturadas presentes en el aguacate, aceite de oliva extra virgen, almendras, nueces, semillas y pescados azules reducen el colesterol LDL sin bajar el HDL.',
          'En contraste, conviene evitar las grasas trans industriales (presentes en margarinas hidrogenadas, bollería empaquetada y alimentos fritos reutilizando aceite) y moderar el consumo diario de cortes grasos, chicharrón y lácteos enteros.',
        ],
      },
    ],
    referenceTable: {
      title: 'Valores orientativos del perfil de lípidos en ayuno (adultos)',
      headers: ['Indicador', 'Nivel deseable', 'Límite alto', 'Alto / Atención médica'],
      rows: [
        ['Colesterol Total', 'Menor a 200 mg/dL', '200 – 239 mg/dL', '240 mg/dL o mayor'],
        ['Colesterol LDL ("malo")', 'Menor a 100 mg/dL', '130 – 159 mg/dL', '160 mg/dL o mayor'],
        ['Colesterol HDL ("protector")', '60 mg/dL o mayor', '40 – 59 mg/dL', 'Menor a 40 mg/dL (bajo)'],
        ['Triglicéridos', 'Menor a 150 mg/dL', '150 – 199 mg/dL', '200 mg/dL o mayor'],
      ],
    },
    faqs: [
      {
        q: '¿Cuántas horas de ayuno necesito para un estudio de colesterol y triglicéridos?',
        a: 'Por lo general se recomienda un ayuno de 9 a 12 horas sin alimentos ni bebidas calóricas (solo agua natural), evitando alcohol las 24 horas previas.',
      },
      {
        q: '¿Puedo tener triglicéridos altos si soy delgado?',
        a: 'Sí. Factores genéticos, dietas altas en azúcares refinados y falta de actividad física pueden elevar los triglicéridos incluso en personas con peso normal.',
      },
    ],
  },
  {
    slug: 'ejercicio-sueno-estres-salud-cardiaca',
    category: 'autocuidado',
    categoryLabel: 'Estilo de Vida y Monitoreo',
    readingMinutes: 6,
    updatedAt: 'Diciembre 2026',
    normReference: 'Recomendaciones de actividad física OMS y salud mental preventiva',
    title: 'Actividad física, higiene del sueño y manejo del estrés: tres pilares para un corazón fuerte',
    excerpt:
      'Cuidar el corazón no depende únicamente de lo que comes. Descubre cómo la falta de sueño y el estrés académico o laboral elevan el cortisol y cómo diseñar una rutina realista de ejercicio.',
    highlights: [
      'Dormir menos de 6 horas de forma habitual aumenta hormonas de estrés, apetito por carbohidratos simples y presión arterial nocturna.',
      'No necesitas un gimnasio costoso: caminar rápido, andar en bicicleta o hacer rutinas de fuerza en casa protege el miocardio.',
      'Alternar períodos de estudio o trabajo con pausas de respiración diafragmática mejora la frecuencia cardíaca en reposo.',
    ],
    sections: [
      {
        heading: 'Cómo impacta el estrés sostenido al sistema cardiovascular',
        paragraphs: [
          'Ante un examen importante, una fecha límite laboral o un problema personal, el organismo activa la respuesta de alerta liberando adrenalina y cortisol. En situaciones puntuales esto resulta útil; el desgaste aparece cuando ese estado de alarma nunca se apaga. La exposición prolongada al cortisol mantiene elevados el ritmo cardíaco, la tensión muscular, la glucosa circulante y la presión arterial.',
          'Aprender a identificar las señales tempranas de sobrecarga —como mandíbula apretada, irritabilidad, insomnio o palpitaciones en reposo— permite intervenir con técnicas sencillas de regulación antes de que deriven en agotamiento físico o emocional.',
        ],
      },
      {
        heading: 'Higiene del sueño: el reparador nocturno olvidado',
        paragraphs: [
          'Durante las fases profundas del sueño, la presión arterial desciende de forma fisiológica (un fenómeno protector conocido como patrón dipper), el músculo cardíaco reduce su carga de trabajo y se equilibran las hormonas que regulan el hambre y la saciedad, como la leptina y la grelina.',
          'Para proteger la calidad del descanso en jóvenes de 18 a 29 años resulta muy efectivo mantener un horario constante para despertar, evitar pantallas luminosas 45 minutos antes de dormir, no ingerir cafeína después de las 3:00 p.m. y procurar una habitación fresca y oscura de 7 a 8 horas cada noche.',
        ],
      },
      {
        heading: 'Plan realista de 150 minutos semanales de movimiento',
        paragraphs: [
          'La Organización Mundial de la Salud recomienda acumular al menos 150 minutos semanales de actividad física aeróbica de intensidad moderada, o 75 minutos de actividad vigorosa, combinados con dos sesiones de fortalecimiento muscular. Si hoy llevas una vida sedentaria, el mejor punto de partida son bloques cortos de 15 a 20 minutos diarios de caminata rápida, subir escaleras o bailar.',
          'La clave no radica en exigirte sesiones extenuantes el primer día, sino en elegir una actividad disfrutable que puedas sostener mes tras mes, escuchando siempre las señales de tu cuerpo.',
        ],
      },
    ],
    referenceTable: {
      title: 'Metas semanales prácticas de autocuidado cardiovascular',
      headers: ['Pilar', 'Meta recomendada', 'Ejemplo accesible diario', 'Indicador de progreso'],
      rows: [
        ['Ejercicio aeróbico', '150 min / semana', 'Caminata rápida de 30 min, 5 días', 'Menor fatiga al subir escaleras'],
        ['Fuerza muscular', '2 días / semana', 'Sentadillas, lagartijas y planchas suaves', 'Mayor tono y sensibilidad insulínica'],
        ['Sueño reparador', '7 – 8 horas / noche', 'Apagar pantallas 45 min antes de dormir', 'Despertar con energía estable'],
        ['Pausas antiestrés', '5 – 10 min / día', 'Respiración lenta 4-4-6 entre actividades', 'Menor pulso en reposo'],
      ],
    },
    faqs: [
      {
        q: '¿El ejercicio ligero como caminar realmente ayuda al corazón?',
        a: 'Sí. Caminar a paso firme eleva suavemente el pulso, mejora la circulación periférica, reduce la rigidez arterial y ayuda a controlar tanto la glucosa como la presión.',
      },
      {
        q: '¿Qué frecuencia cardíaca en reposo es habitual en adultos jóvenes?',
        a: 'En condiciones normales de reposo suele ubicarse entre 60 y 100 latidos por minuto; en personas físicamente activas puede situarse cerca de 50 a 65 latidos por minuto.',
      },
    ],
  },
  {
    slug: 'monitoreo-preventivo-signos-vitales-casa',
    category: 'autocuidado',
    categoryLabel: 'Estilo de Vida y Monitoreo',
    readingMinutes: 5,
    updatedAt: 'Diciembre 2026',
    normReference: 'Técnica estandarizada de automedición clínica domiciliaria',
    title: 'Cómo medir correctamente tu presión arterial, glucosa e IMC en casa paso a paso',
    excerpt:
      'Una medición mal tomada puede generar falsas alarmas o ocultar un riesgo real. Aprende la postura adecuada para el baumanómetro, los cuidados previos con el glucómetro y el cálculo correcto de tu IMC.',
    highlights: [
      'Reposar 5 minutos sentado con la espalda apoyada y los pies en el suelo evita lecturas falsamente elevadas de presión.',
      'Lavar y secar bien las manos con agua y jabón antes de usar el glucómetro impide contaminar la muestra con restos de alimentos.',
      'El Índice de Masa Corporal (IMC) es una referencia útil de tamizaje que conviene complementar con el perímetro de cintura.',
    ],
    sections: [
      {
        heading: 'Errores frecuentes al tomarse la presión arterial en casa',
        paragraphs: [
          'Muchas lecturas alteradas ocurren simplemente por errores de técnica. Medirse la presión con la vejiga llena, cruzar las piernas, hablar durante el inflado del brazalete, apoyar el brazo muy abajo o colocar el manguito sobre ropa gruesa puede sumar entre 5 y 20 mmHg artificiales al resultado.',
          'Para obtener una cifra confiable: evita café, ejercicio o tabaco 30 minutos antes; siéntate en silencio durante 5 minutos con la espalda recargada y ambos pies planos sobre el piso; apoya el brazo sobre una mesa a la altura del corazón y realiza dos mediciones separadas por un minuto para anotar el promedio.',
        ],
      },
      {
        heading: 'Buenas prácticas al usar un glucómetro capilar',
        paragraphs: [
          'Antes de puncionar la yema del dedo, lava tus manos con agua tibia y jabón y sécalas completamente. No uses alcohol en exceso sin dejar evaporar, ya que puede irritar la piel y diluir la gota. Realiza la punción en el costado del dedo —donde hay menos terminaciones nerviosas que en el centro— y verifica la fecha de caducidad de las tiras reactivas.',
          'Anota siempre la fecha, la hora exacta y si la toma fue en ayuno o dos horas después del primer bocado de comida; esa distinción resulta indispensable para que un profesional interprete correctamente tus tendencias.',
        ],
      },
      {
        heading: 'Cómo interpretar el Índice de Masa Corporal (IMC) y la cintura',
        paragraphs: [
          'El IMC se obtiene dividiendo tu peso en kilogramos entre tu estatura en metros elevada al cuadrado. Aunque ofrece una guía rápida sobre bajo peso, peso saludable, sobrepeso u obesidad, no distingue entre masa muscular y grasa corporal. Por ello resulta muy útil medir también la circunferencia de la cintura a la altura del punto medio entre la última costilla y la cresta de la cadera al exhalar suavemente.',
          'Un perímetro abdominal elevado se asocia con mayor acumulación de grasa visceral alrededor de órganos vitales, por lo que vigilar ambos indicadores ofrece una evaluación preventiva mucho más completa.',
        ],
      },
    ],
    referenceTable: {
      title: 'Lista de verificación rápida antes de registrar tus signos vitales',
      headers: ['Medición', 'Preparación previa', 'Postura / Técnica clave', 'Dato extra que conviene anotar'],
      rows: [
        ['Presión arterial', '5 min de reposo, vejiga vacía, sin café/tabaco 30 min', 'Sentado, espalda apoyada, brazo a altura del corazón', 'Hora y si estabas en reposo o tras esfuerzo'],
        ['Glucosa capilar', 'Manos lavadas con agua y jabón y bien secas', 'Punción en el borde lateral del dedo, tira vigente', 'Ayuno vs. 2 horas después de comer'],
        ['Peso e IMC', 'Pesar por la mañana con ropa ligera, sin calzado', 'Báscula sobre superficie plana y rígida', 'Perímetro de cintura en centímetros'],
      ],
    },
    faqs: [
      {
        q: '¿Es mejor el baumanómetro de brazo o el de muñeca?',
        a: 'Los equipos digitales automáticos validados de brazo superior suelen ser más precisos y consistentes siempre que el brazalete corresponda al tamaño del brazo.',
      },
      {
        q: '¿Cuándo debo acudir de inmediato a urgencias por una lectura alta?',
        a: 'Si presentas presión igual o superior a 180/120 mmHg acompañada de dolor de pecho, falta de aire, debilidad repentina o dificultad para hablar, acude de inmediato a urgencias o llama al 911.',
      },
    ],
  },
]

export function getGuideBySlug(slug) {
  return EDITORIAL_GUIDES.find(g => g.slug === slug) || null
}
