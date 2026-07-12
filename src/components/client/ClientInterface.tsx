import React, { useState, useMemo, useEffect } from 'react';
import { Restaurant, MenuItem, CartItem, Order, PaymentMethod, OrderStatus } from '../../types';
import { DRY_CITIES, CONGO_USD_RATE } from '../../data/mockData';
import { 
  MapPin, Search, Star, Clock, ShoppingCart, Trash2, Plus, Minus, 
  CreditCard, Smartphone, Check, HelpCircle, ArrowRight, ShieldCheck,
  Bike as BikeIcon, Loader2
} from 'lucide-react';

interface ClientInterfaceProps {
  restaurants: Restaurant[];
  orders: Order[];
  onPlaceOrder: (newOrder: Omit<Order, 'id' | 'createdAt' | 'status' | 'paymentStatus'>) => void;
  activeClientOrder: Order | null;
  setActiveClientOrder: (order: Order | null) => void;
  onRateRider: (orderId: string, riderId: string, rating: number) => void;
  loggedInClient?: {
    name?: string;
    phone?: string;
    city?: 'Lubumbashi';
  };
  usdToCdfRate?: number;
}

export default function ClientInterface({
  restaurants,
  orders,
  onPlaceOrder,
  activeClientOrder,
  setActiveClientOrder,
  onRateRider,
  loggedInClient,
  usdToCdfRate = CONGO_USD_RATE
}: ClientInterfaceProps) {
  // 1. Location state defaults to Lubumbashi / Golf
  const [selectedCity, setSelectedCity] = useState<'Lubumbashi'>('Lubumbashi');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>('Golf');

  // React to logged-in client changes
  useEffect(() => {
    if (loggedInClient) {
      if (loggedInClient.city) {
        setSelectedCity(loggedInClient.city);
        const cityConfig = DRY_CITIES.find(c => c.name === loggedInClient.city);
        if (cityConfig && cityConfig.neighborhoods.length > 0) {
          setSelectedNeighborhood(cityConfig.neighborhoods[0]);
        }
      }
      if (loggedInClient.name) {
        setClientName(loggedInClient.name);
      }
      if (loggedInClient.phone) {
        setClientPhone(loggedInClient.phone);
      }
    }
  }, [loggedInClient]);

  // When city changes, default to the first neighborhood of that city
  const handleCityChange = (city: 'Lubumbashi') => {
    setSelectedCity(city);
    const cityConfig = DRY_CITIES.find(c => c.name === city);
    if (cityConfig && cityConfig.neighborhoods.length > 0) {
      setSelectedNeighborhood(cityConfig.neighborhoods[0]);
    }
    // Clear restaurant detail to list view to reload restaurant of the city
    setSelectedRestaurant(null);
  };

  // 2. Navigation & Interface modes
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('TOUS');

  // 3. Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // 4. Checkout inputs
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [addressDetails, setAddressDetails] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('M-PESA');
  const [deliveryNotes, setDeliveryNotes] = useState('');

  // 5. USSD Processing simulation state
  const [isSimulatingPayment, setIsSimulatingPayment] = useState(false);
  const [ussdStep, setUssdStep] = useState<number>(0);
  const [simulatedPin, setSimulatedPin] = useState<string>('');
  const [ussdError, setUssdError] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Filter neighborhoods based on chosen city
  const availableNeighborhoods = useMemo(() => {
    const cityConfig = DRY_CITIES.find(c => c.name === selectedCity);
    return cityConfig ? cityConfig.neighborhoods : [];
  }, [selectedCity]);

  // Filter restaurants by City and Neighborhood matching, plus search query
  const filteredRestaurants = useMemo(() => {
    return restaurants.filter(r => {
      if (r.city !== selectedCity) return false;
      
      const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            r.specialty.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Filter by category if one is active
      const matchesCategory = activeCategory === 'TOUS' || 
                              r.menu.some(item => item.category.toUpperCase() === activeCategory);

      return matchesSearch && matchesCategory;
    });
  }, [restaurants, selectedCity, searchQuery, activeCategory]);

  // Unique categories list
  const categories = useMemo(() => {
    const list = new Set<string>();
    restaurants.forEach(r => {
      r.menu.forEach(m => list.add(m.category.toUpperCase()));
    });
    return ['TOUS', ...Array.from(list)];
  }, [restaurants]);

  // Cart helper functions
  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItem.id === item.id);
      if (existing) {
        return prev.map(i => i.menuItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => {
      return prev.map(i => {
        if (i.menuItem.id === itemId) {
          const nextQty = i.quantity + delta;
          return nextQty > 0 ? { ...i, quantity: nextQty } : i;
        }
        return i;
      }).filter(i => i.quantity > 0);
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(i => i.menuItem.id !== itemId));
  };

  const cartSummary = useMemo(() => {
    let subtotalUSD = 0;
    cart.forEach(item => {
      subtotalUSD += item.menuItem.priceUSD * item.quantity;
    });
    const deliveryUSD = selectedRestaurant?.deliveryFeeUSD || 0;
    const totalUSD = subtotalUSD + deliveryUSD;
    const totalCDF = totalUSD * usdToCdfRate;

    return {
      subtotalUSD,
      deliveryUSD,
      totalUSD,
      totalCDF,
      itemsCount: cart.reduce((acc, current) => acc + current.quantity, 0)
    };
  }, [cart, selectedRestaurant, usdToCdfRate]);

  // Submit flow with immersive USSD pin validations
  const handlePostOrder = () => {
    if (!selectedRestaurant || cart.length === 0) return;
    if (!clientName || !clientPhone || !addressDetails) {
      setValidationError('Veuillez remplir vos informations de contact et de livraison pour continuer.');
      return;
    }
    setValidationError(null);

    if (paymentMethod !== 'CASH_ON_DELIVERY') {
      setIsSimulatingPayment(true);
      setSimulatedPin('');
      setUssdError('');
      setUssdStep(1); // Enter PIN screen
    } else {
      finalizeOrder();
    }
  };

  const handleValidateUssdPin = () => {
    if (simulatedPin.length < 4) {
      setUssdError('Le code secret doit comporter au moins 4 chiffres.');
      return;
    }
    setUssdError('');
    setUssdStep(2); // Verifying
    
    setTimeout(() => {
      setUssdStep(3); // Success animation
      setTimeout(() => {
        finalizeOrder();
      }, 1600);
    }, 2000);
  };

  const finalizeOrder = () => {
    if (!selectedRestaurant) return;

    onPlaceOrder({
      restaurantId: selectedRestaurant.id,
      restaurantName: selectedRestaurant.name,
      restaurantLogo: selectedRestaurant.logoImage,
      items: cart,
      totalUSD: parseFloat(cartSummary.totalUSD.toFixed(2)),
      totalCDF: Math.round(cartSummary.totalCDF),
      clientName,
      clientPhone,
      city: selectedCity,
      neighborhood: selectedNeighborhood,
      addressDetails,
      paymentMethod,
      notes: deliveryNotes
    });

    // Reset states
    setCart([]);
    setIsSimulatingPayment(false);
    setIsCheckingOut(false);
    setIsCartOpen(false);
    setUssdStep(0);
  };

  // Live Tracking calculations
  const myLiveOrder = useMemo(() => {
    if (activeClientOrder) {
      // Find the most updated order with the same ID
      const updated = orders.find(o => o.id === activeClientOrder.id);
      return updated || activeClientOrder;
    }
    // Otherwise fallback to latest placed order
    const clientPlaced = [...orders]
      .filter(o => o.clientPhone && o.status !== 'DELIVERED' && o.status !== 'CANCELLED')
      .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return clientPlaced.length > 0 ? clientPlaced[0] : null;
  }, [orders, activeClientOrder]);

  return (
    <div className="text-slate-800" id="client-view-root">
      {/* 1. Header Location Selector banner */}
      <div className="bg-white rounded-2xl p-4 md:p-6 mb-8 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border border-slate-100">
        <div className="flex items-center gap-3">
          <div className="bg-teal-50 p-3 rounded-xl text-teal-600">
            <MapPin className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">LIVRAISON EN RDC - VILLE ET ZONE</span>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <select
                id="city-selector"
                value={selectedCity}
                onChange={(e) => handleCityChange(e.target.value as any)}
                className="bg-slate-50 border border-slate-200 text-sm rounded-lg py-1 px-2.5 focus:outline-none focus:ring-2 focus:ring-teal-500 font-bold"
              >
                {DRY_CITIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
              
              <span className="text-slate-300">/</span>

              <select
                id="neighborhood-selector"
                value={selectedNeighborhood}
                onChange={(e) => setSelectedNeighborhood(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-sm rounded-lg py-1 px-2.5 focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-700"
              >
                {availableNeighborhoods.map(nb => <option key={nb} value={nb}>{nb}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Multi currency information indicator */}
        <div className="flex items-center gap-2 text-xs bg-amber-50 border border-amber-100 text-amber-800 py-2 px-4 rounded-xl">
          <Smartphone className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <span>Notre monnaie locale est supportée ! Taux de change démo actif : <strong>1 USD = {usdToCdfRate} FC</strong>.</span>
        </div>
      </div>

      {/* 2. Tracking Banner if there is an active order */}
      {myLiveOrder && (
        <div className="bg-gradient-to-r from-teal-900 via-teal-850 to-slate-900 text-white rounded-2xl p-6 mb-8 shadow-md border border-teal-800">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-teal-800/60 pb-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-teal-400 text-teal-900 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">DIRECT</span>
                <span className="text-sm text-teal-300 font-mono">Suivi #FF-{myLiveOrder.id.split('-').pop()}</span>
              </div>
              <h3 className="text-lg font-bold mt-1">Votre commande de chez <span className="text-amber-300">{myLiveOrder.restaurantName}</span></h3>
            </div>
            
            <button 
              onClick={() => setActiveClientOrder(myLiveOrder)}
              className="bg-teal-400 hover:bg-teal-300 text-slate-950 text-xs font-bold py-2 px-4 rounded-xl transition duration-250 flex items-center gap-1"
            >
              Voir la carte et le suivi
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mini-tracking progress */}
          <div className="grid grid-cols-5 gap-2 text-center text-[10px] font-bold text-slate-300">
            {[
              { id: 'PENDING', label: 'Commandé', desc: 'En attente' },
              { id: 'PREPARING', label: 'Cuisine', desc: 'En préparation' },
              { id: 'READY_FOR_PICKUP', label: 'Prêt', desc: 'Emballé' },
              { id: 'DELIVERING', label: 'En Route', desc: 'À moto' },
              { id: 'DELIVERED', label: 'Livré 🎉', desc: 'Bon appétit' }
            ].map((step, idx) => {
              const orderStatuses: OrderStatus[] = ['PENDING', 'PREPARING', 'READY_FOR_PICKUP', 'DELIVERING', 'DELIVERED'];
              const currentIdx = orderStatuses.indexOf(myLiveOrder.status);
              const isPast = orderStatuses.indexOf(step.id as OrderStatus) <= currentIdx;
              const isCurrent = step.id === myLiveOrder.status;

              return (
                <div key={step.id} className="flex flex-col items-center">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center border text-xs mb-1.5 transition-all duration-300 ${
                    isCurrent ? 'bg-amber-400 border-amber-300 text-slate-900 scale-110 shadow-lg shadow-amber-400/20' : 
                    isPast ? 'bg-teal-500 border-teal-400 text-white' : 'bg-slate-850 border-slate-700 text-slate-500'
                  }`}>
                    {isCurrent && myLiveOrder.status !== 'DELIVERED' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isPast ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <span className={isCurrent ? 'text-amber-300 font-bold' : isPast ? 'text-white' : 'text-slate-500'}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Main client catalog OR Specific Tracking view overlay */}
      {activeClientOrder ? (
         <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100" id="live-tracking-panel">
            <div className="flex items-center justify-between mb-6">
              <button 
                onClick={() => setActiveClientOrder(null)}
                className="text-slate-500 hover:text-slate-800 text-sm font-bold flex items-center gap-1.5"
              >
                ← Retour au catalogue des restaurants
              </button>
              <span className={`text-xs px-3 py-1.5 rounded-full font-bold ${
                activeClientOrder.status === 'DELIVERED' ? 'bg-emerald-150 text-emerald-800' :
                activeClientOrder.status === 'CANCELLED' ? 'bg-rose-150 text-rose-800' : 'bg-amber-100 text-amber-800'
              }`}>
                Statut : {
                  activeClientOrder.status === 'PENDING' ? 'En attente d\'acceptation par le restaurant' :
                  activeClientOrder.status === 'PREPARING' ? 'Cuisine lancée (En préparation)' :
                  activeClientOrder.status === 'READY_FOR_PICKUP' ? 'Prêt ! En attente d\'un livreur' :
                  activeClientOrder.status === 'DELIVERING' ? 'En cours de route avec le livreur' :
                  activeClientOrder.status === 'DELIVERED' ? 'Livré et payé' : 'Annulé'
                }
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Tracker sidebar details */}
              <div className="lg:col-span-5 space-y-6">
                <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/50">
                  <h4 className="font-extrabold text-slate-800 text-base mb-3 border-b border-slate-100 pb-2">Récapitulatif Commande</h4>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <img src={activeClientOrder.restaurantLogo} alt="Logo" className="w-10 h-10 object-cover rounded-xl" />
                      <div>
                        <span className="text-xs text-slate-400 font-medium">Établissement</span>
                        <p className="font-bold text-slate-800">{activeClientOrder.restaurantName}</p>
                      </div>
                    </div>
                    
                    <div className="text-xs text-slate-600 space-y-1.5 pl-1">
                      {activeClientOrder.items.map((it, i) => (
                        <div key={i} className="flex justify-between">
                          <span>{it.quantity}x {it.menuItem.name}</span>
                          <span className="font-semibold">${(it.menuItem.priceUSD * it.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-slate-200/60 pt-3 flex justify-between items-end">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-black">Total Facturé</span>
                        <p className="font-extrabold text-lg text-teal-600">${activeClientOrder.totalUSD.toFixed(2)}</p>
                      </div>
                      <p className="text-slate-500 font-mono text-xs font-semibold">({activeClientOrder.totalCDF.toLocaleString()} FC)</p>
                    </div>
                  </div>
                </div>

                <div className="border border-slate-100 rounded-2xl p-5 space-y-4 bg-slate-50/50">
                  <h4 className="font-extrabold text-slate-800 text-base border-b border-slate-100 pb-2">Détails de Livraison</h4>
                  
                  <div className="space-y-3 text-xs text-slate-600">
                    <div>
                      <span className="text-slate-400 block">Destinataire :</span>
                      <p className="font-bold text-slate-800">{activeClientOrder.clientName} ({activeClientOrder.clientPhone})</p>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Quartier & Ville :</span>
                      <p className="font-semibold text-slate-800">{activeClientOrder.neighborhood}, {activeClientOrder.city}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Indication du lieu :</span>
                      <p className="font-medium text-slate-800">{activeClientOrder.addressDetails}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Mode de paiement choisi :</span>
                      <span className="inline-block mt-1 bg-teal-100 text-teal-900 font-bold px-2 py-0.5 rounded text-[10px]">
                        {activeClientOrder.paymentMethod} • {activeClientOrder.paymentStatus === 'PAID' ? 'PAYÉ (Validation Mobile Money)' : 'PAYEMENT À LA LIVRAISON'}
                      </span>
                    </div>
                  </div>
                </div>

                {activeClientOrder.riderId && (
                  <div className="bg-sky-50 border border-sky-100 rounded-2xl p-4 flex items-center gap-3.5">
                    <div className="bg-sky-500 text-white p-3 rounded-xl">
                      <BikeIcon className="w-5 h-5 animate-bounce" />
                    </div>
                    <div>
                      <p className="text-[10px] text-sky-700 font-extrabold tracking-wider uppercase">Livreur Désigné</p>
                      <h5 className="font-extrabold text-slate-900">{activeClientOrder.riderName}</h5>
                      <p className="text-xs text-slate-600 mt-0.5">Contact : {orders.find(o => o.id === activeClientOrder.id)?.clientPhone ? '+243 812 345 678' : ''}</p>
                    </div>
                  </div>
                )}

                {/* 🥁 Tambour de la Livraison RDC - Vertical Progress timeline */}
                <div className="border border-slate-100 rounded-2xl p-5 bg-gradient-to-br from-slate-50 to-slate-100/50 space-y-4" id="tracker-tambour-timeline">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                    <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                      <span className="text-base">🥁</span>
                      <span>Tambour des Livraisons</span>
                    </h4>
                    <span className="text-[10px] bg-teal-500 text-slate-950 px-2 py-0.5 rounded font-black uppercase">LIVE</span>
                  </div>
                  
                  <div className="space-y-4 relative pl-3 border-l-2 border-slate-200 ml-1.5">
                    {/* Step 1: Validation */}
                    <div className="relative">
                      <span className={`absolute -left-[19px] top-0.5 h-3.5 w-3.5 rounded-full border-2 flex items-center justify-center text-[7px] font-bold ${
                        ['PENDING', 'PREPARING', 'READY_FOR_PICKUP', 'DELIVERING', 'DELIVERED'].includes(activeClientOrder.status)
                          ? 'bg-teal-500 border-teal-500 text-slate-950 font-sans'
                          : 'bg-white border-slate-300'
                      }`}>
                        ✓
                      </span>
                      <div className="pl-3">
                        <p className={`font-bold text-xs ${['PENDING', 'PREPARING', 'READY_FOR_PICKUP', 'DELIVERING', 'DELIVERED'].includes(activeClientOrder.status) ? 'text-slate-900' : 'text-slate-400'}`}>
                          1. Commande Reçue & Validée
                        </p>
                        <p className="text-[10px] text-slate-500">Transmise au chef de cuisine.</p>
                      </div>
                    </div>

                    {/* Step 2: Cuisine */}
                    <div className="relative">
                      <span className={`absolute -left-[19px] top-0.5 h-3.5 w-3.5 rounded-full border-2 flex items-center justify-center text-[7px] font-bold ${
                        ['PREPARING', 'READY_FOR_PICKUP', 'DELIVERING', 'DELIVERED'].includes(activeClientOrder.status)
                          ? 'bg-teal-500 border-teal-500 text-slate-950 font-sans'
                          : 'bg-white border-slate-300'
                      }`}>
                        {['PREPARING', 'READY_FOR_PICKUP', 'DELIVERING', 'DELIVERED'].includes(activeClientOrder.status) ? '✓' : ''}
                      </span>
                      <div className="pl-3">
                        <p className={`font-bold text-xs ${['PREPARING', 'READY_FOR_PICKUP', 'DELIVERING', 'DELIVERED'].includes(activeClientOrder.status) ? 'text-slate-900' : 'text-slate-400'}`}>
                          2. Grillades & Fourneaux allumés
                        </p>
                        <p className="text-[10px] text-slate-500">Cuisson au grill et assaisonnements locaux.</p>
                      </div>
                    </div>

                    {/* Step 3: Emballage */}
                    <div className="relative">
                      <span className={`absolute -left-[19px] top-0.5 h-3.5 w-3.5 rounded-full border-2 flex items-center justify-center text-[7px] font-bold ${
                        ['READY_FOR_PICKUP', 'DELIVERING', 'DELIVERED'].includes(activeClientOrder.status)
                          ? 'bg-teal-500 border-teal-500 text-slate-950 font-sans'
                          : 'bg-white border-slate-300'
                      }`}>
                        {['READY_FOR_PICKUP', 'DELIVERING', 'DELIVERED'].includes(activeClientOrder.status) ? '✓' : ''}
                      </span>
                      <div className="pl-3">
                        <p className={`font-bold text-xs ${['READY_FOR_PICKUP', 'DELIVERING', 'DELIVERED'].includes(activeClientOrder.status) ? 'text-slate-900' : 'text-slate-400'}`}>
                          3. Colis Prêt & Scellé
                        </p>
                        <p className="text-[10px] text-slate-500">Emballage thermique hermétique anti-fuite.</p>
                      </div>
                    </div>

                    {/* Step 4: Moto */}
                    <div className="relative">
                      <span className={`absolute -left-[19px] top-0.5 h-3.5 w-3.5 rounded-full border-2 flex items-center justify-center text-[7px] font-bold ${
                        ['DELIVERING', 'DELIVERED'].includes(activeClientOrder.status)
                          ? 'bg-teal-500 border-teal-500 text-slate-950 font-sans'
                          : 'bg-white border-slate-300'
                      }`}>
                        {['DELIVERING', 'DELIVERED'].includes(activeClientOrder.status) ? '✓' : ''}
                      </span>
                      <div className="pl-3">
                        <p className={`font-bold text-xs ${['DELIVERING', 'DELIVERED'].includes(activeClientOrder.status) ? 'text-slate-900' : 'text-slate-400'}`}>
                          4. En Moto sur la route
                        </p>
                        <p className="text-[10px] text-slate-500">Le coursier slalome pour déjouer le trafic.</p>
                      </div>
                    </div>

                    {/* Step 5: Arrivé */}
                    <div className="relative">
                      <span className={`absolute -left-[19px] top-0.5 h-3.5 w-3.5 rounded-full border-2 flex items-center justify-center text-[7px] font-bold ${
                        ['DELIVERED'].includes(activeClientOrder.status)
                          ? 'bg-emerald-500 border-emerald-500 text-slate-950 font-sans'
                          : 'bg-white border-slate-300'
                      }`}>
                        {['DELIVERED'].includes(activeClientOrder.status) ? '✓' : ''}
                      </span>
                      <div className="pl-3">
                        <p className={`font-bold text-xs ${['DELIVERED'].includes(activeClientOrder.status) ? 'text-slate-900' : 'text-slate-400'}`}>
                          5. Livré & Chaleureux
                        </p>
                        <p className="text-[10px] text-slate-500">Remis à votre portail. Bon appétit !</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Map Simulator display */}
              <div className="lg:col-span-7 flex flex-col justify-between border border-slate-150 rounded-3xl overflow-hidden min-h-[400px] bg-slate-900 relative">
                <div className="absolute top-4 left-4 z-10 bg-slate-900/90 text-white px-3 py-1.5 rounded-xl border border-slate-700 text-xs flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>Simulation GPS en temps réel : <strong>{activeClientOrder.city} - {activeClientOrder.neighborhood}</strong></span>
                </div>

                {/* Simulated Visual Vector Map */}
                <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden min-h-[350px]">
                  
                  {/* Digital Compass grid lines / Radar ring effects */}
                  <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                    backgroundImage: 'radial-gradient(circle, #0d9488 1.2px, transparent 1.2px)',
                    backgroundSize: '20px 20px'
                  }} />
                  
                  {/* Radar rotating light effect */}
                  <div className="absolute h-[500px] w-[500px] rounded-full border border-teal-500/5 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                  <div className="absolute h-[300px] w-[300px] rounded-full border border-teal-500/10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none animate-pulse-slow" />
                  
                  {/* Real visual SVG vector network map for Kinshasa and other cities */}
                  <svg className="absolute inset-0 w-full h-full opacity-65 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                    {/* Natural Waters: Fleuve Congo (for Kinshasa) or Lac Kivu (for Goma) */}
                    {/* Lubumbashi River stream detail */}
                    <path d="M-10,120 C100,160 220,180 340,150 C460,120 540,80 750,50" fill="none" stroke="#1d4ed8" strokeWidth="12" strokeLinecap="round" className="opacity-15" />

                    {/* Main arterial roads */}
                    <path d="M 50,50 Q 200,80 300,180 T 550,280" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
                    <path d="M 10,220 C 180,210 320,180 550,110" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
                    <path d="M 280,30 Q 300,160 500,450" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />

                    {/* Actively highlighted glowing courier path between RESTAURANT and CLIENT */}
                    {activeClientOrder.status !== 'PENDING' && activeClientOrder.status !== 'CANCELLED' && (
                      <path 
                        d="M 150,110 C 250,140 300,230 420,300" 
                        fill="none" 
                        stroke="#0d9488" 
                        strokeWidth="5" 
                        strokeLinecap="round" 
                        strokeDasharray="6,4"
                        className="animate-pulse" 
                      />
                    )}
                  </svg>

                  {/* Landmarks Labels based on actual City */}
                  <div className="absolute top-[20%] left-[60%] text-[8px] tracking-widest text-slate-550 font-bold uppercase font-mono">
                    Boulevard M'siri (Lushi)
                  </div>
                  <div className="absolute bottom-[28%] left-[10%] text-[8px] tracking-widest text-slate-550 font-bold uppercase font-mono">
                    Rond-point Carrefour (Golf)
                  </div>

                  {/* Resto Node Icon (Source) */}
                  <div className="absolute top-[80px] left-[130px] z-10 flex flex-col items-center">
                    <div className="bg-amber-400 border border-amber-300 text-slate-950 font-black h-10 w-10 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(251,191,36,0.3)] hover:scale-105 transition font-sans">
                      🍳
                    </div>
                    <span className="text-[10px] text-amber-300 font-black bg-slate-900/95 px-2.5 py-1 mt-1.5 rounded-lg border border-slate-800 whitespace-nowrap font-sans">
                      {activeClientOrder.restaurantName}
                    </span>
                  </div>

                  {/* Client Location Node Icon (Destination) */}
                  <div className="absolute bottom-[100px] right-[130px] z-10 flex flex-col items-center font-sans">
                    <div className="bg-teal-500 border border-teal-400 text-white font-black h-10 w-10 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(13,148,136,0.4)] hover:scale-105 transition animate-pulse">
                      📍
                    </div>
                    <span className="text-[10px] text-teal-300 font-black bg-slate-900/95 px-2.5 py-1 mt-1.5 rounded-lg border border-slate-800 whitespace-nowrap font-sans">
                      Chez {activeClientOrder.clientName}
                    </span>
                  </div>

                  {/* Animated rider widget moving along path */}
                  {activeClientOrder.status === 'DELIVERING' && (
                    <div className="absolute z-20 flex flex-col items-center font-sans animate-ride-along">
                      <div className="bg-sky-500 text-white h-11 w-11 rounded-full flex items-center justify-center shadow-2xl shadow-sky-400/40 border-2 border-white animate-bounce">
                        🏍️
                      </div>
                      <span className="text-[9px] bg-slate-900 text-sky-400 font-black px-2 py-0.5 mt-1 rounded-md border border-slate-800 uppercase tracking-wider font-sans">
                        SUR LA MOTO
                      </span>
                    </div>
                  )}

                  {/* Status Indicator text Overlay positioned beautifully in the bottom */}
                  <div className="z-10 mt-36 bg-slate-900/90 border border-slate-800/80 p-4 rounded-2xl max-w-sm w-full shadow-2xl backdrop-blur-md text-center font-sans">
                    {activeClientOrder.status === 'PENDING' && (
                      <div className="space-y-1">
                        <p className="text-slate-200 text-xs font-semibold">Transmission cryptée réussie 🇨🇩</p>
                        <p className="text-slate-400 text-[11px] leading-relaxed">En attente que le chef cuisinier valide la commande et allume le fourneau.</p>
                      </div>
                    )}
                    {activeClientOrder.status === 'PREPARING' && (
                      <div className="space-y-1 flex flex-col items-center">
                        <p className="text-amber-300 text-xs font-extrabold flex items-center justify-center gap-1">👨‍🍳 Préparation culinaire en cours...</p>
                        <p className="text-slate-350 text-[11px] leading-relaxed">Vos plats mijotent aux épices locales. Emballage hermétique de sécurité de l\'établissement.</p>
                      </div>
                    )}
                    {activeClientOrder.status === 'READY_FOR_PICKUP' && (
                      <div className="space-y-1">
                        <p className="text-teal-400 text-xs font-extrabold">Commande prête pour le départ !</p>
                        <p className="text-slate-350 text-[11px] leading-relaxed">Le plat est chaud et scellé. Un motard FoodFast Lushi valide sa fiche de récupération.</p>
                      </div>
                    )}
                    {activeClientOrder.status === 'DELIVERING' && (
                      <div className="space-y-1">
                        <p className="text-sky-400 text-xs font-extrabold">Livraison lancée en Express !</p>
                        <p className="text-slate-300 text-[11px]">Le coursier <strong className="text-white">{activeClientOrder.riderName}</strong> évite les embouteillages pour vous servir vite.</p>
                      </div>
                    )}
                    {activeClientOrder.status === 'DELIVERED' && (
                      <div className="space-y-2 flex flex-col items-center">
                        <p className="text-emerald-400 text-sm font-black tracking-wide flex items-center justify-center gap-1">
                          REMIS EN MAINS PROPRES
                        </p>
                        <p className="text-slate-300 text-[11px]">Paiement finalisé. Nous espérons que votre repas de FoodFast Lushi vous régalera !</p>
                        
                        {activeClientOrder.riderId ? (
                          <div className="border border-slate-800 bg-slate-950/80 rounded-xl p-2.5 mt-1 w-full text-center space-y-1">
                            {activeClientOrder.riderRating ? (
                              <div className="space-y-1">
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Avis sur livreur envoyé</p>
                                <div className="flex justify-center gap-1 text-amber-400">
                                  {[1, 2, 3, 4, 5].map((s) => (
                                    <Star
                                      key={s}
                                      className={`w-3.5 h-3.5 ${s <= (activeClientOrder.riderRating || 0) ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`}
                                    />
                                  ))}
                                </div>
                                <p className="text-[10px] text-green-400 font-black font-mono">Merci ! Note transmise : {activeClientOrder.riderRating}/5</p>
                              </div>
                            ) : (
                              <div className="space-y-1">
                                <p className="text-[10px] text-amber-300 font-extrabold uppercase tracking-widest leading-none">Évaluer d'un clic {activeClientOrder.riderName} :</p>
                                <p className="text-[9px] text-slate-400">Noter la courtoisie et la rapidité de la livraison</p>
                                <div className="flex justify-center gap-2 pt-1">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      onClick={() => {
                                        if (activeClientOrder.riderId) {
                                          onRateRider(activeClientOrder.id, activeClientOrder.riderId, star);
                                        }
                                      }}
                                      className="text-amber-400 hover:scale-125 transition cursor-pointer focus:outline-none"
                                      title={`Donner ${star} étoiles`}
                                    >
                                      <Star className="w-4 h-4 text-amber-400 hover:fill-amber-400 transition" />
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="text-[10px] text-slate-500 italic">Aucun livreur associé.</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-920 border-t border-slate-800 p-4 flex justify-between items-center text-xs">
                  <div className="text-slate-400">
                    Restaurant : <strong className="text-slate-200">{activeClientOrder.restaurantName}</strong> • {activeClientOrder.neighborhood}
                  </div>
                  <button 
                    onClick={() => setActiveClientOrder(null)}
                    className="bg-slate-800 hover:bg-slate-750 text-white font-bold py-1.5 px-3 rounded-lg border border-slate-700"
                  >
                    Fermer Suivi
                  </button>
                </div>
              </div>
            </div>
         </div>
      ) : selectedRestaurant ? (
        // 4. Detailed Restaurant Menu selection view
        <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100" id="restaurant-menu-view">
          {/* Header info */}
          <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 mb-8">
            <div className="h-48 md:h-64 overflow-hidden relative">
              <img src={selectedRestaurant.bannerImage} alt={selectedRestaurant.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
              <div className="absolute bottom-6 left-6 flex items-end gap-4 text-white">
                <img src={selectedRestaurant.logoImage} alt="Logo" className="w-16 h-16 object-cover rounded-2xl border-4 border-white shadow-md bg-white text-slate-800" />
                <div>
                  <span className="text-xs bg-teal-500 text-slate-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
                    {selectedRestaurant.specialty}
                  </span>
                  <h1 className="text-xl md:text-3xl font-extrabold mt-1 tracking-tight">{selectedRestaurant.name}</h1>
                  <p className="text-xs text-slate-200 mb-1 max-w-xl">{selectedRestaurant.description}</p>
                </div>
              </div>
              
              <button 
                onClick={() => setSelectedRestaurant(null)}
                className="absolute top-4 left-4 bg-slate-905/90 text-white hover:bg-slate-950 text-xs font-bold py-2 px-3 rounded-xl shadow-lg border border-slate-700"
              >
                ← Retour
              </button>
            </div>

            <div className="p-4 md:p-6 flex flex-wrap gap-6 items-center text-xs text-slate-600 border-t border-slate-100">
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="font-extrabold text-slate-800 text-sm">{selectedRestaurant.rating}</span> / 5.0
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Prêt en approx. <strong className="text-slate-800">{selectedRestaurant.deliveryTime} mins</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-teal-500" />
                <span>Disponible pour : {selectedRestaurant.neighborhoods.join(', ')}</span>
              </div>
              <div className="ml-auto text-slate-800 bg-slate-100 font-bold px-3 py-1 rounded-full">
                Livraison : ${selectedRestaurant.deliveryFeeUSD.toFixed(2)} ({Math.round(selectedRestaurant.deliveryFeeUSD * usdToCdfRate)} FC)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Menu Items Columns */}
            <div className="lg:col-span-8 space-y-6">
              <h2 className="text-xl font-black text-slate-905 tracking-tight border-b pb-2">Menu & Spécialités</h2>
              
              {selectedRestaurant.menu.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm bg-white rounded-2xl">
                  Aucun plat disponible pour l\'instant pour ce restaurant.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedRestaurant.menu.map((item) => (
                    <div key={item.id} className="bg-white rounded-2xl p-4 flex flex-col justify-between shadow-sm hover:shadow-md transition border border-slate-100">
                      <div>
                        <div className="h-32 rounded-xl overflow-hidden mb-3">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover hover:scale-105 transition duration-500" />
                        </div>
                        <div className="flex justify-between items-start gap-2">
                          <h3 className="font-extrabold text-sm text-slate-800">{item.name}</h3>
                          <span className="text-xs bg-slate-100 text-slate-800 font-mono px-2 py-0.5 rounded font-bold">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-normal">{item.description}</p>
                      </div>

                      <div className="flex items-end justify-between mt-4 pt-3 border-t border-slate-100/60">
                        <div>
                          <p className="font-extrabold text-sm text-teal-600">${item.priceUSD.toFixed(2)}</p>
                          <p className="font-mono text-[9px] text-slate-400">({item.priceCDF.toLocaleString()} FC)</p>
                        </div>
                        <button
                          onClick={() => addToCart(item)}
                          className="bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs py-1.5 px-3.5 rounded-xl flex items-center gap-1 transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Ajouter
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sticky Order Cart component on the side */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4 sticky top-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-teal-500" />
                    Votre Panier ({cartSummary.itemsCount})
                  </h3>
                  {cart.length > 0 && (
                    <button onClick={() => setCart([])} className="text-[10px] text-rose-500 hover:underline font-bold">Vider</button>
                  )}
                </div>

                {cart.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    Votre panier est vide pour l\'instant. Sélectionnez des plats typiques de la RDC pour démarrer la commande !
                  </div>
                ) : (
                  <>
                    {/* Cart list scrollable */}
                    <div className="space-y-3.5 max-h-[280px] overflow-y-auto pr-1">
                      {cart.map((item) => (
                        <div key={item.menuItem.id} className="flex justify-between items-start gap-2 text-xs border-b border-slate-50 pb-2">
                          <div className="flex-1">
                            <p className="font-bold text-slate-800">{item.menuItem.name}</p>
                            <p className="font-mono text-[10px] text-teal-500">${item.menuItem.priceUSD.toFixed(2)} <span className="text-slate-400">({item.menuItem.priceCDF.toLocaleString()} FC)</span></p>
                          </div>
                          
                          <div className="flex items-center gap-2 bg-slate-100 px-1.5 py-1 rounded-lg">
                            <button onClick={() => updateQuantity(item.menuItem.id, -1)} className="p-0.5 hover:bg-white rounded text-slate-600"><Minus className="w-3 h-3" /></button>
                            <span className="font-bold text-slate-700 font-mono text-center min-w-[14px]">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.menuItem.id, 1)} className="p-0.5 hover:bg-white rounded text-slate-600"><Plus className="w-3 h-3" /></button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Fees recap */}
                    <div className="space-y-2 text-xs text-slate-500 pt-3 border-t border-slate-100">
                      <div className="flex justify-between">
                        <span>Sous-total:</span>
                        <span className="font-semibold text-slate-800">${cartSummary.subtotalUSD.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Livreur Moto ({selectedRestaurant.deliveryFeeUSD ? 'Forfait' : 'Inclus'}):</span>
                        <span className="font-semibold text-slate-800">${selectedRestaurant.deliveryFeeUSD.toFixed(2)}</span>
                      </div>
                      
                      <div className="border-t border-slate-200/60 pt-3 flex justify-between items-end">
                        <div>
                          <span className="text-[10px] uppercase font-black text-slate-400">À Payer</span>
                          <p className="font-black text-lg text-teal-600">${cartSummary.totalUSD.toFixed(2)}</p>
                        </div>
                        <p className="text-slate-500 font-mono text-xs font-semibold">({cartSummary.totalCDF.toLocaleString()} FC)</p>
                      </div>
                    </div>

                    <button
                      onClick={() => setIsCheckingOut(true)}
                      className="w-full bg-teal-500 hover:bg-teal-600 text-white font-extrabold py-3 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-teal-500/10 cursor-pointer"
                    >
                      Procéder à la commande
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        // 5. General active restaurants catalog view
        <div>
          {/* Hero Promotional Banner */}
          <div className="bg-gradient-to-r from-green-600 to-emerald-500 rounded-3xl p-6 md:p-10 mb-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative shadow-md">
            
            <div className="space-y-3 max-w-xl z-10 text-white">
              <span className="bg-white/10 text-white font-black text-[10px] uppercase px-3 py-1 rounded-full tracking-widest inline-block">EXCLUSIVITÉ CONGOLAISE</span>
              <h1 className="text-2xl md:text-4xl font-black leading-tight tracking-tight text-white">
                Vos spécialités de RDC, livrées en moins de 30 minutes !
              </h1>
              <p className="text-xs md:text-sm text-green-50 font-medium">
                Du fufu au poisson frais, en passant par de délicieux Kamundele ou beignets Mikate dorés. Commandez et réglez de façon sécurisée en francs congolais ou en dollars via Mobile Money.
              </p>
            </div>

            <div className="flex-shrink-0 bg-slate-950 text-white p-5 rounded-3xl border border-slate-800 shadow-2xl space-y-3 z-10 max-w-[220px]">
              <span className="text-[10px] font-bold text-green-400 tracking-wider block uppercase">LIVRAISON FIABLE</span>
              <p className="text-xs text-slate-400">Flotte interne de motards professionnels pour circuler facilement au cœur du trafic.</p>
              <div className="flex items-center gap-1 text-[11px] font-black text-green-400">
                <span>Commande Instantanée</span>
              </div>
            </div>
          </div>

          {/* Title and search filter bar */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                Restaurants disponibles à <span className="text-green-600 font-extrabold">{selectedCity}</span> ({selectedNeighborhood})
              </h2>
              <p className="text-xs text-slate-500 mt-1">Affiche les services partenaires livrant dans votre secteur de la République Démocratique du Congo.</p>
            </div>

            {/* Input Search restaurant */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
              <input
                id="search-restaurants-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher plats ou restos..."
                className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent shadow-sm text-slate-800"
              />
            </div>
          </div>

          {/* Cooking Theme categories horizontal scroller */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition whitespace-nowrap cursor-pointer border ${
                    isActive 
                      ? 'bg-green-600 text-white border-green-600' 
                      : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  {cat === 'TOUS' ? 'Retrouver Tout' : cat}
                </button>
              );
            })}
          </div>

          {/* Restaurant catalog list layout */}
          {filteredRestaurants.length === 0 ? (
            <div className="bg-slate-50 rounded-2xl border border-slate-100 p-12 text-center text-slate-400 space-y-3">
              <HelpCircle className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-700 text-sm">Aucun restaurant trouvé</h3>
              <p className="text-xs max-w-sm mx-auto">Essayez de réinitialiser vos critères de recherche ou sélectionnez une autre ville congolaise en haut.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRestaurants.map((res) => (
                <div
                  key={res.id}
                  id={`restaurant-card-${res.id}`}
                  onClick={() => setSelectedRestaurant(res)}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition duration-200 border border-slate-100 cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    {/* Cover Photo */}
                    <div className="h-40 md:h-44 w-full overflow-hidden relative bg-slate-100">
                      <img
                        src={res.bannerImage}
                        alt={res.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-550"
                      />
                      <div className="absolute top-3 right-3 bg-white/95 text-slate-900 font-bold px-2 py-1 rounded-xl text-[10px] shadow-sm flex items-center gap-1">
                        <BikeIcon className="w-3.5 h-3.5 text-green-600" />
                        <span>{res.deliveryTime} mins</span>
                      </div>
                      
                      {res.featured && (
                        <span className="absolute top-3 left-3 bg-amber-400 text-slate-950 text-[10px] font-black tracking-widest px-2.5 py-0.5 rounded-full shadow">
                          SÉLECTION RDC ★
                        </span>
                      )}
                    </div>

                    {/* Meta specifics */}
                    <div className="p-5">
                      <div className="flex gap-3 items-start">
                        <img
                          src={res.logoImage}
                          alt="Logo"
                          className="w-11 h-11 rounded-xl object-cover border border-slate-100 mt-0.5"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-extrabold text-slate-800 text-base leading-tight group-hover:text-teal-600 transition truncate">
                            {res.name}
                          </h3>
                          <span className="text-xs text-slate-400 font-semibold">{res.specialty}</span>
                        </div>
                      </div>

                      <p className="text-slate-500 text-xs line-clamp-2 mt-3 leading-relaxed">{res.description}</p>
                    </div>
                  </div>

                  {/* Rating / Delivery cost Footer block */}
                  <div className="px-5 py-4 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between text-xs text-slate-650">
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span className="font-bold text-slate-800">{res.rating}</span>
                    </div>
                    <div className="font-bold text-teal-600 whitespace-nowrap bg-teal-50 px-2.5 py-1 rounded-lg">
                      Frais Livr: ${res.deliveryFeeUSD.toFixed(1)} / {Math.round(res.deliveryFeeUSD * usdToCdfRate)} FC
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. Checkout Overlay Drawer Modal */}
      {isCheckingOut && selectedRestaurant && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div
            className="bg-white rounded-3xl shadow-xl w-full max-w-xl overflow-hidden text-sm"
          >
              {/* Checkout processing state */}
              {isSimulatingPayment ? (
                <div className="p-6 bg-slate-950 text-white min-h-[460px] flex flex-col justify-between" id="simulated-ussd-processing">
                  {/* Phone Header Notification bar mockup */}
                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono border-b border-slate-900 pb-1.5 mb-4">
                    <span className="flex items-center gap-1">📶 {paymentMethod} RDC 4G</span>
                    <span className="font-bold">12:30</span>
                    <span>🔋 98%</span>
                  </div>

                  {ussdStep === 1 && (
                    <div className="flex-1 flex flex-col justify-between py-2">
                      <div className="space-y-4">
                        {/* Operator branding banner */}
                        <div className="flex items-center justify-between bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
                          <div className="flex items-center gap-2.5">
                            <span className="text-xl">📱</span>
                            <div>
                              <p className="text-xs font-bold text-white uppercase tracking-wider">
                                {paymentMethod === 'M-PESA' ? 'Vodacom M-Pesa' : paymentMethod === 'ORANGE_MONEY' ? 'Orange Money' : 'Airtel Money'}
                              </p>
                              <p className="text-[9px] text-slate-400">Canal de paiement direct sécurisé</p>
                            </div>
                          </div>
                          <span className="text-[10px] bg-teal-500/10 text-teal-400 font-mono px-2 py-0.5 rounded border border-teal-500/20">DIRECT</span>
                        </div>

                        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4 space-y-3">
                          <p className="text-xs text-slate-300 leading-relaxed text-center">
                            Autoriser le transfert de <strong className="text-white">${cartSummary.totalUSD.toFixed(2)}</strong> ({cartSummary.totalCDF.toLocaleString()} FC) pour <strong className="text-amber-400">FOODFAST LUSHI</strong>?
                          </p>
                          
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-400 font-bold block text-center uppercase tracking-wider">Saisissez votre code PIN secret à 4 chiffres :</label>
                            <input
                              type="password"
                              readOnly
                              value={simulatedPin}
                              placeholder="••••"
                              maxLength={6}
                              className="w-full bg-slate-950 border border-slate-800 text-center tracking-widest text-lg py-2 rounded-xl font-bold font-mono focus:outline-none focus:border-teal-500 text-emerald-400"
                            />
                            {ussdError && (
                              <p className="text-center text-[10px] text-rose-400 font-bold mt-1">{ussdError}</p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Interactive Touchpad Layout */}
                      <div className="grid grid-cols-3 gap-2 max-w-[220px] mx-auto my-4">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => {
                              if (simulatedPin.length < 6) {
                                setSimulatedPin(prev => prev + num);
                                setUssdError('');
                              }
                            }}
                            className="bg-slate-900 hover:bg-slate-800 border border-slate-800/80 hover:border-slate-700 h-9 rounded-xl font-extrabold text-sm text-slate-200 transition active:scale-95 flex items-center justify-center cursor-pointer"
                          >
                            {num}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setSimulatedPin('');
                            setUssdError('');
                          }}
                          className="bg-slate-900 hover:bg-slate-800 text-rose-400 h-9 rounded-xl font-bold text-xs flex items-center justify-center cursor-pointer"
                        >
                          Effacer
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (simulatedPin.length < 6) {
                              setSimulatedPin(prev => prev + '0');
                            }
                          }}
                          className="bg-slate-900 hover:bg-slate-800 h-9 rounded-xl font-bold text-sm text-slate-200 flex items-center justify-center cursor-pointer"
                        >
                          0
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (simulatedPin.length > 0) {
                              setSimulatedPin(prev => prev.slice(0, -1));
                            }
                          }}
                          className="bg-slate-900 hover:bg-slate-800 h-9 rounded-xl font-bold text-xs flex items-center justify-center text-slate-400 cursor-pointer"
                        >
                          ⌫
                        </button>
                      </div>

                      {/* Submit controls inside Phone */}
                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          onClick={() => setIsSimulatingPayment(false)}
                          className="flex-1 bg-slate-900 hover:bg-slate-850 text-slate-400 font-bold py-2 rounded-xl text-xs border border-slate-800 cursor-pointer"
                        >
                          Annuler
                        </button>
                        <button
                          type="button"
                          onClick={handleValidateUssdPin}
                          className="flex-1 bg-green-500 hover:bg-green-600 text-slate-950 font-black py-2 rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer"
                        >
                          Valider PIN 🇨🇩
                        </button>
                      </div>
                    </div>
                  )}

                  {ussdStep === 2 && (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-4">
                      <div className="relative">
                        <div className="w-16 h-16 rounded-full border-4 border-slate-900 border-t-teal-500 animate-spin" />
                        <span className="absolute inset-0 flex items-center justify-center text-xl">📡</span>
                      </div>
                      <div className="text-center space-y-2">
                        <h4 className="text-sm font-black uppercase tracking-widest text-teal-400">Vérification en cours</h4>
                        <p className="text-xs text-slate-400">Communication sécurisée avec {paymentMethod} RDC...</p>
                        <p className="text-[9px] text-slate-600 font-mono">Routing ID : TS-BCC-921-OK</p>
                      </div>
                    </div>
                  )}

                  {ussdStep === 3 && (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-4 text-center">
                      <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center border border-emerald-500/20 shadow-lg shadow-emerald-500/10 animate-bounce">
                        <Check className="w-8 h-8 stroke-[3.5]" />
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="text-base font-extrabold text-white">✓ Paiement Reçu avec Succès !</h4>
                        <p className="text-xs text-slate-300">Votre compte mobile money a été débité. La commande est transmise en cuisine.</p>
                        <p className="text-[10px] text-emerald-400 font-mono font-bold mt-1 bg-emerald-500/5 px-2.5 py-1 rounded inline-block border border-emerald-500/15">Ref: FT-{Date.now().toString().slice(-6)}</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="bg-slate-900 text-white p-6">
                    <h3 className="text-lg font-black text-center tracking-tight uppercase">VALIDATION DE LA COMMANDE</h3>
                    <p className="text-xs text-slate-400 text-center mt-1">Établissement fournisseur : {selectedRestaurant.name}</p>
                  </div>

                  <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    {/* Client contact info */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-slate-500 font-bold block mb-1">Votre Nom & Prénom *</label>
                        <input
                          id="checkout-name-input"
                          type="text"
                          required
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="Ex: David Mpoyi"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-500 font-bold block mb-1">Téléphone RDC (M-Pesa / Orange / Airtel) *</label>
                        <input
                          id="checkout-phone-input"
                          type="tel"
                          required
                          value={clientPhone}
                          onChange={(e) => setClientPhone(e.target.value)}
                          placeholder="Ex: +243 812345678"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                      </div>
                    </div>

                    {/* Delivery path specifics */}
                    <div>
                      <label className="text-xs text-slate-500 font-bold block mb-1">Adresse de livraison à {selectedNeighborhood} *</label>
                      <textarea
                        id="checkout-address-input"
                        rows={2}
                        required
                        value={addressDetails}
                        onChange={(e) => setAddressDetails(e.target.value)}
                        placeholder="Ex: Avenue de la Gombe No. 12, à côté de la Banque Centrale, Appartement 4B"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-500 font-bold block mb-1">Notes ou instructions pour le coursier moto (Optionnel)</label>
                      <input
                        id="checkout-notes-input"
                        type="text"
                        value={deliveryNotes}
                        onChange={(e) => setDeliveryNotes(e.target.value)}
                        placeholder="Ex: Téléphonez une fois arrivé au portail ou demandez après la sentinelle."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs"
                      />
                    </div>

                    {/* Mobile Money Operator selections */}
                    <div>
                      <label className="text-xs text-slate-500 font-bold block mb-2">Choisir le Moyen de Paiement *</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { id: 'M-PESA', label: 'Voda M-Pesa', color: 'border-red-500 text-red-600 bg-red-50/10' },
                          { id: 'ORANGE_MONEY', label: 'Orange Money', color: 'border-orange-500 text-orange-600 bg-orange-50/10' },
                          { id: 'AIRTEL_MONEY', label: 'Airtel Money', color: 'border-rose-600 text-rose-600 bg-rose-50/10' },
                          { id: 'CASH_ON_DELIVERY', label: 'Cash (À la livraison)', color: 'border-slate-500 text-slate-700 bg-slate-50' }
                        ].map((pay) => (
                          <button
                            key={pay.id}
                            type="button"
                            onClick={() => setPaymentMethod(pay.id as PaymentMethod)}
                            className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center justify-center cursor-pointer ${
                              paymentMethod === pay.id 
                                ? `${pay.color} ring-2 ring-teal-500 border-teal-500 font-black` 
                                : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                            }`}
                          >
                            <span className="text-[11px] font-bold">{pay.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Security promise info */}
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-start gap-2 text-xs text-slate-500">
                      <ShieldCheck className="w-5 h-5 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span><strong>Secured Gateway :</strong> Votre transaction est gérée conformément aux directives de la Banque Centrale du Congo. Vos fonds sont retenus pour le restaurant uniquement après validation par le livreur.</span>
                    </div>

                    {validationError && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
                        <span>⚠️ {validationError}</span>
                      </div>
                    )}

                    {/* Cost summary bar */}
                    <div className="p-3 bg-slate-900 text-white rounded-xl flex justify-between items-center px-4">
                      <span className="font-bold text-xs text-slate-300">Somme Globale à verser :</span>
                      <div className="text-right">
                        <p className="text-base font-extrabold text-amber-300">${cartSummary.totalUSD.toFixed(2)}</p>
                        <p className="text-[9px] font-mono text-slate-400">({cartSummary.totalCDF.toLocaleString()} FC)</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 border-t border-slate-100 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsCheckingOut(false)}
                      className="flex-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold py-2.5 rounded-xl text-xs"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      onClick={handlePostOrder}
                      className="flex-1 bg-teal-500 hover:bg-teal-600 text-white font-extrabold py-2.5 rounded-xl text-xs transition"
                    >
                      {paymentMethod === 'CASH_ON_DELIVERY' ? 'Confirmer la livraison' : 'Effectuer le paiement'}
                    </button>
                  </div>
                </>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
