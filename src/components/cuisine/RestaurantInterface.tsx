import React, { useState, useMemo } from 'react';
import { Restaurant, Order, OrderStatus, MenuItem } from '../../types';
import { CONGO_USD_RATE } from '../../data/mockData';
import { 
  ChefHat, Store, DollarSign, ListOrdered, CheckCircle, Clock, ToggleLeft, 
  ToggleRight, Flame, PackageCheck, Truck, Ban, CheckSquare, Plus, Check,
  UploadCloud, Trash2, Bell, Bike
} from 'lucide-react';

interface RestaurantInterfaceProps {
  restaurants: Restaurant[];
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onToggleMenuItemAvailability: (restaurantId: string, menuItemId: string) => void;
  onAddMenuItem: (restaurantId: string, item: Omit<MenuItem, 'id' | 'isAvailable'>) => void;
  usdToCdfRate?: number;
}

export default function RestaurantInterface({
  restaurants,
  orders,
  onUpdateOrderStatus,
  onToggleMenuItemAvailability,
  onAddMenuItem,
  usdToCdfRate = CONGO_USD_RATE
}: RestaurantInterfaceProps) {
  // 1. Switch which restaurant the current user is operating
  const [selectedRestId, setSelectedRestId] = useState<string>(restaurants[0]?.id || '');

  // New menu item form states
  const [newDishName, setNewDishName] = useState('');
  const [newDishCategory, setNewDishCategory] = useState('Spécialités RDC');
  const [newDishPriceUSD, setNewDishPriceUSD] = useState('');
  const [newDishIngredients, setNewDishIngredients] = useState('');
  const [newDishDescription, setNewDishDescription] = useState('');
  const [newDishImage, setNewDishImage] = useState('');
  const [dishFormSuccess, setDishFormSuccess] = useState(false);
  const [dishFormError, setDishFormError] = useState<string | null>(null);

  // Drag and drop states for local image upload
  const [dragActive, setDragActive] = useState(false);

  const handleImageFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setNewDishImage(e.target.result as string);
          setDishFormError(null);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setDishFormError("Le fichier sélectionné doit être une image.");
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleImageFile(e.target.files[0]);
    }
  };

  // Active operated restaurant object
  const currentRestaurant = useMemo(() => {
    return restaurants.find(r => r.id === selectedRestId) || restaurants[0] || null;
  }, [restaurants, selectedRestId]);

  // 2. Compute orders belonging specifically to the operated restaurant
  const restaurantOrders = useMemo(() => {
    return orders.filter(o => o.restaurantId === selectedRestId);
  }, [orders, selectedRestId]);

  // 3. Compute Financial stats for this restaurant
  const stats = useMemo(() => {
    const completedOrders = restaurantOrders.filter(o => o.status === 'DELIVERED');
    const revenueUSD = completedOrders.reduce((sum, o) => sum + o.totalUSD, 0);
    const revenueCDF = revenueUSD * usdToCdfRate;
    const pendingCount = restaurantOrders.filter(o => o.status === 'PENDING').length;
    const processCount = restaurantOrders.filter(o => o.status === 'PREPARING' || o.status === 'READY_FOR_PICKUP').length;

    return {
      revenueUSD,
      revenueCDF,
      completedCount: completedOrders.length,
      pendingCount,
      processCount,
      totalCount: restaurantOrders.length
    };
  }, [restaurantOrders, usdToCdfRate]);

  // Subdivide orders into columns for simplified board display
  const pendingOrders = useMemo(() => restaurantOrders.filter(o => o.status === 'PENDING'), [restaurantOrders]);
  const preparingOrders = useMemo(() => restaurantOrders.filter(o => o.status === 'PREPARING'), [restaurantOrders]);
  const readyOrders = useMemo(() => restaurantOrders.filter(o => o.status === 'READY_FOR_PICKUP'), [restaurantOrders]);
  const ongoingOrders = useMemo(() => restaurantOrders.filter(o => o.status === 'DELIVERING' || o.status === 'DELIVERED'), [restaurantOrders]);

  const [activeTab, setActiveTab] = useState<'ORDERS' | 'MENU'>('ORDERS');
  
  // 🛎️ Kitchen Gong alert state
  const [gongFlashed, setGongFlashed] = useState(false);
  const playGong = () => {
    setGongFlashed(true);
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 high bell note
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.6);
    } catch (e) {
      console.log("Audio synthesis not permitted yet or not supported in frame context");
    }
    setTimeout(() => setGongFlashed(false), 1200);
  };

  const handleCreateDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDishName || !newDishPriceUSD || !newDishDescription || !newDishIngredients) {
      setDishFormError('Veuillez renseigner le nom, le prix, la description et les ingrédients du plat.');
      return;
    }
    setDishFormError(null);

    // Concatenate ingredients with description
    const formattedDescription = `Ingrédients : ${newDishIngredients.trim()} • ${newDishDescription.trim()}`;

    // Select a category-specific gourmet Unsplash food image if left blank
    const defaultImages: Record<string, string> = {
      'Spécialités RDC': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500',
      'Grillades': 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500',
      'Boissons': 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500',
      'Entrées': 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=500',
      'Délices': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500'
    };

    const finalImage = newDishImage.trim() || defaultImages[newDishCategory] || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500';

    onAddMenuItem(selectedRestId, {
      name: newDishName,
      category: newDishCategory,
      priceUSD: parseFloat(newDishPriceUSD),
      priceCDF: Math.round(parseFloat(newDishPriceUSD) * usdToCdfRate),
      description: formattedDescription,
      image: finalImage
    });

    // Reset fields
    setNewDishName('');
    setNewDishPriceUSD('');
    setNewDishIngredients('');
    setNewDishDescription('');
    setNewDishImage('');

    setDishFormSuccess(true);
    setTimeout(() => setDishFormSuccess(false), 3000);
  };

  if (!currentRestaurant) {
    return (
      <div className="bg-white rounded-3xl p-10 select-none text-center max-w-lg mx-auto border border-slate-200 shadow-sm mt-12 space-y-4">
        <div className="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center mx-auto mb-2">
          <ChefHat className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-800">Aucun restaurant disponible</h3>
        <p className="text-sm text-slate-500">
          Veuillez enregistrer une filiale de restaurant depuis l'onglet <strong>Administrateur</strong> pour accéder à cette interface.
        </p>
      </div>
    );
  }

  return (
    <div className="text-slate-800" id="restaurant-view-root">
      {/* Upper Control Bar switcher */}
      <div className="bg-white rounded-2xl p-4 md:p-6 mb-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-100">
        <div className="flex items-center gap-3">
          <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">ÉTABLISSEMENT ACTIF À GÉRER</label>
            <select
              id="restaurant-partner-switcher"
              value={selectedRestId}
              onChange={(e) => setSelectedRestId(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-sm rounded-lg py-1 px-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 font-extrabold mt-0.5 text-slate-800"
            >
              {restaurants.map(r => (
                <option key={r.id} value={r.id}>{r.name} ({r.city})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Tabs: Commands or Menu */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('ORDERS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'ORDERS' 
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10' 
                : 'bg-slate-100 text-slate-650 hover:bg-slate-200'
            }`}
          >
            <ListOrdered className="w-4 h-4" />
            Commandes ({stats.pendingCount + stats.processCount})
          </button>
          <button
            onClick={() => setActiveTab('MENU')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'MENU' 
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10' 
                : 'bg-slate-100 text-slate-650 hover:bg-slate-200'
            }`}
          >
            <ChefHat className="w-4 h-4" />
            Gestion Menu
          </button>
        </div>
      </div>

      {/* Cloche de la Cuisine - Interactive Audio Gong alert */}
      <div className="mb-6 flex flex-col md:flex-row items-center justify-between gap-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white p-4 rounded-3xl shadow-lg border border-green-500 relative overflow-hidden" id="kitchen-bell-banner">
        {/* Decorative rays */}
        <div className="absolute right-0 top-0 h-32 w-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center gap-3 text-left">
          <div className={`bg-white/10 text-white p-3 rounded-2xl transition-transform ${gongFlashed ? 'scale-115 rotate-12' : ''}`}>
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm tracking-tight">Cloche Sacrée de la Cuisine - {currentRestaurant.name}</h4>
            <p className="text-emerald-100 text-[11px] font-medium">
              {stats.pendingCount > 0 
                ? `Attention Chef ! ${stats.pendingCount} nouvelle(s) commande(s) attendent votre validation.` 
                : "Tout roule Chef ! Les feux de cuisson de Lubumbashi brûlent à merveille."}
            </p>
          </div>
        </div>

        <button 
          onClick={playGong}
          className="bg-white text-green-700 hover:bg-green-50 font-extrabold text-xs py-2 px-4 rounded-2xl shadow-xl flex items-center gap-1.5 transition active:scale-95 cursor-pointer whitespace-nowrap"
        >
          <Bell className="w-3.5 h-3.5" />
          <span>Sonner le Gong !</span>
          {gongFlashed && <span className="text-[10px] text-green-600 font-mono animate-ping">DING!</span>}
        </button>
      </div>

      {/* KPI Stats board */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase">CHIFFRE D\'AFFAIRES VALIDÉ</span>
            <p className="text-xl font-extrabold text-slate-900 mt-1">${stats.revenueUSD.toFixed(2)}</p>
            <p className="text-[10px] text-slate-400 font-mono">({stats.revenueCDF.toLocaleString()} FC)</p>
          </div>
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl"><DollarSign className="w-5 h-5" /></div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase">LIVRAISONS ACCOMPLIES</span>
            <p className="text-xl font-extrabold text-slate-900 mt-1">{stats.completedCount} Commandes</p>
            <p className="text-[10px] text-slate-400">Taux de réussite : 100%</p>
          </div>
          <div className="bg-sky-50 text-sky-600 p-3 rounded-xl"><CheckCircle className="w-5 h-5" /></div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase">COMMANDES EN ATTENTE</span>
            <p className={`text-xl font-extrabold mt-1 ${stats.pendingCount > 0 ? 'text-amber-500 animate-pulse' : 'text-slate-900'}`}>{stats.pendingCount}</p>
            <p className="text-[10px] text-slate-400">À accepter immédiatement</p>
          </div>
          <div className="bg-amber-50 text-amber-600 p-3 rounded-xl"><Clock className="w-5 h-5" /></div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase">TEMPS TOTAL DE CUISSON</span>
            <p className="text-xl font-extrabold text-slate-900 mt-1">~{currentRestaurant.deliveryTime - 10} Mins</p>
            <p className="text-[10px] text-slate-400">Moyenne estimée secteur</p>
          </div>
          <div className="bg-slate-100 text-slate-650 p-3 rounded-xl"><ChefHat className="w-5 h-5" /></div>
        </div>
      </div>

      {/* Main views switch panels */}
      {activeTab === 'ORDERS' ? (
        <div>
          {/* Headline instructions overlay */}
          <div className="bg-amber-50 border border-amber-100 text-amber-900 rounded-xl p-4 text-xs flex gap-2 mb-6">
            <Flame className="w-4.5 h-4.5 text-amber-600 flex-shrink-0 animate-pulse" />
            <span>
              <strong>Rôle de Cuisine :</strong> Interagissez avec les boutons de chaque commande pour mettre à jour la préparation en cuisine. Vos livreurs et clients verront l\'évolution de leur plat en direct sur leur propre écran !
            </span>
          </div>

          {/* Kanban / Lanes Board */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* 1. Lane: Demandes entrantes (Pending) */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-150 flex flex-col min-h-[450px]">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
                <h4 className="font-extrabold text-xs text-slate-700 tracking-wider uppercase">NOUVELLES DEMANDES ({pendingOrders.length})</h4>
                <span className="h-2 w-2 rounded-full bg-red-500 animate-ping"></span>
              </div>
              
              <div className="space-y-4 flex-1 overflow-y-auto max-h-[500px]">
                {pendingOrders.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-400">Aucune commande en attente.</div>
                ) : (
                  pendingOrders.map(order => (
                    <div key={order.id} className="bg-white p-4 rounded-xl shadow-xs border border-slate-100 space-y-3">
                      <div className="flex justify-between items-start gap-1">
                        <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-black">#FF-{order.id.split('-').pop()}</span>
                        <div className="text-right">
                          <p className="font-black text-xs text-slate-900">${order.totalUSD.toFixed(2)}</p>
                          <p className="font-mono text-[9px] text-slate-400">({order.totalCDF.toLocaleString()} FC)</p>
                        </div>
                      </div>

                      <div className="text-xs text-slate-655 space-y-1">
                        <p className="font-bold text-slate-800">Client: {order.clientName}</p>
                        <p className="text-[11px] font-medium">Adresse: {order.neighborhood} ({order.addressDetails})</p>
                        {order.notes && <p className="text-[11px] text-orange-600 bg-orange-50 p-1.5 rounded mt-1 italic">Note: &quot;{order.notes}&quot;</p>}
                      </div>

                      {/* Items loop */}
                      <div className="border-t border-slate-50 pt-2 text-[11px] text-slate-600 space-y-1">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex justify-between">
                            <span>{item.quantity}x {item.menuItem.name}</span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 flex gap-2">
                        <button
                          onClick={() => onUpdateOrderStatus(order.id, 'CANCELLED')}
                          className="flex-1 border border-rose-200 hover:bg-rose-50 text-rose-600 font-bold text-[10px] py-1.5 rounded-lg transition"
                        >
                          Décliner
                        </button>
                        <button
                          onClick={() => onUpdateOrderStatus(order.id, 'PREPARING')}
                          className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[10px] py-1.5 rounded-lg transition shadow-xs"
                        >
                          Accepter & Cuire
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 2. Lane: En Préparation (Cuisine) */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-150 flex flex-col min-h-[450px]">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
                <h4 className="font-extrabold text-xs text-slate-700 tracking-wider uppercase">EN CUISINE / AU FEU ({preparingOrders.length})</h4>
                <Flame className="w-4 h-4 text-orange-500 animate-bounce" />
              </div>

              <div className="space-y-4 flex-1 overflow-y-auto max-h-[500px]">
                {preparingOrders.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-400">Aucun plat en cours de cuisson.</div>
                ) : (
                  preparingOrders.map(order => (
                    <div key={order.id} className="bg-white p-4 rounded-xl shadow-xs border border-slate-100 space-y-3">
                      <div className="flex justify-between">
                        <span className="font-mono text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-black">#FF-{order.id.split('-').pop()}</span>
                        <span className="text-[10px] text-orange-500 font-bold h-fit animate-pulse flex items-center gap-1">
                          <Clock className="w-3 h-3 animate-spin text-orange-500" /> Mijote
                        </span>
                      </div>

                      <div className="text-xs text-slate-655 space-y-1">
                        <p className="font-bold text-slate-800">Client: {order.clientName}</p>
                        {order.notes && <p className="text-[10px] text-orange-600 bg-orange-50 p-1.5 rounded mt-1 italic">Note: {order.notes}</p>}
                      </div>

                      <div className="text-[11px] text-slate-600 border-t border-slate-50 pt-2 space-y-1">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex justify-between">
                            <span>{item.quantity}x <strong className="text-slate-800">{item.menuItem.name}</strong></span>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => onUpdateOrderStatus(order.id, 'READY_FOR_PICKUP')}
                        className="w-full bg-teal-500 hover:bg-teal-600 text-white font-extrabold text-[10px] py-1.5 rounded-lg transition mt-2 flex items-center justify-center gap-1"
                      >
                        <PackageCheck className="w-3.5 h-3.5" />
                        Prêt pour Livraison !
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 3. Lane: Prêt (Attente de moto) */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-150 flex flex-col min-h-[450px]">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
                <h4 className="font-extrabold text-xs text-slate-700 tracking-wider uppercase">PRÊT (SORTIE CUISINE) ({readyOrders.length})</h4>
                <PackageCheck className="w-4 h-4 text-teal-600" />
              </div>

              <div className="space-y-4 flex-1 overflow-y-auto max-h-[500px]">
                {readyOrders.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-400">Aucun sachet emballé en sortie de comptoir.</div>
                ) : (
                  readyOrders.map(order => (
                    <div key={order.id} className="bg-white p-4 rounded-xl shadow-xs border border-slate-100 space-y-2">
                      <div className="flex justify-between">
                        <span className="font-mono text-[10px] bg-teal-100 text-teal-900 px-2 py-0.5 rounded font-black">#FF-{order.id.split('-').pop()}</span>
                        <span className="text-[10px] text-slate-400 font-bold font-semibold">Attente coursier</span>
                      </div>

                      <div className="text-xs">
                        <p className="font-bold text-slate-800">Remettre à : Rider Moto</p>
                        <p className="text-[11px] text-slate-500">Service: {order.neighborhood}</p>
                      </div>

                      {/* Display items */}
                      <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded">
                        {order.items.map((item, i) => (
                          <div key={i}>
                            {item.quantity}x {item.menuItem.name}
                          </div>
                        ))}
                      </div>

                      <p className="text-[10px] text-emerald-600 animate-pulse text-center font-bold">● En attente d\'attribution...</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 4. Lane: En cours de Route / Livrées */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-150 flex flex-col min-h-[450px]">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
                <h4 className="font-extrabold text-xs text-slate-700 tracking-wider uppercase">FLUX DE ROUTE / ARCHIVES ({ongoingOrders.length})</h4>
                <Truck className="w-4 h-4 text-sky-600" />
              </div>

              <div className="space-y-3 flex-1 overflow-y-auto max-h-[500px]">
                {ongoingOrders.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-400">Rien à l\'expédition pour le moment.</div>
                ) : (
                  ongoingOrders.map(order => {
                    const isDelivered = order.status === 'DELIVERED';
                    return (
                      <div key={order.id} className="bg-white p-3.5 rounded-xl border border-slate-100 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-black">#FF-{order.id.split('-').pop()}</span>
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                            isDelivered ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800 animate-pulse'
                          }`}>
                            {isDelivered ? 'LIVRÉ' : 'À MOTO'}
                          </span>
                        </div>

                        <div className="text-xs space-y-1.5">
                          <p className="font-bold text-slate-800">{order.clientName}</p>
                          <p className="text-[10px] text-slate-500">Quartier : {order.neighborhood}</p>
                          {order.riderName && (
                            <p className="text-[10px] text-slate-650 font-bold bg-slate-50 p-1.5 rounded border border-slate-100 flex items-center gap-1">
                              <Bike className="w-3 h-3 text-green-600" /> {order.riderName}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Gestion Menu view: Toggle items on-off
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100" id="restaurant-menu-management">
          <div className="flex justify-between items-center border-b pb-4 mb-6">
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">Carte & Disponibilité des Stocks</h3>
              <p className="text-xs text-slate-500">Mettez à jour instantanément la disponibilité des plats de votre établissement <strong className="text-amber-600">{currentRestaurant.name}</strong>.</p>
            </div>
            <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full uppercase">CONTRÔLE DIRECT</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Register list of dishes (8/12) */}
            <div className="lg:col-span-8 space-y-4">
              <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider border-b pb-2">Plats dans la carte ({currentRestaurant.menu.length})</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentRestaurant.menu.map((item) => (
                  <div key={item.id} className="border border-slate-150 rounded-2xl p-4 flex flex-col justify-between gap-3 bg-slate-50/50 hover:bg-slate-50 transition">
                    <div className="flex items-start gap-3">
                      <img src={item.image} alt={item.name} className="w-14 h-14 object-cover rounded-xl border border-slate-200 flex-shrink-0" />
                      <div className="space-y-0.5">
                        <h4 className="font-extrabold text-sm text-slate-800 leading-tight">{item.name}</h4>
                        <p className="text-[10px] text-slate-500 font-medium line-clamp-2">{item.description}</p>
                        <p className="text-xs text-teal-600 font-bold font-mono mt-1">${item.priceUSD.toFixed(2)} ({(item.priceUSD * usdToCdfRate).toLocaleString()} FC)</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-105 pt-2 text-xs">
                      <span className={`text-[11px] font-extrabold tracking-wide flex items-center gap-1 ${item.isAvailable ? 'text-emerald-600' : 'text-slate-400'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${item.isAvailable ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                        {item.isAvailable ? 'EN STOCK' : 'EN RUPTURE'}
                      </span>
                      <button
                        onClick={() => onToggleMenuItemAvailability(selectedRestId, item.id)}
                        className="text-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-full cursor-pointer flex items-center gap-1"
                        title={item.isAvailable ? "Marquer en rupture" : "Rendre disponible"}
                      >
                        {item.isAvailable ? (
                          <ToggleRight className="w-9 h-9 text-emerald-500" />
                        ) : (
                          <ToggleLeft className="w-9 h-9 text-slate-350" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Register new plate form (4/12) */}
            <div className="lg:col-span-4 bg-slate-50/70 border border-slate-150/70 rounded-2xl p-5 space-y-4">
              <div>
                <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5 uppercase tracking-wider">
                  <Plus className="w-4 h-4 text-amber-500" />
                  Nouveau Plat
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Enregistrer une recette avec description et liste d'ingrédients à la carte.</p>
              </div>

              <form onSubmit={handleCreateDish} className="space-y-3.5 text-xs">
                {dishFormSuccess && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl font-bold flex items-center gap-2 animate-bounce">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Plat ajouté à la carte !</span>
                  </div>
                )}

                {dishFormError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl font-bold flex items-center gap-2">
                    <span>{dishFormError}</span>
                  </div>
                )}

                <div>
                  <label className="text-slate-500 font-bold block mb-1">Nom du plat *</label>
                  <input
                    type="text"
                    required
                    value={newDishName}
                    onChange={(e) => setNewDishName(e.target.value)}
                    placeholder="Ex: Liboke de Poisson ou Kamundele"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-500 font-bold block mb-1">Catégorie</label>
                    <select
                      value={newDishCategory}
                      onChange={(e) => setNewDishCategory(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-2 py-2 text-xs text-slate-800"
                    >
                      <option value="Spécialités RDC">Spécialités RDC</option>
                      <option value="Grillades">Grillades</option>
                      <option value="Boissons">Boissons</option>
                      <option value="Entrées">Entrées</option>
                      <option value="Délices">Délices</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-500 font-bold block mb-1">Prix ($ USD) *</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0.1"
                      required
                      value={newDishPriceUSD}
                      onChange={(e) => setNewDishPriceUSD(e.target.value)}
                      placeholder="Ex: 10.0"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-500 font-bold block mb-1">Ingrédients clés *</label>
                  <input
                    type="text"
                    required
                    value={newDishIngredients}
                    onChange={(e) => setNewDishIngredients(e.target.value)}
                    placeholder="Ex: Poisson capitaine, feuilles de bananier, piments, oignons"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 text-slate-800"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Ajoute automatiquement la mention : <em>Ingrédients : ...</em></p>
                </div>

                <div>
                  <label className="text-slate-500 font-bold block mb-1">Description générale du plat *</label>
                  <textarea
                    rows={2}
                    required
                    value={newDishDescription}
                    onChange={(e) => setNewDishDescription(e.target.value)}
                    placeholder="Ex: Poisson cuit à l'étouffée traditionnel aux herbes locales."
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 text-slate-800"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-slate-500 font-bold block mb-1">Image du plat *</label>
                  
                  {/* Drag and Drop Zone */}
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`relative border-2 border-dashed rounded-xl p-4 text-center transition flex flex-col items-center justify-center min-h-[140px] ${
                      dragActive 
                        ? 'border-amber-500 bg-amber-50/55' 
                        : newDishImage 
                          ? 'border-slate-200 bg-slate-50/20' 
                          : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    {newDishImage ? (
                      <div className="relative w-full flex flex-col items-center gap-2">
                        <img 
                          src={newDishImage} 
                          alt="Aperçu plat" 
                          className="w-20 h-20 object-cover rounded-xl shadow-xs border border-slate-100" 
                        />
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded truncate max-w-[120px]">
                            {newDishImage.startsWith('data:') ? 'Image locale chargée' : 'Image sélectionnée'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setNewDishImage('')}
                            className="bg-rose-50 text-rose-600 hover:bg-rose-100 p-1 rounded-lg transition cursor-pointer"
                            title="Supprimer l'image"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="cursor-pointer w-full flex flex-col items-center gap-1.5 select-none">
                        <div className="p-2.5 bg-slate-100 text-slate-500 rounded-full">
                          <UploadCloud className="w-5 h-5 text-slate-600" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-slate-700">Déposez votre image ici, ou <span className="text-amber-600 underline">parcourez</span></p>
                          <p className="text-[9px] text-slate-400 mt-0.5">Fichiers acceptés : JPG, PNG, WEBP (Local)</p>
                        </div>
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleFileChange} 
                          className="hidden" 
                        />
                      </label>
                    )}
                  </div>

                  {/* Alternative URL paste */}
                  <div className="pt-1.5">
                    <details className="text-[10px] text-slate-400 cursor-pointer">
                      <summary className="hover:text-slate-600 font-medium select-none">Ou coller une URL d'image existante</summary>
                      <div className="mt-1">
                        <input
                          type="text"
                          value={newDishImage.startsWith('data:') ? '' : newDishImage}
                          onChange={(e) => setNewDishImage(e.target.value)}
                          placeholder="https://images.unsplash.com/photo-..."
                          className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] outline-none focus:border-amber-500 text-slate-800 font-mono"
                        />
                      </div>
                    </details>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter à la Carte
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
