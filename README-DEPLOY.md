# Despliegue del Frontend - RAG Chatbot Atlántico

## Configuración Actual
- Backend desplegado en: `https://backend-rag-atlantico.onrender.com`
- Frontend configurado para conectarse automáticamente al backend

## Opciones de Despliegue

### 1. Netlify (Recomendado)
1. Conecta tu repositorio a Netlify
2. Configura el directorio de build: `frontend`
3. Comando de build: `npm run build`
4. Directorio de publicación: `build`
5. Variables de entorno se configuran automáticamente desde `netlify.toml`

### 2. Vercel
1. Conecta tu repositorio a Vercel
2. Configura el directorio raíz: `frontend`
3. Las configuraciones se toman automáticamente de `vercel.json`

### 3. Render
1. Conecta tu repositorio a Render
2. Tipo de servicio: Static Site
3. Directorio raíz: `frontend`
4. Comando de build: `npm run build`
5. Directorio de publicación: `build`
6. Variables de entorno:
   - `REACT_APP_API_URL`: `https://backend-rag-atlantico.onrender.com`
   - `GENERATE_SOURCEMAP`: `false`

### 4. GitHub Pages
1. Instala gh-pages: `npm install --save-dev gh-pages`
2. Agrega scripts al package.json:
   ```json
   "homepage": "https://tu-usuario.github.io/tu-repositorio",
   "scripts": {
     "predeploy": "npm run build",
     "deploy": "gh-pages -d build"
   }
   ```
3. Ejecuta: `npm run deploy`

## Comandos Locales
```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm start

# Crear build de producción
npm run build

# Probar build localmente
npx serve -s build
```

## Variables de Entorno
El frontend está configurado para usar estas variables:
- `REACT_APP_API_URL`: URL del backend (por defecto: https://backend-rag-atlantico.onrender.com)
- `GENERATE_SOURCEMAP`: false (para builds más rápidos)

## Verificación
Después del despliegue, verifica que:
1. La aplicación carga correctamente
2. Puede conectarse al backend
3. Las consultas funcionan correctamente