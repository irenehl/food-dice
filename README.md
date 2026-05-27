# Food Dice

Una aplicación móvil desarrollada con Expo que te ayuda a encontrar restaurantes aleatoriamente basándose en tus preferencias de comida y ubicación.

## Características

- Ingresa múltiples tipos de comida que te gustaría probar
- Establece un radio de búsqueda en kilómetros
- Usa tu ubicación actual o ingresa una dirección manualmente
- Busca restaurantes usando Google Maps Places API
- Selecciona aleatoriamente un restaurante de los resultados
- Muestra detalles completos del restaurante seleccionado
- Abre el restaurante directamente en Google Maps
- Soporte multiidioma (Español/Inglés) basado en el idioma del sistema
- Modo Party con salas compartidas (opcional; requiere [Convex](https://www.convex.dev/))

## Requisitos Previos

- Node.js (versión 18 o superior)
- npm o yarn
- Cuenta de Google Cloud Platform con facturación habilitada
- API Key de Google Maps

## Configuración de Google Maps API

### Paso 1: Crear un proyecto en Google Cloud Platform

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita la facturación (requerido para usar Places API)

### Paso 2: Habilitar las APIs necesarias

Habilita las siguientes APIs en tu proyecto:

- **Places API (New)** - Para buscar restaurantes (usa searchNearby)
- **Geocoding API** - Para convertir direcciones en coordenadas
- **Maps SDK for Android** (si planeas ejecutar en Android)
- **Maps SDK for iOS** (si planeas ejecutar en iOS)

**Importante:** La aplicación usa "Places API (New)" que es la versión moderna de la API. Asegúrate de habilitar "Places API (New)" en Google Cloud Console, no la versión legacy.

Para habilitar una API:
1. Ve a "APIs & Services" > "Library"
2. Busca la API por nombre
3. Haz clic en "Enable"

### Paso 3: Crear una API Key

1. Ve a "APIs & Services" > "Credentials"
2. Haz clic en "Create Credentials" > "API Key"
3. Copia tu API Key

### Paso 4: Configurar restricciones de la API Key (Recomendado)

1. Haz clic en tu API Key recién creada
2. En "Application restrictions", selecciona:
   - **Android apps** (si usas Android): Agrega el package name `com.fooddice.app` y SHA-1 certificate fingerprint
   - **iOS apps** (si usas iOS): Agrega el bundle ID `com.fooddice.app`
3. En "API restrictions", selecciona "Restrict key" y marca solo las APIs que habilitaste anteriormente
4. Guarda los cambios

### Paso 5: Configurar la API Key en la aplicación

1. Copia el archivo `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```

2. Abre el archivo `.env` y reemplaza `your_api_key_here` con tu API Key:
   ```
   EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=tu_api_key_aqui
   ```

**Nota:** El prefijo `EXPO_PUBLIC_` es necesario para que Expo exponga la variable de entorno a tu aplicación.

### Modo Party (Convex)

Opcional. Para activar salas grupales en la pestaña Party:

1. Ejecuta `pnpm exec convex dev` (o `npx convex dev`) una vez y enlaza o crea un proyecto en Convex.
2. Despliega las funciones del directorio `convex/` (el comando anterior las sincroniza con tu despliegue).
3. Añade a `.env`: `EXPO_PUBLIC_CONVEX_URL=https://tu-despliegue.convex.cloud`
4. Reinicia Expo.

## Instalación

1. Clona o descarga este repositorio

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Configura tu archivo `.env` con tu Google Maps API Key (ver arriba)

4. Inicia la aplicación:
   ```bash
   npm start
   ```

5. Presiona `i` para iOS o `a` para Android, o escanea el código QR con la app Expo Go

## Uso

1. **Agrega tipos de comida**: Haz clic en "Agregar" después de escribir un tipo de comida (ej: Pizza, Pollo, Hamburguesas)

2. **Establece la distancia**: Ingresa el radio de búsqueda en kilómetros (ej: 15)

3. **Configura la ubicación**: 
   - **En dispositivo físico**: Usa "Usar ubicación actual" para buscar cerca de ti
   - **En simulador iOS**: El simulador usa una ubicación por defecto (Berkeley, California). Para usar tu ubicación real:
     - Ve a "Features" > "Location" en el simulador
     - Selecciona "Custom Location" e ingresa las coordenadas de El Salvador
     - O usa "Ingresar dirección manualmente" y escribe una dirección en El Salvador (ej: "San Salvador, El Salvador")
   - **En simulador Android**: Configura la ubicación en los ajustes del emulador

4. **Busca**: Presiona el botón "Buscar restaurante" para encontrar opciones

5. **Explora**: La app seleccionará aleatoriamente un restaurante y mostrará sus detalles, incluyendo un mapa

6. **Abre en Maps**: Usa el botón "Abrir en Google Maps" para ver el restaurante en la app de Google Maps

## Estructura del Proyecto

```
food-dice/
├── App.tsx                 # Componente principal
├── src/
│   ├── screens/
│   │   └── HomeScreen.tsx  # Pantalla principal
│   ├── components/         # Componentes reutilizables
│   ├── services/           # Servicios (API, ubicación)
│   ├── locales/            # Archivos de traducción
│   ├── i18n/               # Configuración de i18n
│   └── types/              # Definiciones de TypeScript
└── README.md
```

## Tecnologías Utilizadas

- **Expo** - Framework para desarrollo móvil
- **React Native** - Framework de UI
- **TypeScript** - Tipado estático
- **Google Maps Places API** - Búsqueda de restaurantes
- **expo-location** - Acceso a ubicación GPS
- **react-native-maps** - Visualización de mapas
- **i18next** - Internacionalización
- **expo-localization** - Detección de idioma del sistema

## Notas Importantes

- La aplicación requiere permisos de ubicación para funcionar correctamente
- Google Maps Places API requiere facturación habilitada (tiene un tier gratuito limitado)
- Asegúrate de mantener tu API Key segura y no compartirla públicamente
- El archivo `.env` está en `.gitignore` para proteger tu API Key

## Solución de Problemas

### Error: EMFILE: too many open files

Si encuentras este error al ejecutar `npm start`, significa que el sistema tiene un límite bajo de archivos que puede observar simultáneamente. Soluciones:

**Solución temporal (solo para esta sesión):**
```bash
ulimit -n 4096
npm start
```

**Solución permanente (macOS):**
1. Crea o edita el archivo `~/.zshrc` (o `~/.bash_profile` si usas bash):
   ```bash
   echo "ulimit -n 4096" >> ~/.zshrc
   source ~/.zshrc
   ```

2. O configura el límite del sistema:
   ```bash
   sudo launchctl limit maxfiles 65536 200000
   ```

El script `npm start` ya incluye `ulimit -n 4096` automáticamente, pero si el problema persiste, ejecuta el comando manualmente antes de iniciar.

### Error: Xcode must be fully installed

Si Expo te pide ir a la App Store aunque ya tengas Xcode instalado, el problema es que el sistema está usando Command Line Tools en lugar de Xcode completo. Solución:

1. Verifica que Xcode esté instalado:
   ```bash
   ls /Applications/Xcode.app
   ```

2. Cambia el directorio de desarrollador activo a Xcode:
   ```bash
   sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
   ```

3. Acepta la licencia de Xcode (si es necesario):
   ```bash
   sudo xcodebuild -license accept
   ```

4. Verifica que esté configurado correctamente:
   ```bash
   xcode-select -p
   ```
   Debería mostrar: `/Applications/Xcode.app/Contents/Developer`

5. Abre Xcode al menos una vez para completar la configuración inicial (si no lo has hecho)

6. Intenta iniciar Expo nuevamente:
   ```bash
   npm start
   ```

### Error: REQUEST_DENIED en Places API

Si ves el error "REQUEST_DENIED" al buscar restaurantes, significa que tu API key no tiene acceso a Places API. Solución:

1. **Verifica que Places API (New) esté habilitada:**
   - Ve a [Google Cloud Console](https://console.cloud.google.com/)
   - Navega a "APIs & Services" > "Library"
   - Busca "Places API (New)" (la versión moderna)
   - Asegúrate de que esté habilitada (debería mostrar "API enabled")
   - **Nota:** La aplicación usa Places API (New), no la versión legacy

2. **Verifica la facturación:**
   - Ve a "Billing" en Google Cloud Console
   - Asegúrate de que tengas una cuenta de facturación activa
   - Places API requiere facturación habilitada (tiene un tier gratuito)

3. **Verifica las restricciones de la API Key:**
   - Ve a "APIs & Services" > "Credentials"
   - Haz clic en tu API Key
   - En "API restrictions", asegúrate de que "Places API" esté en la lista de APIs permitidas
   - Si tienes restricciones de aplicación, verifica que sean correctas

4. **Reinicia Expo después de cambiar la configuración:**
   ```bash
   # Detén Expo (Ctrl+C)
   npx expo start --clear
   ```

5. **Verifica que tu API Key esté correctamente configurada:**
   - Asegúrate de que el archivo `.env` tenga: `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=tu_api_key`
   - Reinicia Expo después de agregar/modificar el `.env`

### Error: Unable to resolve module @react-native/virtualized-lists

Si encuentras este error, significa que falta una dependencia requerida por React Native. Solución:

1. Instala la dependencia faltante:
   ```bash
   npm install @react-native/virtualized-lists@0.74.87 --legacy-peer-deps
   ```

2. Limpia la caché de Metro y reinicia:
   ```bash
   npx expo start --clear
   ```

Si el problema persiste, intenta:
```bash
rm -rf node_modules
npm install
npx expo start --clear
```

### Actualizar dependencias

Si Expo sugiere actualizar paquetes, ejecuta:
```bash
npm install react-native-safe-area-context@4.10.5 typescript@~5.3.3
```

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

~