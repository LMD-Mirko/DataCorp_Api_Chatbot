const express = require('express');
const cors = require('cors');
const { responderChat, reiniciarConversacion, verificarConexion } = require('./chatbot');

const app = express();

// Función para obtener el puerto del servidor
const obtenerPuerto = () => {
  return process.env.PORT || 3001;
};

const PORT = obtenerPuerto();

app.use(cors());
app.use(express.json());

let apiDisponible = false;

const comprobarEstadoAPI = async () => {
  try {
    apiDisponible = await verificarConexion();
    console.log(`📊 DataCorp API - Estado: ${apiDisponible ? '✅ Conectado' : '❌ Desconectado'}`);
  } catch (error) {
    apiDisponible = false;
    console.error('🔥 Error al verificar la conexión con la API:', error);
  }
};

// Verificar conexión inicial y cada 5 minutos
comprobarEstadoAPI();
setInterval(comprobarEstadoAPI, 5 * 60 * 1000);

// Endpoint para verificar el estado del servicio
app.get('/api/status', async (req, res) => {
  try {
    apiDisponible = await verificarConexion();
    res.json({ 
      status: 'ok', 
      servicio: 'DataCorp Assistant - Sistema de Big Data',
      apiConectada: apiDisponible,
      version: '2.0.0',
      especialidad: 'Visualización de datos, APIs y MongoDB',
      sectores: ['Películas', 'Restaurantes', 'Estudiantes'],
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Error al verificar estado:', error);
    res.status(500).json({ 
      status: 'error',
      servicio: 'DataCorp Assistant',
      mensaje: 'Error al verificar la conexión con la API de Together',
      apiConectada: false,
      timestamp: new Date().toISOString()
    });
  }
});

// Endpoint principal para el chat sobre big data
app.post('/api/chat', async (req, res) => {
  try {
    if (!apiDisponible) {
      return res.status(503).json({
        status: 'error',
        mensaje: 'El servicio de DataCorp no está disponible',
        respuesta: '## 🚨 Servicio No Disponible\n\nLo siento, el **servicio de DataCorp** no está disponible en este momento.\n\n🔧 Estamos trabajando para **resolver el problema**.\n\n---\n\n📊 **Para consultas técnicas:**\n- Revisa la documentación de MongoDB\n- Consulta las APIs disponibles\n- Verifica la conexión a bases de datos'
      });
    }
    
    const { mensaje } = req.body;
    
    if (!mensaje || typeof mensaje !== 'string') {
      return res.status(400).json({
        status: 'error',
        mensaje: 'El mensaje es requerido y debe ser un texto válido'
      });
    }
    
    // Log mejorado para big data
    console.log(`📊 Procesando consulta de datos: "${mensaje.substring(0, 100)}${mensaje.length > 100 ? '...' : ''}"`);
    
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Tiempo de espera agotado')), 35000);
    });
    
    const respuesta = await Promise.race([
      responderChat(mensaje),
      timeoutPromise
    ]);
    
    return res.json({
      status: 'ok',
      respuesta,
      timestamp: new Date().toISOString(),
      servicio: 'DataCorp Assistant'
    });
    
  } catch (error) {
    console.error('🔥 Error en la API de DataCorp:', error);
    
    let mensaje = 'Error al procesar la consulta de datos';
    let statusCode = 500;
    let respuestaError = '## ⚠️ Error del Sistema\n\nLo siento, ocurrió un **error** al procesar tu consulta técnica.\n\n🔧 El equipo técnico ha sido **notificado**.';
    
    if (error.message === 'Tiempo de espera agotado') {
      mensaje = 'La consulta está tomando demasiado tiempo en procesarse';
      statusCode = 504;
      respuestaError = '## ⏱️ Tiempo Agotado\n\nTu consulta está tomando **demasiado tiempo**.\n\n💡 **Sugerencia:** Intenta con una pregunta **más específica** sobre visualización de datos o APIs.';
    }
    
    return res.status(statusCode).json({
      status: 'error',
      mensaje,
      respuesta: respuestaError,
      timestamp: new Date().toISOString(),
      servicio: 'DataCorp Assistant'
    });
  }
});

// Endpoint para reiniciar la conversación
app.post('/api/chat/reiniciar', (req, res) => {
  try {
    const mensaje = reiniciarConversacion();
    console.log('🔄 Conversación de DataCorp reiniciada');
    
    res.json({
      status: 'ok',
      mensaje: 'Conversación reiniciada correctamente',
      respuesta: mensaje,
      timestamp: new Date().toISOString(),
      servicio: 'DataCorp Assistant'
    });
  } catch (error) {
    console.error('❌ Error al reiniciar la conversación:', error);
    res.status(500).json({
      status: 'error',
      mensaje: 'Error al reiniciar la conversación',
      timestamp: new Date().toISOString(),
      servicio: 'DataCorp Assistant'
    });
  }
});

// Endpoint de información de la API
app.get('/api', (req, res) => {
  res.json({
    status: 'ok',
    servicio: '📊 DataCorp API - Sistema de Big Data',
    descripcion: 'Asistente especializado en visualización de datos, APIs y MongoDB',
    version: '2.0.0',
    caracteristicas: [
      '📈 Visualización de datos (tablas y gráficos)',
      '🔌 Consumo de APIs RESTful',
      '🗄️ Gestión de bases de datos MongoDB',
      '📊 Procesamiento de información masiva',
      '🎬 Sector películas: análisis y consultas',
      '🍕 Sector restaurantes: datos y estadísticas',
      '🎓 Sector estudiantes: gestión académica',
      '📝 Respuestas en formato Markdown mejorado'
    ],
    endpoints: [
      { 
        ruta: '/api/status', 
        método: 'GET', 
        descripción: 'Verificar el estado del servicio DataCorp' 
      },
      { 
        ruta: '/api/chat', 
        método: 'POST', 
        descripción: 'Consultar información técnica sobre big data', 
        body: { mensaje: 'string - Tu pregunta técnica' } 
      },
      { 
        ruta: '/api/chat/reiniciar', 
        método: 'POST', 
        descripción: 'Reiniciar la conversación' 
      }
    ],
    timestamp: new Date().toISOString(),
    documentacion: {
      mongodb: 'https://docs.mongodb.com',
      api_rest: 'https://restfulapi.net',
      data_visualization: 'https://www.tableau.com/learn/articles/data-visualization'
    }
  });
});

// Middleware para rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    mensaje: 'Ruta no encontrada en DataCorp API',
    servicio: 'DataCorp Assistant',
    sugerencia: 'Visita /api para ver los endpoints disponibles',
    timestamp: new Date().toISOString()
  });
});

// Iniciar el servidor
app.listen(PORT, () => {
  console.log('\n📊 =====================================');
  console.log('🚀 DATACORP API - SERVIDOR INICIADO');
  console.log('=====================================');
  console.log(`📡 Puerto: ${PORT}`);
  console.log(`🔗 URL API: http://localhost:${PORT}/api`);
  console.log(`📈 Estado: http://localhost:${PORT}/api/status`);
  console.log(`💬 Chat: POST http://localhost:${PORT}/api/chat`);
  console.log('=====================================');
  console.log('🔍 Verificando conexión con Together AI...');
  console.log('📊 Especialidad: Big Data y Visualización');
  console.log('🎯 Sectores: Películas, Restaurantes, Estudiantes');
  console.log('=====================================\n');
});