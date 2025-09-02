const axios = require('axios');
const API_KEY = 'tgp_v1_UBBxv9fJG_MtVIaYreHLY1RJ0WFsgn3ClnWS-YTWcKA';
const MODEL = "meta-llama/Llama-3.3-70B-Instruct-Turbo";
const MAX_HISTORIA = 20;
const MAX_TOKENS = 400; 

const CACHE_TIEMPO = 60 * 60 * 1000; 
const cacheRespuestas = new Map();

let historialConversacion = [];

const reiniciarConversacion = () => {
  historialConversacion = [];
  console.log("Conversación reiniciada");
  return "## 📊 Sistema DataCorp Reiniciado\n\nSoy **DataCorp Assistant**. ¿En qué puedo ayudarte con visualización de datos, APIs o gestión de información?";
};

const mejorarInstruccionesSistema = () => {
  return `Eres DataCorp Assistant, especialista en Big Data, visualización y APIs. Responde de forma CONCISA y TÉCNICA.

FORMATO REQUERIDO:
- Usa ## solo para el título principal
- Máximo 3-4 puntos por lista
- Respuestas técnicas pero claras
- Solo información esencial
- Usa **negrita** para conceptos clave
- Emojis solo cuando sean relevantes

ESPECIALIDAD: 
- Visualización de datos (tablas, gráficos)
- Consumo de APIs RESTful
- MongoDB y bases de datos NoSQL
- Procesamiento de datos masivos
- Sectores: películas, restaurantes, estudiantes

TONO: Profesional, técnico, sin relleno innecesario`;
};

const formatearMarkdown = (texto) => {
  // Limpiar básico
  let textoLimpio = texto.replace(/<\|.*?\|>/g, '').trim();
  textoLimpio = textoLimpio.replace(/user:.*|assistant:.*|system:.*/gi, '').trim();
  
  // Solo encabezado principal
  textoLimpio = textoLimpio.replace(/^([A-ZÁÉÍÓÚ][^:\n]*):$/gm, '## $1');
  
  // Listas simples
  textoLimpio = textoLimpio.replace(/^(\d+)\.\s*/gm, '$1. ');
  textoLimpio = textoLimpio.replace(/^[-*]\s*/gm, '- ');
  
  // Énfasis en palabras clave técnicas
  const palabrasClave = ['MongoDB', 'API', 'JSON', 'datos', 'visualización', 'gráficos', 'tablas', 'consulta', 'aggregation', 'pipeline'];
  palabrasClave.forEach(palabra => {
    const regex = new RegExp(`\\b(${palabra})\\b`, 'gi');
    textoLimpio = textoLimpio.replace(regex, '**$1**');
  });
  
  // Limpiar espacios extra
  textoLimpio = textoLimpio.replace(/\n{3,}/g, '\n\n');
  
  return textoLimpio.trim();
};

const limpiarRespuesta = (respuesta) => {
  let textoFormateado = formatearMarkdown(respuesta);
  
  // Asegurar título simple
  if (!textoFormateado.includes('##')) {
    textoFormateado = `## 📊 DataCorp Assistant\n\n${textoFormateado}`;
  }
  
  return textoFormateado;
};

const generarClaveCaché = () => {
  if (historialConversacion.length === 0) return '';
  
  const mensajesRecientes = historialConversacion.slice(-3);
  return mensajesRecientes.map(m => `${m.role}:${m.content}`).join('|');
};

