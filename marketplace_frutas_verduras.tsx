import React, { useState } from 'react';
import { Leaf, Plus, LogOut, AlertCircle, CheckCircle } from 'lucide-react';

export default function Marketplace() {
  const [view, setView] = useState('home');
  const [producers, setProducers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', email: '', telefono: '', password: '' });
  const [productForm, setProductForm] = useState({ nombre: '', precio: '', ubicacion: '', cantidad: '', fechaRecogida: '' });
  const [verificationCode, setVerificationCode] = useState('');
  const [showVerification, setShowVerification] = useState(false);
  const [tempUser, setTempUser] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const generateCode = () => Math.floor(100000 + Math.random() * 900000);

  const handleRegister = () => {
    if (!formData.nombre || !formData.email || !formData.telefono || !formData.password) {
      setMessage({ type: 'error', text: 'Completa todos los campos' });
      return;
    }
    const code = generateCode();
    setTempUser({ ...formData, verificationCode: code });
    setShowVerification(true);
    setMessage({ type: 'success', text: `Código enviado a ${formData.email} (Demo: ${code})` });
  };

  const handleVerifyCode = () => {
    if (verificationCode === tempUser.verificationCode.toString()) {
      const newProducer = {
        id: Date.now(),
        nombre: tempUser.nombre,
        email: tempUser.email,
        telefono: tempUser.telefono,
        productos: [],
        registradoEn: new Date().toLocaleDateString('es-MX')
      };
      setProducers([...producers, newProducer]);
      setCurrentUser(newProducer);
      setShowVerification(false);
      setFormData({ nombre: '', email: '', telefono: '', password: '' });
      setVerificationCode('');
      setView('dashboard');
      setMessage({ type: 'success', text: '¡Bienvenido! Tu cuenta ha sido verificada' });
    } else {
      setMessage({ type: 'error', text: 'Código incorrecto' });
    }
  };

  const handleLogin = () => {
    const producer = producers.find(p => p.email === formData.email);
    if (producer) {
      setCurrentUser(producer);
      setFormData({ nombre: '', email: '', telefono: '', password: '' });
      setView('dashboard');
      setMessage({ type: 'success', text: 'Sesión iniciada' });
    } else {
      setMessage({ type: 'error', text: 'Productor no encontrado' });
    }
  };

  const handleAddProduct = () => {
    if (!productForm.nombre || !productForm.precio || !productForm.ubicacion || !productForm.cantidad || !productForm.fechaRecogida) {
      setMessage({ type: 'error', text: 'Completa todos los campos del producto' });
      return;
    }
    const newProduct = {
      id: Date.now(),
      ...productForm,
      producerName: currentUser.nombre,
      producerEmail: currentUser.email,
      producerPhone: currentUser.telefono,
      publishedAt: new Date().toLocaleDateString('es-MX')
    };
    const updatedProducers = producers.map(p =>
      p.id === currentUser.id ? { ...p, productos: [...p.productos, newProduct] } : p
    );
    setProducers(updatedProducers);
    setCurrentUser({ ...currentUser, productos: [...currentUser.productos, newProduct] });
    setProductForm({ nombre: '', precio: '', ubicacion: '', cantidad: '', fechaRecogida: '' });
    setMessage({ type: 'success', text: 'Producto publicado exitosamente' });
  };

  const handleDeleteProduct = (productId) => {
    const updatedProducers = producers.map(p =>
      p.id === currentUser.id ? { ...p, productos: p.productos.filter(pr => pr.id !== productId) } : p
    );
    setProducers(updatedProducers);
    setCurrentUser({ ...currentUser, productos: currentUser.productos.filter(pr => pr.id !== productId) });
    setMessage({ type: 'success', text: 'Producto eliminado' });
  };

  const allProducts = producers.flatMap(p => p.productos);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setView('home'); setCurrentUser(null); }}>
            <Leaf size={32} />
            <h1 className="text-3xl font-bold">AgroMarket MX</h1>
          </div>
          {currentUser && (
            <div className="flex items-center gap-4">
              <span className="font-semibold">{currentUser.nombre}</span>
              <button onClick={() => { setCurrentUser(null); setView('home'); }} className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition">
                <LogOut size={20} />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Message */}
      {message.text && (
        <div className={`max-w-7xl mx-auto mt-4 px-4 p-4 rounded-lg flex gap-2 ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
          <span>{message.text}</span>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Home - Registro y Login */}
        {view === 'home' && !currentUser && (
          <div className="grid md:grid-cols-2 gap-8">
            {/* Registro */}
            <div className="bg-white p-8 rounded-lg shadow-lg">
              <h2 className="text-2xl font-bold text-green-600 mb-6">Registro de Productor</h2>
              {!showVerification ? (
                <div className="space-y-4">
                  <input type="text" placeholder="Nombre completo" value={formData.nombre} onChange={(e) => setFormData({...formData, nombre: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                  <input type="email" placeholder="Correo electrónico" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                  <input type="tel" placeholder="Teléfono" value={formData.telefono} onChange={(e) => setFormData({...formData, telefono: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                  <input type="password" placeholder="Contraseña" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                  <button onClick={handleRegister} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition">Registrarse</button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-gray-700">Ingresa el código de verificación enviado a {tempUser.email}</p>
                  <p className="text-sm text-green-600 font-semibold">Código demo: {tempUser.verificationCode}</p>
                  <input type="text" placeholder="Código de 6 dígitos" value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg" maxLength="6" />
                  <button onClick={handleVerifyCode} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition">Verificar</button>
                </div>
              )}
            </div>

            {/* Login */}
            <div className="bg-white p-8 rounded-lg shadow-lg">
              <h2 className="text-2xl font-bold text-green-600 mb-6">Iniciar Sesión</h2>
              <div className="space-y-4">
                <input type="email" placeholder="Correo electrónico" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                <input type="password" placeholder="Contraseña" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                <button onClick={handleLogin} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition">Entrar</button>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard del Productor */}
        {view === 'dashboard' && currentUser && (
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-lg shadow-lg">
              <h2 className="text-2xl font-bold text-green-600 mb-4">Mi Perfil</h2>
              <div className="grid grid-cols-2 gap-4 text-gray-700">
                <p><strong>Nombre:</strong> {currentUser.nombre}</p>
                <p><strong>Email:</strong> {currentUser.email}</p>
                <p><strong>Teléfono:</strong> {currentUser.telefono}</p>
                <p><strong>Registrado:</strong> {currentUser.registradoEn}</p>
              </div>
            </div>

            {/* Publicar Producto */}
            <div className="bg-white p-8 rounded-lg shadow-lg">
              <h2 className="text-2xl font-bold text-green-600 mb-6 flex items-center gap-2"><Plus size={24} /> Publicar Nuevo Producto</h2>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <input type="text" placeholder="Nombre del producto" value={productForm.nombre} onChange={(e) => setProductForm({...productForm, nombre: e.target.value})} className="p-3 border border-gray-300 rounded-lg" />
                  <input type="number" placeholder="Precio por kg ($)" value={productForm.precio} onChange={(e) => setProductForm({...productForm, precio: e.target.value})} className="p-3 border border-gray-300 rounded-lg" step="0.01" />
                  <input type="text" placeholder="Ubicación (estado, municipio)" value={productForm.ubicacion} onChange={(e) => setProductForm({...productForm, ubicacion: e.target.value})} className="p-3 border border-gray-300 rounded-lg" />
                  <input type="number" placeholder="Cantidad disponible (kg)" value={productForm.cantidad} onChange={(e) => setProductForm({...productForm, cantidad: e.target.value})} className="p-3 border border-gray-300 rounded-lg" />
                  <input type="date" value={productForm.fechaRecogida} onChange={(e) => setProductForm({...productForm, fechaRecogida: e.target.value})} className="p-3 border border-gray-300 rounded-lg" />
                </div>
                <button onClick={handleAddProduct} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition">Publicar Producto</button>
              </div>
            </div>

            {/* Mis Productos */}
            <div className="bg-white p-8 rounded-lg shadow-lg">
              <h2 className="text-2xl font-bold text-green-600 mb-6">Mis Productos Publicados ({currentUser.productos.length})</h2>
              {currentUser.productos.length === 0 ? (
                <p className="text-gray-500">No has publicado productos aún</p>
              ) : (
                <div className="grid gap-4">
                  {currentUser.productos.map(p => (
                    <div key={p.id} className="p-4 border border-green-200 rounded-lg bg-green-50">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-green-700">{p.nombre}</h3>
                          <p className="text-gray-700"><strong>Precio:</strong> ${p.precio}/kg</p>
                          <p className="text-gray-700"><strong>Cantidad:</strong> {p.cantidad} kg</p>
                          <p className="text-gray-700"><strong>Ubicación:</strong> {p.ubicacion}</p>
                          <p className="text-gray-700"><strong>Listo para recoger:</strong> {p.fechaRecogida}</p>
                          <p className="text-sm text-gray-500">Publicado: {p.publishedAt}</p>
                        </div>
                        <button onClick={() => handleDeleteProduct(p.id)} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition ml-4">Eliminar</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Catálogo de Productos */}
        {(!currentUser || view === 'home') && (
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <h2 className="text-3xl font-bold text-green-600 mb-6">Catálogo de Productos</h2>
            {allProducts.length === 0 ? (
              <p className="text-gray-500 text-lg">No hay productos disponibles aún. ¡Sé el primer productor en registrarte!</p>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allProducts.map(p => (
                  <div key={p.id} className="border border-green-300 rounded-lg p-6 bg-gradient-to-br from-green-50 to-emerald-50 hover:shadow-lg transition">
                    <h3 className="text-xl font-bold text-green-700 mb-3">{p.nombre}</h3>
                    <div className="space-y-2 text-gray-700 mb-4">
                      <p><strong>💰 Precio:</strong> ${p.precio}/kg</p>
                      <p><strong>📦 Cantidad:</strong> {p.cantidad} kg</p>
                      <p><strong>📍 Ubicación:</strong> {p.ubicacion}</p>
                      <p><strong>📅 Recogida:</strong> {p.fechaRecogida}</p>
                    </div>
                    <div className="border-t pt-4 text-sm">
                      <p className="text-gray-600"><strong>Productor:</strong> {p.producerName}</p>
                      <p className="text-gray-600"><strong>📧 Email:</strong> {p.producerEmail}</p>
                      <p className="text-gray-600"><strong>📱 Teléfono:</strong> {p.producerPhone}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="bg-gray-800 text-white mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="mb-2">AgroMarket MX - Conectando productores con compradores directamente</p>
          <p className="text-gray-400">© 2025. Eliminando intermediarios, maximizando ganancias.</p>
        </div>
      </footer>
    </div>
  );
}