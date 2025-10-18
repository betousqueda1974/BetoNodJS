
const [,, method, resource, ...params ] = process.argv;

const URL_API_ROOT = 'https://fakestoreapi.com';

//Función que hace el fetch de los datos
const fetchAPI = async (endpoint, options = {}) => {
  let data = 0;
  try{
    const response = await fetch(`${URL_API_ROOT}${endpoint}`,options)
    if(!response.ok){
      throw new Error(`Error HTTP: ${response.status} - ${response.statusText}`);
    }
    data = await response.json()
  }
  catch(err){
    console.error('❌ Error en la petición:', err.message);
  }
  return data;
}


//Función que muestra todos los productos
const getAllProducts = async() => {
  console.log('🔍 Consultando todos los productos...\n');
  const products = await fetchAPI('/products')

  if (!products == 0){
    console.log('Productos obtenidos:')
    console.log(JSON.stringify(products,null,2))
  }
}


//Función que muestra sólo el producto ingresado por consola
const getProductById = async(productId) => {
  if (isNaN(productId)) {
    console.error('❌ El ID del producto debe ser un número');
    process.exit(1);
  }

  console.log(`🔍 Consultando producto con ID: ${productId}...\n`);
  const product = await fetchAPI(`/products/${productId}`);
  if (!product == 0){
    console.log('✅ Producto obtenido:');
    console.log(JSON.stringify(product, null, 2));
  }
}

//Función que permite crear un producto
const createProduct = async(title, price, category) => {
  console.log('➕ Creando nuevo producto...\n');

  const priceNumber = parseFloat(price);
  if (isNaN(priceNumber) || priceNumber <= 0) {
    console.error('❌ El precio debe ser un número válido mayor a 0');
    process.exit(1);
  }

  const newProduct = {
      title,
      price: priceNumber,
      category,
      description: `Producto ${title} creado desde CLI`,
      image: 'https://via.placeholder.com/200'
  }

  const options = {
      method: 'POST',
      Headers:{
          'Content-Type': 'application/json'
      },
      body: JSON.stringify(newProduct)
  }

  const result = await fetchAPI('/products',options)
  if (!result == 0) {
    console.log('✅ Producto creado exitosamente:');
    console.log(JSON.stringify(result, null, 2));
  }
}


//Función que permite eliminar un producto determinado
const deleteProduct = async(productId) => {
  if (isNaN(productId)) {
    console.error('❌ El ID del producto debe ser un número');
    process.exit(1);
  }
  
  console.log(`🗑️  Eliminando producto con ID: ${productId}...\n`);
  
  const options = {
    method: 'DELETE'
  };
  
  const result = await fetchAPI(`/products/${productId}`, options);
  if (!result == 0) {
    console.log('✅ Producto eliminado exitosamente:');
    console.log(JSON.stringify(result, null, 2));
  }
}


//Función que indica al usuario cómo debe ingresar los comandos por consola
function showHelp() {
  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    🛍️  GESTOR DE PRODUCTOS - FAKE STORE API
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 COMANDOS DISPONIBLES:

📦 Consultar todos los productos:
   npm run start GET products

🔍 Consultar producto específico:
   npm run start GET products/<productId>
   Ejemplo: npm run start GET products/15

➕ Crear nuevo producto:
   npm run start POST products <title> <price> <category>
   Ejemplo: npm run start POST products "Remera Nueva" 300 remeras

🗑️  Eliminar producto:
   npm run start DELETE products/<productId>
   Ejemplo: npm run start DELETE products/7

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
}


//Función que realiza alguna acción de acuerdo a lo ingresado por consola (GET, PUT, DELETE)
async function ejecutaAccion() {
    if(!method || !resource) {
      showHelp();
      process.exit(1)
    }

  const httpMethod = method.toUpperCase()

  switch(httpMethod) {
    case 'GET':
      console.log(resource)
      if(resource.includes('/')) {
          const [, productID] = resource.split('/');
          await getProductById(productID);
          console.log(productID)
      } else if (resource === 'products'){
          await getAllProducts();
      } else {
          console.error('❌ Recurso no válido. Usa "products" o "products/<id>"');
          process.exit(1);
      }
      break;

    case 'POST':
      if (resource === 'products') {
        const [title, price, category] = params;
  
        if (!title || !price || !category) {
          console.error('❌ Faltan parámetros. Uso: npm run start POST products <title> <price> <category>');
          process.exit(1);
        }
  
        await createProduct(title, price, category);
      } else {
        console.error('❌ Recurso no válido. Usa "products"');
        process.exit(1);
      }
      break;

    case 'DELETE':
      if (resource.includes('/')) {
        const [, productId] = resource.split('/');
        await deleteProduct(productId);
      } else {
        console.error('❌ Debes especificar el ID del producto. Uso: npm run start DELETE products/<id>');
        process.exit(1);
      }
      break;

    default:
      console.error(`❌ Método HTTP no soportado: ${httpMethod}`);
      console.log('Métodos disponibles: GET, POST, DELETE');
      process.exit(1);
    }

}


//Función principal para ejecutar el programa
ejecutaAccion()