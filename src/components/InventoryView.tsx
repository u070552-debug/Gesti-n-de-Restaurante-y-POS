/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Package, 
  Plus, 
  TrendingDown, 
  Search, 
  RotateCcw, 
  Layers, 
  Utensils, 
  DollarSign, 
  FileText,
  AlertTriangle,
  Tag,
  Check
} from 'lucide-react';
import { InventoryItem, Product } from '../types';

interface InventoryViewProps {
  inventory: InventoryItem[];
  products: Product[];
  onUpdateInventory: (inventory: InventoryItem[]) => void;
  onUpdateProducts: (products: Product[]) => void;
  onShowNotification: (msg: string, type: 'success' | 'warning') => void;
}

export default function InventoryView({
  inventory,
  products,
  onUpdateInventory,
  onUpdateProducts,
  onShowNotification
}: InventoryViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'ingredients' | 'menu'>('ingredients');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todos');

  // Modals management
  const [isAddingIngredient, setIsAddingIngredient] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);

  // Form State: Ingredient
  const [ingName, setIngName] = useState('');
  const [ingQty, setIngQty] = useState<number>(10);
  const [ingMin, setIngMin] = useState<number>(2);
  const [ingUnit, setIngUnit] = useState('kg');
  const [ingCategory, setIngCategory] = useState<'Carnes' | 'Verduras' | 'Lácteos' | 'Abarrotes' | 'Bebidas'>('Abarrotes');
  const [ingCost, setIngCost] = useState<number>(30);

  // Form State: Product / Menu plate
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState<number>(120);
  const [prodCategory, setProdCategory] = useState<'Comidas' | 'Bebidas' | 'Postres' | 'Entradas'>('Comidas');
  const [prodDesc, setProdDesc] = useState('');
  const [selectedRecipeItems, setSelectedRecipeItems] = useState<Array<{ id: string; qty: number }>>([]);

  // Restocking specific item
  const [restockItemId, setRestockItemId] = useState<string | null>(null);
  const [restockAmount, setRestockAmount] = useState<number>(5);

  const categoriesIngredients = ['Todos', 'Carnes', 'Verduras', 'Lácteos', 'Abarrotes', 'Bebidas'];
  const categoriesProducts = ['Todos', 'Comidas', 'Bebidas', 'Postres', 'Entradas'];

  // Add Ingredient Submit
  const handleAddIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingName.trim()) return;

    const newItem: InventoryItem = {
      id: `inv-${Date.now()}`,
      name: ingName.trim(),
      qty: Number(ingQty),
      minQty: Number(ingMin),
      unit: ingUnit,
      category: ingCategory,
      costPrice: Number(ingCost)
    };

    onUpdateInventory([...inventory, newItem]);
    setIsAddingIngredient(false);
    
    // reset form fields
    setIngName('');
    setIngQty(10);
    setIngMin(2);
    setIngUnit('kg');
    setIngCost(30);

    onShowNotification(`Insumo "${newItem.name}" registrado en almacén`, 'success');
  };

  // Add Product Submit
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) return;

    // Convert local schema to product ingredient link
    const ingredientsLink = selectedRecipeItems.map(item => ({
      inventoryItemId: item.id,
      quantityRequired: item.qty
    }));

    const newProd: Product = {
      id: `prod-${Date.now()}`,
      name: prodName.trim(),
      price: Number(prodPrice),
      category: prodCategory,
      description: prodDesc.trim(),
      ingredients: ingredientsLink
    };

    onUpdateProducts([...products, newProd]);
    setIsAddingProduct(false);

    // reset fields
    setProdName('');
    setProdPrice(120);
    setProdCategory('Comidas');
    setProdDesc('');
    setSelectedRecipeItems([]);

    onShowNotification(`Platillo "${newProd.name}" cargado a la carta escolar`, 'success');
  };

  // Quick Ingredient Restock Settle
  const handleApplyRestock = () => {
    if (!restockItemId) return;
    
    const updated = inventory.map(item => {
      if (item.id === restockItemId) {
        return { ...item, qty: parseFloat((item.qty + Number(restockAmount)).toFixed(2)) };
      }
      return item;
    });

    onUpdateInventory(updated);
    setRestockItemId(null);
    onShowNotification('Restablecimiento de inventario cargado correctamente', 'success');
  };

  // Toggle Recipe item selection
  const handleToggleRecipeItem = (ingId: string) => {
    const exists = selectedRecipeItems.some(i => i.id === ingId);
    if (exists) {
      setSelectedRecipeItems(selectedRecipeItems.filter(i => i.id !== ingId));
    } else {
      setSelectedRecipeItems([...selectedRecipeItems, { id: ingId, qty: 1 }]);
    }
  };

  const handleUpdateRecipeQty = (ingId: string, value: number) => {
    setSelectedRecipeItems(selectedRecipeItems.map(item => {
      if (item.id === ingId) {
        return { ...item, qty: value };
      }
      return item;
    }));
  };

  // Filter lists
  const filteredInventory = inventory.filter(item => {
    const matchesCategory = categoryFilter === 'Todos' || item.category === categoryFilter;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredProducts = products.filter(p => {
    const matchesCategory = categoryFilter === 'Todos' || p.category === categoryFilter;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Upper Control Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800 tracking-tight">Carga de Almacén y Gestión de Menú</h2>
          <p className="text-xs text-slate-500">Administra recetas, controla materias primas mínimas en estanterías y edita la carta de platos.</p>
        </div>

        {/* Dual Switcher */}
        <div className="flex bg-slate-100 rounded-xl p-1 gap-1 self-stretch sm:self-auto shrink-0 font-semibold text-xs">
          <button
            onClick={() => { setActiveSubTab('ingredients'); setSearchQuery(''); setCategoryFilter('Todos'); }}
            className={`px-4 py-1.5 rounded-lg transition ${
              activeSubTab === 'ingredients' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Almacén Insumos ({inventory.length})
          </button>
          <button
            onClick={() => { setActiveSubTab('menu'); setSearchQuery(''); setCategoryFilter('Todos'); }}
            className={`px-4 py-1.5 rounded-lg transition ${
              activeSubTab === 'menu' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Carta / Platillos ({products.length})
          </button>
        </div>
      </div>

      {/* FILTER ROWS + ADD BUTTON */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs font-semibold">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder={activeSubTab === 'ingredients' ? 'Buscar insumo, carne, verdura...' : 'Buscar platillo descritos en menú...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-300"
          />
        </div>

        {/* Category Badges */}
        <div className="flex gap-1 overflow-x-auto pb-1 max-w-full md:max-w-2xl shrink-0">
          {(activeSubTab === 'ingredients' ? categoriesIngredients : categoriesProducts).map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-full shrink-0 transition ${
                categoryFilter === cat ? 'bg-slate-900 text-white font-bold' : 'bg-white border border-slate-100 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Create button */}
        <button
          onClick={() => activeSubTab === 'ingredients' ? setIsAddingIngredient(true) : setIsAddingProduct(true)}
          className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 shrink-0 focus:outline-none"
        >
          <Plus className="w-4 h-4" />
          {activeSubTab === 'ingredients' ? 'Nuevo Insumo' : 'Añadir Platillo'}
        </button>
      </div>

      {/* SUBTAB 1: INGREDIENTS LIST */}
      {activeSubTab === 'ingredients' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="p-4">Ficha Insumo</th>
                  <th className="p-4">Categoría</th>
                  <th className="p-4 text-right">Costo Estimado</th>
                  <th className="p-4 text-center">Nivel Reserva</th>
                  <th className="p-4 text-right">Estatus</th>
                  <th className="p-4 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredInventory.map(item => {
                  const isLow = item.qty <= item.minQty;
                  const ratio = Math.min((item.qty / (item.minQty * 3)) * 100, 100);

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition duration-150">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl ${isLow ? 'bg-rose-50 text-rose-500' : 'bg-slate-100 text-slate-500'}`}>
                            <Package className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 text-sm leading-none">{item.name}</p>
                            <span className="text-[10px] text-slate-400 font-mono">ID: {item.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[10px] font-semibold uppercase font-mono">
                          {item.category}
                        </span>
                      </td>
                      <td className="p-4 text-right font-semibold font-mono text-slate-700">
                        ${item.costPrice} / {item.unit}
                      </td>
                      <td className="p-4">
                        <div className="space-y-1 max-w-[120px] mx-auto text-center">
                          <div className="flex justify-between items-center text-[10px] font-semibold text-slate-400 font-mono">
                            <span>{item.qty} {item.unit}</span>
                            <span>Mín: {item.minQty}</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${isLow ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                              style={{ width: `${ratio}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        {isLow ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full animate-pulse">
                            <AlertTriangle className="w-3 h-3" /> Reabastecer
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                            Nivel Óptimo
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => { setRestockItemId(item.id); setRestockAmount(5); }}
                          className="px-2 py-1 text-[10px] font-bold border border-slate-200 hover:border-slate-800 rounded-lg text-slate-700 transition"
                        >
                          + Surtir
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 2: MENU PRODUCTS LIST */}
      {activeSubTab === 'menu' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map(plate => {
            return (
              <div key={plate.id} className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 flex flex-col justify-between hover:border-slate-300 transition duration-150">
                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold font-mono text-[9px] uppercase tracking-wider">
                      {plate.category}
                    </span>
                    <span className="text-md font-bold text-slate-900 font-mono">
                      ${plate.price} mxn
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-slate-800 text-base leading-snug">{plate.name}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-normal">{plate.description}</p>
                </div>

                {/* Recipe ingredients linking view */}
                <div className="mt-4 pt-3 border-t border-slate-50 space-y-1.5">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Insumos de Receta Mapeados</h4>
                  <div className="flex flex-wrap gap-1">
                    {plate.ingredients && plate.ingredients.length > 0 ? (
                      plate.ingredients.map((ingMap, index) => {
                        const originalIng = inventory.find(i => i.id === ingMap.inventoryItemId);
                        return (
                          <span key={index} className="px-1.5 py-0.5 bg-slate-50 border border-slate-100 rounded text-[9px] font-medium text-slate-600 font-mono">
                            {originalIng?.name || 'Insumo'}: {ingMap.quantityRequired} {originalIng?.unit || 'u'}
                          </span>
                        );
                      })
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">Receta directa, sin ligar insumos</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QUICK INGREDIENT RESTOCK MODAL DIALOG */}
      {restockItemId && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 border border-slate-100 shadow-xl space-y-4">
            <h3 className="text-sm font-display font-bold text-slate-800">Surtir Almacén Insumo</h3>
            
            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl">
                <p className="text-xs text-slate-500">Insumo:</p>
                <p className="text-sm font-bold text-slate-800">
                  {inventory.find(i => i.id === restockItemId)?.name}
                </p>
                <p className="text-xs text-slate-400">Stock Actual: {inventory.find(i => i.id === restockItemId)?.qty} {inventory.find(i => i.id === restockItemId)?.unit}</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Cantidad adicional a cargar ({inventory.find(i => i.id === restockItemId)?.unit}):</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={restockAmount}
                  onChange={(e) => setRestockAmount(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setRestockItemId(null)}
                  className="w-1/3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs rounded-xl font-semibold transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleApplyRestock}
                  className="w-2/3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs rounded-xl font-bold transition flex items-center justify-center gap-1"
                >
                  Confirmar Carga
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD NEW INGREDIENT FORM */}
      {isAddingIngredient && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 border border-slate-100 shadow-xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-md font-display font-extrabold text-slate-800">Añadir Insumo a Despensa</h3>
              <button onClick={() => setIsAddingIngredient(false)} className="text-slate-400 text-xs hover:text-slate-600">Cerrar</button>
            </div>

            <form onSubmit={handleAddIngredient} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Nombre del Insumo / Material:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Salmón fresco, Chiles verdes..."
                  value={ingName}
                  onChange={(e) => setIngName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Categoría:</label>
                  <select
                    value={ingCategory}
                    onChange={(e: any) => setIngCategory(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="Carnes">Carnes</option>
                    <option value="Verduras">Verduras</option>
                    <option value="Lácteos">Lácteos</option>
                    <option value="Abarrotes">Abarrotes</option>
                    <option value="Bebidas">Bebidas</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Unidad de Medida:</label>
                  <select
                    value={ingUnit}
                    onChange={(e) => setIngUnit(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="kg">kilogramo (kg)</option>
                    <option value="g">gramos (g)</option>
                    <option value="L">Litros (L)</option>
                    <option value="pz">Pieza (pz)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Stock Inicial:</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={ingQty}
                    onChange={(e) => setIngQty(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-mono"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Mínimo Alerta:</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={ingMin}
                    onChange={(e) => setIngMin(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Costo Compra ($):</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={ingCost}
                    onChange={(e) => setIngCost(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold transition mt-4"
              >
                Insertar a Almacén
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD NEW MENU DISH PRODUCT */}
      {isAddingProduct && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-xl p-6 border border-slate-100 shadow-xl space-y-4">
            
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-md font-display font-extrabold text-slate-800">Cargar Platillo Nuevo a la Carta</h3>
              <button onClick={() => setIsAddingProduct(false)} className="text-slate-400 text-xs hover:text-slate-600">Cerrar</button>
            </div>

            <form onSubmit={handleAddProduct} className="columns-1 lg:columns-2 gap-4 text-xs">
              <div className="break-inside-avoid space-y-3.5">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Nombre del Platillo / Producto:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Tacos Ribeye, Soda de Cereza..."
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-600">Precio de Venta ($):</label>
                    <input
                      type="number"
                      required
                      value={prodPrice}
                      onChange={(e) => setProdPrice(parseFloat(e.target.value) || 0)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-mono font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-600">Categoría Menú:</label>
                    <select
                      value={prodCategory}
                      onChange={(e: any) => setProdCategory(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                    >
                      <option value="Comidas">Comidas</option>
                      <option value="Bebidas">Bebidas</option>
                      <option value="Postres">Postres</option>
                      <option value="Entradas">Entradas</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Descripción Breve (para comanda):</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Escribe los detalles e ingredientes del plato en carta..."
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none resize-none"
                  />
                </div>
              </div>

              {/* Linking Ingredients Column (Recipe specs) */}
              <div className="break-inside-avoid space-y-3.5 mt-4 lg:mt-0">
                <div className="space-y-1.5">
                  <span className="font-semibold text-slate-600 block">Ligar Insumos de Receta (Auto-Resta de Stock):</span>
                  <div className="border border-slate-150 rounded-xl p-3 max-h-48 overflow-y-auto bg-slate-50 space-y-1.5">
                    {inventory.map(ing => {
                      const isSelected = selectedRecipeItems.some(i => i.id === ing.id);
                      const currentSelectedObj = selectedRecipeItems.find(i => i.id === ing.id);

                      return (
                        <div key={ing.id} className="flex flex-col gap-1 p-2 bg-white rounded-lg border border-slate-100">
                          <div className="flex items-center justify-between text-[11px]">
                            <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => handleToggleRecipeItem(ing.id)}
                                className="rounded text-slate-900 focus:ring-0"
                              />
                              {ing.name}
                            </label>
                            <span className="text-slate-400 font-mono text-[9px]">{ing.unit}</span>
                          </div>

                          {isSelected && currentSelectedObj && (
                            <div className="flex items-center justify-between mt-1 pt-1 border-t border-slate-50 text-[10px]">
                              <span className="text-slate-500 font-medium">Cantidad usada en plato:</span>
                              <input
                                type="number"
                                step="0.01"
                                placeholder="0.1"
                                value={currentSelectedObj.qty}
                                onChange={(e) => handleUpdateRecipeQty(ing.id, parseFloat(e.target.value) || 0.1)}
                                className="w-16 p-1 text-center bg-slate-50 border border-slate-200 rounded font-mono font-bold"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold transition mt-2"
                >
                  Registrar Platillo en Menú Carta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