const esTemaPermitido = (mensaje) => {
  const palabrasClave = [
    'programacion', 'big data', 'desarrollo', 'software', 'código', 'api', 'base de datos', 'mongodb', 'sql', 'nosql',
    'python', 'javascript', 'java', 'c++', 'c#', 'html', 'css', 'react', 'vue', 'angular', 'node.js', 'express', 'django',
    'flask', 'fastapi', 'docker', 'kubernetes', 'git', 'github', 'gitlab', 'aws', 'azure', 'gcp', 'cloud', 'servidor',
    'hosting', 'http', 'https', 'rest', 'graphql', 'json', 'xml', 'csv', 'datos', 'análisis', 'visualización',
    'machine learning', 'inteligencia artificial', 'algoritmo', 'estructura de datos', 'testing', 'debug', 'compilador',
    'intérprete', 'framework', 'librería', 'paquete', 'módulo', 'clase', 'función', 'variable', 'constante', 'objeto',
    'array', 'string', 'integer', 'boolean', 'null', 'undefined', 'promesa', 'async', 'await', 'callback', 'endpoint',
    'ruta', 'request', 'response', 'status code', 'header', 'body', 'autenticación', 'autorización', 'token', 'jwt',
    'oauth', 'api key', 'scraping', 'crawling', 'etl', 'data warehouse', 'data lake', 'hadoop', 'spark', 'kafka',
    'airflow', 'databricks', 'power bi', 'tableau', 'qlik', 'd3.js', 'matplotlib', 'seaborn', 'pandas', 'numpy',
    'scipy', 'scikit-learn', 'tensorflow', 'pytorch', 'keras'
  ];
  const mensajeEnMinusculas = mensaje.toLowerCase();
  return palabrasClave.some(palabra => mensajeEnMinusculas.includes(palabra));
};

const responderChat = async (mensajeUsuario) => {
  try {
    if (!mensajeUsuario || mensajeUsuario.trim() === '') {
      return "## ❓ Mensaje Vacío\n\nPregunta sobre **visualización de datos, APIs o MongoDB** para ayudarte.";
    }

    if (!esTemaPermitido(mensajeUsuario)) {
      return "## ❌ Tema no permitido\n\nNo fui entrenado para responder a esa pregunta. Por favor, haz una consulta sobre programación o big data.";
    }

    historialConversacion.push({
      role: "user",
      content: mensajeUsuario
    });

    
    if (historialConversacion.length > MAX_HISTORIA) {
      historialConversacion = historialConversacion.slice(-MAX_HISTORIA);
    }
    
    const claveCaché = generarClaveCaché();
    const entradaCaché = cacheRespuestas.get(claveCaché);
    
    if (entradaCaché && (Date.now() - entradaCaché.timestamp) < CACHE_TIEMPO) {
      console.log("Respuesta recuperada de caché");
      
      historialConversacion.push({
        role: "assistant",
        content: entradaCaché.respuesta
      });
      
      return entradaCaché.respuesta;
    }
    
    const mensajesIA = [
      {
        "role": "system",
        "content": mejorarInstruccionesSistema()
      },
      ...historialConversacion
    ];

    const response = await axios.post(
      'https://api.together.xyz/v1/chat/completions',
      {
        model: MODEL,
        messages: mensajesIA,
        max_tokens: MAX_TOKENS,
        temperature: 0.4,
        stop: ["<|eot_id|>", "<|end_of_text|>", "user:", "User:", "USER:", "Usuario:", "USUARIO:", "Human:"]
      },
      {
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    let respuesta = response.data.choices[0].message.content;
    respuesta = limpiarRespuesta(respuesta);
    
    cacheRespuestas.set(claveCaché, {
      respuesta,
      timestamp: Date.now()
    });
    
    if (cacheRespuestas.size > 100) {
      const primeraEntrada = cacheRespuestas.keys().next().value;
      cacheRespuestas.delete(primeraEntrada);
    }
    
    historialConversacion.push({
      role: "assistant",
      content: respuesta
    });

    return respuesta;
  } catch (error) {
    console.error("Error al conectar con la IA:", error.message);
    
    if (error.response) {
      console.error("Detalles del error:", error.response.data);
      
      if (error.response.status === 429) {
        return "## ⚠️ Servicio Saturado\n\nEstamos experimentando **mucho tráfico** en este momento.\n\n🕐 Por favor, **intenta de nuevo** en unos minutos.";
      }
    }
    
    return "## 🔧 Problemas Técnicos\n\nLo siento, estoy teniendo **problemas técnicos** temporales.\n\n🔄 ¿Podrías **intentarlo más tarde**?";
  }
};

const verificarConexion = async () => {
  try {
    await axios.get('https://api.together.xyz/v1/models', {
      headers: {
        'Authorization': `Bearer ${API_KEY}`
      }
    });
    return true;
  } catch (error) {
    console.error("Error de conexión con la API:", error.message);
    return false;
  }
};

module.exports = {
  responderChat,
  reiniciarConversacion,
  verificarConexion
};