# DataCorp API Chatbot

<div align="center">
  <pre>
  ____        _      ____   ___   ____
 |  _ \  __ _| | __ / ___| / _ \ / ___|
 | | | |/ _` | |/ / \___ \| | | | |
 | |_| | (_| |   <   ___) | |_| | |___
 |____/ \__,_|_|\_\ |____/ \___/ \____|
  </pre>
</div>

API REST para un chatbot inteligente especializado en Big Data y Programación, que utiliza la API de Together para proporcionar respuestas conversacionales.

## 🚀 Características

- Endpoint REST para interacción con el chatbot.
- **Especializado en temas de Big Data y Programación.**
- Verificación automática del estado de la API.
- Manejo de errores y timeouts.
- Capacidad de reiniciar conversaciones.
- CORS habilitado para integración con frontends.
- Monitoreo del estado del servicio.

## 📋 Prerrequisitos

- Node.js (versión recomendada: 14.x o superior)
- npm (incluido con Node.js)
- Conexión a internet para acceder a la API de Together

## 🔧 Instalación

1.  Clona el repositorio en tu máquina local.

2.  Navega al directorio del proyecto:
    ```bash
    cd DataCorp_Api_Chatbot
    ```

3.  Instala las dependencias:
    ```bash
    npm install
    ```

4.  (Opcional) Configura las variables de entorno. Puedes crear un archivo `.env` o definirlas directamente.
    ```bash
    PORT=3001  # Puerto opcional, por defecto es 3001
    ```

## 🚀 Uso

1.  Inicia el servidor:
    ```bash
    npm start
    ```

El servidor se iniciará en `http://localhost:3001` (o el puerto especificado).

## 📡 Endpoints Disponibles

### GET /api/status
Verifica el estado del servicio y la conexión con la API de Together.

### POST /api/chat
Envía un mensaje al chatbot. **Importante:** El chatbot solo responderá a preguntas relacionadas con **programación y big data**.

**Body:**
```json
{
    "mensaje": "Tu pregunta sobre big data o programación"
}
```

### POST /api/chat/reiniciar
Reinicia la conversación actual del chatbot.

### GET /api
Muestra información detallada sobre los endpoints disponibles y la configuración de la API.

## ⚙️ Configuración

El servidor está configurado para:
- Usar el puerto `3001` por defecto (o el especificado en la variable de entorno `PORT`).
- Verificar la conexión con la API de IA cada 5 minutos.
- Implementar un timeout de 35 segundos para las respuestas del chatbot.

## 🛠️ Tecnologías Utilizadas

- Node.js
- Express.js
- Axios
- CORS

## 📦 Dependencias Principales

- `express`: ^4.21.2
- `axios`: ^1.11.0
- `cors`: ^2.8.5

## ✨ Características Adicionales

- Manejo robusto de errores y respuestas estandarizadas.
- Timeout para evitar bloqueos en las solicitudes.
- Verificación periódica del estado de la API externa.
- Documentación de la API integrada en el endpoint `/api`.