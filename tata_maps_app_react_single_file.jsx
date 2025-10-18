import React, { useEffect, useState } from "react";

const STORAGE_KEY = "tata_maps_restaurants_v1";
const ADMIN_EMAIL = "tata@tatamaps.com";

export default function TataMapsApp() {
  const [email, setEmail] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
    notes: "",
    category: "",
    rating: 0,
    priceRange: "$",
    hours: "",
    mapLink: "",
    status: "Abierto",
  });
  const [photos, setPhotos] = useState([]);

  const isAdmin = email === ADMIN_EMAIL;

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setRestaurants(JSON.parse(raw));
      } catch (e) {
        console.warn("Failed to parse saved restaurants", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(restaurants));
  }, [restaurants]);

  function login(e) {
    e.preventDefault();
    setIsLoggedIn(true);
  }

  function logout() {
    setEmail("");
    setIsLoggedIn(false);
  }

  function handlePhotoFiles(files) {
    const fileList = Array.from(files).slice(0, 10);
    Promise.all(fileList.map(file => new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = (ev) => resolve(ev.target.result);
      reader.readAsDataURL(file);
    }))).then(dataUrls => setPhotos(prev => [...prev, ...dataUrls]));
  }

  function handleAddLocal(e) {
    e.preventDefault();
    if (!isAdmin) return alert("Solo el Admin puede agregar restaurantes.");
    const newRest = { ...formData, photos, createdAt: new Date().toISOString() };
    setRestaurants(prev => [newRest, ...prev]);
    setFormData({ name: "", address: "", phone: "", notes: "", category: "", rating: 0, priceRange: "$", hours: "", mapLink: "", status: "Abierto" });
    setPhotos([]);
    setShowAddModal(false);
  }

  function startEdit(i) {
    setEditingIndex(i);
    const r = restaurants[i];
    setFormData({ ...r });
    setPhotos(r.photos || []);
    setShowEditModal(true);
  }

  function handleEditSave(e) {
    e.preventDefault();
    if (!isAdmin || editingIndex == null) return;
    const updated = [...restaurants];
    updated[editingIndex] = { ...updated[editingIndex], ...formData, photos: photos.length ? photos : updated[editingIndex].photos };
    setRestaurants(updated);
    setShowEditModal(false);
    setEditingIndex(null);
    setFormData({ name: "", address: "", phone: "", notes: "", category: "", rating: 0, priceRange: "$", hours: "", mapLink: "", status: "Abierto" });
    setPhotos([]);
  }

  function handleDelete(i) {
    if (!isAdmin) return alert("Solo Admin puede eliminar restaurantes.");
    setRestaurants(prev => prev.filter((_, idx) => idx !== i));
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold">Tata Maps</h1>
          {!isLoggedIn ? (
            <form onSubmit={login} className="flex gap-2">
              <input type="email" required placeholder="Correo" value={email} onChange={e => setEmail(e.target.value)} className="px-3 py-2 border rounded-md" />
              <button type="submit" className="px-3 py-2 bg-indigo-600 text-white rounded-md">Iniciar</button>
            </form>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-sm">Conectado como {email}</span>
              <button onClick={logout} className="px-3 py-2 border rounded-md">Cerrar</button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold">Restaurantes</h2>
          {isLoggedIn && isAdmin && <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-emerald-500 text-white rounded-md">Agregar restaurante</button>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.length === 0 && <p>No hay restaurantes todavía.</p>}
          {restaurants.map((r, i) => (
            <div key={i} className="bg-white p-4 rounded-lg shadow">
              <h3 className="font-semibold">{r.name}</h3>
              <p>{r.address}</p>
              <p>{r.notes}</p>
              <div className="flex gap-2 mt-2">
                {isAdmin && <button onClick={() => startEdit(i)} className="px-2 py-1 bg-indigo-600 text-white rounded">Editar</button>}
                {isAdmin && <button onClick={() => handleDelete(i)} className="px-2 py-1 border rounded bg-red-500 text-white hover:bg-red-600">Eliminar</button>}
              </div>
            </div>
          ))}
        </div>

        {showAddModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-lg">
              <h4 className="text-lg font-semibold mb-4">Agregar restaurante</h4>
              <form onSubmit={handleAddLocal} className="space-y-3">
                <input required placeholder="Nombre" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border rounded" />
                <input placeholder="Dirección" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} className="w-full px-3 py-2 border rounded" />
                <input placeholder="Teléfono" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="w-full px-3 py-2 border rounded" />
                <textarea placeholder="Notas" value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} className="w-full px-3 py-2 border rounded" />
                <input type="file" multiple accept="image/*" onChange={e => handlePhotoFiles(e.target.files)} />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border rounded">Cancelar</button>
                  <button type="submit" className="px-4 py-2 bg-emerald-500 text-white rounded">Agregar</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showEditModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-lg">
              <h4 className="text-lg font-semibold mb-4">Editar restaurante</h4>
              <form onSubmit={handleEditSave} className="space-y-3">
                <input required placeholder="Nombre" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border rounded" />
                <input placeholder="Dirección" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} className="w-full px-3 py-2 border rounded" />
                <textarea placeholder="Notas" value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} className="w-full px-3 py-2 border rounded" />
                <input type="file" multiple accept="image/*" onChange={e => handlePhotoFiles(e.target.files)} />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 border rounded">Cancelar</button>
                  {isAdmin && <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">Guardar</button>}
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
